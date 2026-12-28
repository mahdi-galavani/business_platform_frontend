import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PlatformApi, Row, errorMessage } from '../../core/api';
import { ThemeConfig, ThemeService, themePresets } from '../../core/theme';

const presetLabels: Record<string,{title:string;description:string}> = {
  'warm-minimal':{title:'گرم و مینیمال',description:'عاجی، زیتونی و طلایی مات'},
  'modern-luxury':{title:'لوکس مدرن',description:'ذغالی، کرم و طلایی شامپاینی'},
  'fresh-patisserie':{title:'پاتیسری تازه',description:'کرم، صورتی غبارگرفته و قهوه‌ای'},
  'contemporary-editorial':{title:'ادیتوریال معاصر',description:'خنثی، تایپوگرافیک و دقیق'},
  'natural-artisan':{title:'طبیعی و دست‌ساز',description:'زیتونی، شن و بافت خاکی'}
};

@Component({
  imports:[FormsModule,RouterLink],
  template:`
    <div class="page-heading"><span class="large-icon">✳</span><div><span class="eyebrow">وب‌سایت عمومی</span><h1>ظاهر و تم</h1><p>تم وب‌سایت سازمان را انتخاب کن، پیش‌نمایش بگیر و پس از بررسی منتشر کن.</p></div></div>
    @if (error()) { <div class="notice" role="alert">{{ error() }}</div> } @if (message()) { <div class="success" role="status">{{ message() }}</div> }
    <div class="theme-workspace"><div class="theme-controls">
      <section class="panel theme-section"><div class="theme-heading"><div><span class="eyebrow">01 · نقطهٔ شروع</span><h2>تم‌های آماده</h2></div><span class="theme-heading-note">پنج هویت هماهنگ</span></div><div class="theme-presets">@for (preset of presets; track preset.preset) { <button class="theme-preset" [class.selected]="draft().preset === preset.preset" (click)="selectPreset(preset.preset)"><span class="preset-swatch" [style.background]="preset.background"><i [style.background]="preset.primary"></i><i [style.background]="preset.accent"></i><i [style.background]="preset.secondary"></i></span><span class="preset-copy"><strong>{{ labels[preset.preset].title }}</strong><small>{{ labels[preset.preset].description }}</small></span><span class="preset-check">{{ draft().preset === preset.preset ? '✓' : '' }}</span></button> }</div></section>
      <section class="panel theme-section"><div class="theme-heading"><div><span class="eyebrow">02 · شخصی‌سازی</span><h2>رنگ و تایپوگرافی</h2></div></div><div class="theme-fields">@for (field of colorFields; track field.key) { <label class="theme-color-field"><span>{{ field.label }}</span><input type="color" [value]="$any(draft())[field.key]" (input)="update(field.key,$any($event.target).value)"><code>{{ $any(draft())[field.key] }}</code></label> }</div><div class="theme-selects"><label>فونت رابط<select [value]="draft().fontFamily" (change)="update('fontFamily',$any($event.target).value)"><option value="Vazirmatn Modern">وزیرمتن</option><option value="Iranian Sans">ایران‌سنز</option></select></label><label>حالت نمایش<select [value]="draft().mode" (change)="update('mode',$any($event.target).value)"><option value="light">روشن</option><option value="dark">تیره</option></select></label><label>گردی دکمه<select [value]="draft().buttonRadius" (change)="update('buttonRadius',$any($event.target).value)"><option value="2px">زاویه‌دار</option><option value="8px">متعادل</option><option value="16px">گرد</option></select></label><label>گردی کارت<select [value]="draft().cardRadius" (change)="update('cardRadius',$any($event.target).value)"><option value="3px">زاویه‌دار</option><option value="12px">متعادل</option><option value="18px">گرد</option></select></label><label>شدت سایه<select [value]="draft().shadow" (change)="update('shadow',$any($event.target).value)"><option value="low">ملایم</option><option value="medium">متعادل</option><option value="high">پررنگ</option></select></label></div></section>
      <div class="theme-actions"><button class="primary-btn" [disabled]="busy()" (click)="publish()">{{ busy() ? 'در حال انتشار…' : 'انتشار تغییرات' }}</button><button class="quiet-btn" [disabled]="busy()" (click)="restorePublished()">لغو پیش‌نمایش</button><button class="theme-reset" [disabled]="busy()" (click)="resetDefault()">بازگردانی پیش‌فرض</button></div>
    </div><aside class="theme-preview-column"><section class="theme-preview-shell"><div class="preview-topline"><span class="preview-live"><i></i> پیش‌نمایش زنده</span><a [routerLink]="['/site', publicSlug()]" target="_blank" rel="noopener">بازکردن سایت ↗</a></div><div class="theme-preview" [style.background]="preview().background" [style.color]="preview().text" [style.font-family]="fontStack()"><header class="preview-nav"><span class="preview-logo"><i [style.background]="preview().primary">F</i> {{ displayName() }}</span><span>خانه　 دوره‌ها　 فروشگاه</span><button [style.background]="preview().primary" [style.border-radius]="preview().buttonRadius">حساب من</button></header><section class="preview-hero" [style.background]="preview().primary" [style.border-radius]="preview().cardRadius"><span>انتخاب‌شده با دقت</span><h2 [style.color]="preview().surface">یک تجربهٔ<br>یکپارچه و ماندگار</h2><p [style.color]="preview().secondary">پیش‌نمایش رنگ، تایپوگرافی و اجزای تم</p><button [style.background]="preview().accent" [style.border-radius]="preview().buttonRadius">کشف مجموعه</button></section><div class="preview-cards"><article [style.background]="preview().surface" [style.border-color]="preview().border" [style.border-radius]="preview().cardRadius"><span [style.color]="preview().accent">دورهٔ منتخب</span><strong [style.color]="preview().heading">شیرینی‌پزی پایه</strong><small>یادگیری مرحله‌به‌مرحله</small></article><article [style.background]="preview().surface" [style.border-color]="preview().border" [style.border-radius]="preview().cardRadius"><span [style.color]="preview().accent">محصول فروشگاه</span><strong [style.color]="preview().heading">ابزار حرفه‌ای</strong><small>کیفیت برای هر روز</small></article></div></div><div class="preview-footnote">این پیش‌نمایش تا زمان انتشار فقط برای مدیر قابل مشاهده است.</div></section><section class="theme-publish-note"><span>◎</span><p><strong>انتشار برای همهٔ بازدیدکنندگان</strong><br>پس از انتشار، تم در وب‌سایت عمومی همین سازمان ذخیره و برای همه بارگذاری می‌شود.</p></section></aside></div>
  `
})
export class AppearanceComponent {
  private api=inject(PlatformApi);
  private themes=inject(ThemeService);
  presets=themePresets;
  labels=presetLabels;
  draft=signal<ThemeConfig>(this.themes.defaults());
  preview=computed(()=>this.themes.resolved(this.draft()));
  saved=signal<ThemeConfig>(this.themes.defaults());
  busy=signal(false);
  error=signal('');
  message=signal('');
  displayName=signal('فندق');
  publicSlug=signal('fandoq');
  colorFields:[{key:'primary';label:string},{key:'secondary';label:string},{key:'accent';label:string},{key:'background';label:string},{key:'surface';label:string},{key:'text';label:string},{key:'heading';label:string},{key:'border';label:string}]=[
    {key:'primary',label:'اصلی'},{key:'secondary',label:'دوم'},{key:'accent',label:'تأکیدی'},{key:'background',label:'پس‌زمینه'},{key:'surface',label:'سطح کارت'},{key:'text',label:'متن'},{key:'heading',label:'تیتر'},{key:'border',label:'خط جداکننده'}
  ];
  constructor(){this.load();}
  fontStack(){return this.draft().fontFamily === 'Iranian Sans' ? "'Iranian Sans',sans-serif" : "'Vazirmatn Modern',sans-serif";}
  load(){
    this.busy.set(true);this.error.set('');
    this.api.get<Row>('/branding').subscribe({next:row=>{
      this.displayName.set(String(row['displayName'] ?? 'فندق'));this.publicSlug.set(String(row['publicSlug'] ?? 'fandoq'));
      const current=this.themes.parse(row['themeJson']) ?? this.themes.defaults();
      if (!row['themeJson']) { if (typeof row['primaryColor']==='string') current.primary=String(row['primaryColor']); if (typeof row['accentColor']==='string') current.accent=String(row['accentColor']); }
      this.draft.set({...current});this.saved.set({...current});this.themes.apply(current);this.busy.set(false);
    },error:e=>{this.error.set(errorMessage(e));this.busy.set(false);}});
  }
  selectPreset(name:string){const next=this.themes.preset(name);this.draft.set(next);this.themes.apply(next);this.message.set('');}
  update(key:keyof ThemeConfig,value:string){this.draft.update(current=>({...current,[key]:value}));this.themes.apply(this.draft());this.message.set('');}
  restorePublished(){const current={...this.saved()};this.draft.set(current);this.themes.apply(current);this.message.set('پیش‌نمایش به تم منتشرشده برگشت.');}
  resetDefault(){const next=this.themes.defaults();this.draft.set(next);this.themes.apply(next);this.message.set('تم پیش‌فرض در پیش‌نمایش آمادهٔ انتشار است.');}
  publish(){
    if(this.busy())return;
    const config=this.draft();this.busy.set(true);this.error.set('');this.message.set('');
    this.api.send('PUT','/branding/theme',{themeJson:JSON.stringify(config),primaryColor:config.primary,accentColor:config.accent}).subscribe({
      next:()=>{this.saved.set({...config});this.themes.apply(config);this.message.set('تم وب‌سایت منتشر شد.');this.busy.set(false);},
      error:e=>{this.error.set(errorMessage(e));this.busy.set(false);}
    });
  }
}
