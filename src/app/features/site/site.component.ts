import { Component, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlatformApi, Row, errorMessage } from '../../core/api';
import { MarkdownComponent } from '../../shared/ui/markdown.component';

@Component({
  imports: [RouterLink, MarkdownComponent],
  template: `
    <div class="site-header" [style.border-color]="site()?.['primaryColor']">
      <a [routerLink]="['/site.component', slug()]" class="site-brand">{{ site()?.['displayName'] ?? 'وب‌سایت' }}</a>
      <a [routerLink]="['/site.component', slug()]">صفحه اصلی</a>
    </div>
    <section class="panel public-site">
      <span class="eyebrow">وب‌سایت عمومی</span><h1>{{ pageData()?.['title'] ?? 'صفحات منتشرشده' }}</h1>
      @if (error()) { <div class="notice">{{ error() }}</div> }
      @if (pageData(); as page) {
        <p class="muted">{{ page['summary'] }}</p><app-markdown [text]="content()"/>
        <a class="quiet-btn" [routerLink]="['/site.component', slug()]">بازگشت به فهرست</a>
      } @else {
        @for (p of pages(); track p['slug']) {
          <a class="result-item" [routerLink]="['/site.component', slug(), p['slug']]">{{ p['title'] }}</a>
        } @empty { <p class="muted">صفحه منتشرشده‌ای وجود ندارد.</p> }
      }
    </section>
  `
})
export class SiteComponent {
  slug = input.required<string>();
  page = input<string>();
  private api = inject(PlatformApi);
  pages = signal<Row[]>([]);
  site = signal<Row | null>(null);
  pageData = signal<Row | null>(null);
  error = signal('');
  private request = 0;
  content() { return String(this.pageData()?.['contentMarkdown'] ?? ''); }
  constructor() {
    effect(() => {
      const slug = this.slug(), page = this.page();
      untracked(() => {
        const request = ++this.request;
        this.pages.set([]); this.pageData.set(null); this.site.set(null); this.error.set('');
        this.api.publicSite(slug).subscribe({ next: r => { if (request === this.request) this.site.set(r); }, error: () => {} });
        if (page) this.api.publicPage(slug, page).subscribe({
          next: r => { if (request === this.request) this.pageData.set(r); },
          error: e => { if (request === this.request) this.error.set(errorMessage(e)); }
        });
        else this.api.publicPages(slug).subscribe({
          next: r => { if (request === this.request) this.pages.set(r); },
          error: e => { if (request === this.request) this.error.set(errorMessage(e)); }
        });
      });
    });
  }
}
