import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GridActionsComponent, OperationFeedback } from '../../shared/ui/grid-actions.component';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PlatformApi, Row, errorMessage } from '../../core/api';
import { AuthSession } from '../../core/auth';
import { Order } from '../../domain/models/commerce.models';
import { Action, catalog, crossLinks, Field, relatedPaths, Resource } from '../../core/catalog';
import { display, label } from '../../shared/formatting/labels';
import { IconComponent } from '../../shared/ui/icon.component';
import { JalaliDatePickerComponent } from '../../shared/ui/jalali-date-picker.component';
import {
  jalaliDateTimeToLocalIso,
  localDateTimeToUtcIso,
  parseDateTimeToLocal
} from '../../shared/date/jalali';
import { ReportsComponent } from '../reports/reports.component';
import { MarkdownComponent } from '../../shared/ui/markdown.component';

@Component({
  imports: [FormsModule, RouterLink, GridActionsComponent, IconComponent, JalaliDatePickerComponent, ReportsComponent, MarkdownComponent],
  templateUrl: './workspace.component.html',
  styles: [`
    .academy-tools {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:12px;align-items:end;padding:16px 0}
    .academy-tools label {display:grid;gap:6px;font-size:.85rem}
    .academy-tools select {width:100%;min-width:0}
  `]
})
export class WorkspaceComponent {
  section = input.required<string>();
  private api = inject(PlatformApi);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(AuthSession);
  readonly canReadPages = computed(() => this.auth.hasPermission('cms.page.read'));
  readonly canManagePages = computed(() => this.auth.hasPermission('cms.page.manage'));
  readonly publicSlug = signal('');
  readonly previewOpen = signal(false);
  readonly pageLimits: Record<string, number> = {
    title: 200, slug: 120, summary: 500, contentMarkdown: 500000, seoTitle: 70, seoDescription: 320
  };
  pageStatus(status: unknown) {
    return status === 'PUBLISHED' ? 'منتشرشده' : status === 'DRAFT' ? 'پیش‌نویس' : display(status);
  }
  config = computed(() => {
    const config = catalog[this.section()];
    if (this.section() === 'cms') {
      return this.canManagePages() ? config : {
        ...config, resources: config.resources.map(resource => ({ ...resource, actions: [] }))
      };
    }
    if (!config || this.auth.hasPermission(this.section() + '.manage')) return config;
    return { ...config, resources: config.resources.filter(resource =>
      !resource.path.startsWith('/storefront/') && resource.path !== '/academy/applications')
      .map(resource => ['academy', 'commerce'].includes(this.section()) ? { ...resource, actions: [] } : resource) };
  });
  index = signal(0);
  resource = computed(() => this.config()?.resources[this.index()]);
  rows = signal<Row[]>([]);
  selected = signal<Row | null>(null);
  loading = signal(false);
  error = signal('');
  message = signal('');
  search = signal('');
  parent = signal('');
  page = signal(0);
  action = signal<Action | null>(null);
  values: Record<string, unknown> = {};
  formError = signal('');
  busy = signal(false);
  preparing = signal(false);
  overview = signal<Row | null>(null);
  overviewLoading = signal(false);
  private request = 0;
  private formVersion = 0;
  label = label;
  display = display;
  readonly filters = signal<Record<string,string>>({});
  readonly facets = computed(() => this.section() !== 'academy' ? [] :
    (this.resource()?.columns ?? []).filter(key =>
      ['format','active','status','plan'].includes(key))
      .map(key => ({key, options: [...new Set(this.rows().map(row => display(row[key])))].sort((left,right) => left.localeCompare(right,'fa'))})));
  setFilter(key: string, value: string) {
    this.filters.update(previous => ({...previous,[key]:value}));
    this.page.set(0);
  }
  readonly previews = signal<Record<string,string>>({});
  video?: File;
  videoMode = 'none';
  youtube = '';
  filtered = computed(() => {
    const q = this.search().trim().toLocaleLowerCase('fa');
    const columns = this.resource()?.columns ?? [];
    const filters = Object.entries(this.filters());
    return this.rows().filter(row => filters.every(([key,value]) => !value || display(row[key]) === value)
      && (!q || columns.some(k => display(row[k]).toLocaleLowerCase('fa').includes(q))));
  });
  visible = computed(() => this.filtered().slice(this.page() * 20, this.page() * 20 + 20));
  pageCount = computed(() => Math.max(1, Math.ceil(this.filtered().length / 20)));
  constructor() {
    effect(() => {
      this.section();
      untracked(() => {
        this.index.set(0); this.reset();
        const query = this.route.snapshot.queryParamMap;
        const target = this.config()?.resources.findIndex(r => r.path === query.get('resource')) ?? -1;
        if (target >= 0 && query.get('parent')) {
          this.index.set(target); this.parent.set(query.get('parent') ?? '');
        }
        this.load();
      });
    });
  }
  reset() {
    this.filters.set({}); this.preparing.set(false);
    this.parent.set(''); this.search.set(''); this.page.set(0); this.selected.set(null);
    this.rows.set([]); this.error.set(''); this.message.set(''); this.action.set(null); this.overview.set(null); this.formVersion++;
  }
  choose(index: number) { this.index.set(index); this.reset(); this.load(); }
  load() {
    const current = ++this.request;
    const res = this.resource();
    this.error.set(''); this.selected.set(null); this.page.set(0);
    if (!res || (res.parent && !this.parent().trim()) || (this.section() === 'cms' && !this.canReadPages())) {
      this.rows.set([]); this.loading.set(false); return;
    }
    if (this.section() === 'cms') {
      this.publicSlug.set('');
      this.api.get<Row>('/branding').subscribe({
        next: branding => {
          if (current === this.request) this.publicSlug.set(String(branding['publicSlug'] ?? ''));
        },
        error: () => {}
      });
    }
    const path = res.path.replace('{parent}', encodeURIComponent(this.parent().trim()));
    this.loading.set(true);
    this.api.get<Row[]>(path).subscribe({
      next: rows => { if (current !== this.request) return; this.rows.set(!Array.isArray(rows) ? [] : path === '/storefront/orders' ? rows.map(row => {
        const order = row as unknown as Order;
        const { address, payment } = order;
        return { ...order, id: order['orderCode'], total: order['pricing']?.total,
          bankTrackingCode: payment?.bankTrackingCode, recipient: address?.recipientName, phone: address?.phone,
          destination: [address?.province, address?.city, address?.streetAddress, address?.postalCode].join(' '),
          contents: order['items']?.map(item => [item['name'], item['variant'], item['quantity']].join(' ')).join('، ') };
      }) : rows); this.loading.set(false); },
      error: e => { if (current !== this.request) return; this.rows.set([]); this.error.set(errorMessage(e)); this.loading.set(false); }
    });
  }
  filter(value: string) { this.search.set(value); this.page.set(0); }
  changePublication(row: Row) {
    if (this.busy()) return;
    this.busy.set(true);
    this.api.send('POST','/academy/classes/' + row['id'] + '/publication',{
      category:row['category'] || 'دوره‌ها', format:row['format'] || 'حضوری',
      image:row['image'],published:!row['active']
    }).subscribe({
      next: () => { this.busy.set(false); this.load(); },
      error: error => { this.busy.set(false); this.feedback.show(errorMessage(error),true); }
    });
  }
  setParent(value: string) {
    this.request++;
    this.parent.set(value); this.rows.set([]); this.selected.set(null);
    this.loading.set(false); this.error.set(''); this.page.set(0);
  }
  readonly feedback = inject(OperationFeedback);
  readonly categories = signal<Row[]>([]);
  readonly photos = signal<string[]>([]);
  readonly courseForm = computed(() => this.resource()?.path === '/academy/offerings' && !!this.action());
  readonly reading = signal(false);
  readonly productForm = computed(() => this.resource()?.path === '/storefront/products'
    && ['POST','PUT'].includes(this.action()?.method ?? '') && !this.action()?.path.endsWith('/stock'));

  async addPhotos(input: HTMLInputElement) {
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (files.length + this.photos().length > 5 || files.some(file =>
        !['image/jpeg', 'image/png'].includes(file.type) || file.size > 2097152)) {
      this.feedback.show('حداکثر ۵ عکس JPEG یا PNG، هرکدام تا ۲ مگابایت مجاز است.', true);
      return;
    }
    const version = this.formVersion;
    this.reading.set(true);
    try {
      const urls = await Promise.all(files.map(file => new Promise<string>((resolve,reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      })));
      if (version === this.formVersion) this.photos.update(previous => [...previous, ...urls]);
    } catch {
      this.feedback.show('خواندن تصویر ممکن نشد.', true);
    } finally {
      this.reading.set(false);
    }
  }

  changePhoto(index: number, remove: boolean) {
    const photos = [...this.photos()];
    const [photo] = photos.splice(index,1);
    if (!remove) photos.unshift(photo);
    this.photos.set(photos);
  }
  rowActions(res: Resource, row: Row) {
    return (res.actions ?? []).filter(action => {
      if (!action.row) return false;
      if (this.section() !== 'cms' || action.edit) return true;
      if (action.path.endsWith('/unpublish')) return row['status'] === 'PUBLISHED';
      return row['status'] === 'DRAFT';
    });
  }
  topActions(res: Resource | undefined) { return (res?.actions ?? []).filter(a => !a.row); }
  related() {
    const paths = relatedPaths[this.resource()?.path ?? ''] ?? [];
    return (this.config()?.resources ?? []).filter(r => paths.includes(r.path));
  }
  externalRelated() { return crossLinks[this.resource()?.path ?? ''] ?? []; }
  openClassroom() {
    const id = this.selected()?.['id'];
    if (id) void this.router.navigate(['/learning-room', String(id)]);
  }
  showOverview() {
    const id = this.selected()?.['id'];
    if (!id || this.overviewLoading()) return;
    this.overviewLoading.set(true);
    this.api.get<Row>('/crm/profiles/' + encodeURIComponent(String(id)) + '/overview').subscribe({
      next: data => { this.overview.set(data); this.overviewLoading.set(false); },
      error: e => { this.error.set(errorMessage(e)); this.overviewLoading.set(false); }
    });
  }
  isArray(value: unknown): value is unknown[] { return Array.isArray(value); }
  entries(value: unknown): [string, unknown][] {
    return value && typeof value === 'object' && !Array.isArray(value) ? Object.entries(value) : [];
  }
  openExternal(link: { section: string; path: string; idField?: string }) {
    const id = this.selected()?.[link.idField ?? 'id'];
    if (id) void this.router.navigate(['/workspace', link.section], { queryParams: { resource: link.path, parent: String(id) } });
  }
  openRelated(resource: Resource) {
    const id = this.selected()?.['id'];
    const index = this.config()?.resources.indexOf(resource) ?? -1;
    if (!id || index < 0) return;
    this.reset(); this.index.set(index); this.parent.set(String(id)); this.load();
  }
  open(a: Action) {
    this.previewOpen.set(false);
    if (a.row && !this.selected()) return;
    const version = ++this.formVersion;
    this.formError.set(''); this.values = {};
    for (const field of a.fields) {
      let value = a.edit ? this.selected()?.[field.key] ?? field.value : field.value;
      if (field.generated && !value) value = crypto.randomUUID();
      if (field.type === 'json' && value !== undefined && value !== null) value = JSON.stringify(value, null, 2);
      if (field.type === 'time' && typeof value === 'string') value = this.localTime(value);
      this.values[field.key] = value ?? (field.type === 'bool' ? false : '');
    }
    this.action.set(a);
    this.previews.set({});
    this.video = undefined;
    this.videoMode = a.edit ? String(this.selected()?.['videoMode'] ?? 'none') : 'none';
    this.youtube = '';
    if (this.productForm() || this.courseForm()) {
      const row = a.edit ? this.selected() : null;
      this.photos.set(row?.['galleryJson'] ? JSON.parse(String(row['galleryJson'])) :
        row?.['image'] ? [String(row['image'])] : []);
    }
    if (this.productForm()) {
      this.categories.set([]);
      this.preparing.set(true);
      this.api.get<Row[]>('/storefront/categories').subscribe({
        next: categories => {
          if (version !== this.formVersion) return;
          this.categories.set(categories);
          this.preparing.set(false);
        },
        error: error => { if (version === this.formVersion) this.formError.set(errorMessage(error)); }
      });
    }
    if (a.edit && this.courseForm() && this.photos().length) {
      this.preparing.set(true);
      this.api.get<Row[]>('/academy/previews/' + this.selected()?.['courseId']).subscribe({
        next: previews => {
          if (version !== this.formVersion) return;
          this.previews.set(Object.fromEntries(previews.map(row => [String(row['url']),String(row['preview'])])));
          this.preparing.set(false);
        },
        error: e => { if (version === this.formVersion) this.formError.set(errorMessage(e)); }
      });
    }
  }
  private localTime(value: string) {
    const dt = parseDateTimeToLocal(value);
    return dt ? jalaliDateTimeToLocalIso(dt) : '';
  }
  close() { if (this.busy()) return; this.formVersion++; this.preparing.set(false); this.action.set(null); }
  submit() {
    const a = this.action();
    if (!a || this.busy() || this.preparing() || this.reading()) return;
    let path = a.path.replace('{id}', encodeURIComponent(String(this.selected()?.['id'] ?? '')))
      .replace('{parent}', encodeURIComponent(this.parent().trim()));
    const body: Record<string, unknown> = {};
    try {
      for (const field of a.fields) {
        const raw = this.values[field.key];
        if (field.path) {
          if (!String(raw ?? '').trim()) throw new Error('فیلد «' + field.label + '» را تکمیل کنید.');
          path = path.replace('{' + field.key + '}', encodeURIComponent(String(raw)));
          continue;
        }
        if (raw === '' || raw === null || raw === undefined) {
          if (!field.optional && field.type !== 'long') throw new Error('فیلد «' + field.label + '» را تکمیل کنید.');
          body[field.key] = field.type === 'long' && !field.optional ? '' : null;
        } else if (field.type === 'json') body[field.key] = JSON.parse(String(raw));
        else if (field.type === 'number') {
          const value = Number(raw);
          if (!Number.isFinite(value)) throw new Error('عدد معتبر وارد کنید.');
          body[field.key] = value;
        } else if (field.type === 'time') {
          const iso = localDateTimeToUtcIso(String(raw));
          if (!iso) throw new Error('تاریخ و ساعت معتبر وارد کنید.');
          body[field.key] = iso;
        }
        else body[field.key] = raw;
      }
    } catch (e) { this.formError.set(e instanceof SyntaxError ? 'ساختار JSON معتبر نیست.' : e instanceof Error ? e.message : 'ورودی معتبر نیست.'); return; }
    if (this.section() === 'cms' && a.fields.length) {
      const slug = String(body['slug']).trim();
      const content = String(body['contentMarkdown'] ?? '');
      if (!/^[a-z0-9](?:[a-z0-9-]{0,118}[a-z0-9])?$/.test(slug)) {
        this.formError.set('نشانی باید از حروف کوچک انگلیسی و عدد تشکیل شود. خط تیره فقط در میان نشانی مجاز است.'); return;
      }
      if (['shop','courses','orders','checkout','cart'].includes(slug)) {
        this.formError.set('این نشانی برای بخش دیگری از سایت رزرو شده است.'); return;
      }
      if (this.rows().some(row => row['slug'] === slug && (!a.edit || row['id'] !== this.selected()?.['id']))) {
        this.formError.set('این نشانی قبلاً برای صفحه دیگری استفاده شده است.'); return;
      }
      if (!String(body['title']).trim() || !content.trim()) {
        this.formError.set('عنوان و متن صفحه را وارد کنید.'); return;
      }
      if (/<\s*\/?\s*[a-z][^>]*>|javascript\s*:/i.test(content)) {
        this.formError.set('از Markdown بدون HTML خام یا پیوند جاوااسکریپت استفاده کنید.'); return;
      }
      body['slug'] = slug;
    }
    if (this.productForm() || this.courseForm()) body['gallery'] = this.photos();
    let payload: unknown = a.array ? body['items'] : Object.keys(body).length ? body : undefined;
    if (this.productForm() || this.courseForm()) {
      const price = Number(body['price']);
      const sale = body['salePrice'];
      if (price < 0 || !Number.isSafeInteger(price) || (sale != null && (!Number.isSafeInteger(sale) || Number(sale)<0 || Number(sale)>=price))) {
        this.formError.set('قیمت را به تومان کامل و قیمت تخفیفی را کمتر از قیمت اصلی وارد کنید.'); return;
      }
    }
    if (this.courseForm()) {
      const data = new FormData();
      const online = body['format'] === 'آنلاین';
      const finalPrice = Number(body['salePrice'] ?? body['price']);
      if (!String(body['description']).trim()) { this.formError.set('توضیحات دوره را وارد کنید.'); return; }
      if (online && !finalPrice) { this.formError.set('برای دوره آنلاین شهریه تعیین کنید.'); return; }
      if (online) body['deposit'] = null;
      const deposit = body['deposit'];
      if (deposit != null && (!Number.isSafeInteger(deposit) || Number(deposit)<=0 || Number(deposit)>=finalPrice)) {
        this.formError.set('پیش‌پرداخت باید مثبت و کمتر از شهریه نهایی باشد.'); return;
      }
      if (online && this.videoMode === 'upload') {
        if (!this.video || this.video.size>52428800 || this.video.type!=='video/mp4') {
          this.formError.set('ویدیوی MP4 تا ۵۰ مگابایت انتخاب کنید.'); return;
        }
        data.append('video',this.video);
      }
      body['videoMode'] = online ? this.videoMode : 'none';
      body['youtube'] = this.youtube.trim();
      data.append('course',new Blob([JSON.stringify(body)],{type:'application/json'}));
      payload = data;
    }
    this.busy.set(true); this.formError.set('');
    this.api.send(a.method, path, payload).subscribe({
      next: () => { this.busy.set(false); this.action.set(null); this.feedback.show(a.method === 'DELETE' ? 'حذف با موفقیت انجام شد.' : 'تغییرات با موفقیت ثبت شد.'); this.load(); },
      error: e => { this.busy.set(false); this.feedback.show(errorMessage(e), true); }
    });
  }
  fieldValue(field: Field) { return this.values[field.key]; }
  setValue(field: Field, value: unknown) { this.values[field.key] = value; }
  async copyId() {
    const id = this.selected()?.['id'];
    if (!id) return;
    try { await navigator.clipboard.writeText(String(id)); this.message.set('شناسه کپی شد.'); }
    catch { this.message.set('کپی ممکن نشد. شناسه در جزئیات ردیف نمایش داده می‌شود.'); }
  }
}
