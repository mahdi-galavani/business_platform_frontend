import { Component, computed, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ThemeService } from '../../core/theme.service';
import {
  ButtonStyle,
  FontChoice,
  RadiusScale,
  ShadowScale,
  ThemeMode,
  ThemeTokens,
  getPresetById
} from '../../core/theme.presets';
import { IconComponent } from '../../shared/ui/icon.component';
import { ToastService } from '../../shared/ui/toast.service';
import { PlatformApi } from '../../core/api';
import { SiteConfigService } from '../../domain/site.config';

interface TokenEditorItem {
  key: keyof ThemeTokens;
  label: string;
  hint: string;
}

@Component({
  selector: 'app-theme-studio',
  imports: [FormsModule, IconComponent],
  template: `
    <div class="ts-layout">
      <div class="ts-controls">
        <!-- Active theme banner -->
        <section class="panel ts-status-bar">
          <div class="ts-status-info">
            <span class="eyebrow">تم فعال منتشرشده</span>
            <div class="ts-active-name">
              <strong>{{ activePreset().name }}</strong>
              <span class="fd-sep">·</span>
              <span class="muted">{{ theme.published().mode === 'dark' ? 'حالت تیره' : 'حالت روشن' }}</span>
              @if (theme.hasUnpublishedChanges()) {
                <span class="fd-sep">·</span>
                <span class="ts-draft-note">تغییرات پیش‌نویس ذخیره نشده</span>
              }
            </div>
          </div>
          <div class="ts-status-actions">
            <button
              type="button"
              class="quiet-btn"
              [class.is-on]="theme.livePreviewEnabled()"
              (click)="toggleLivePreview()">
              <app-icon name="eye"/>
              {{ theme.livePreviewEnabled() ? 'پایان پیش‌نمایش زنده' : 'پیش‌نمایش زنده روی کل سایت' }}
            </button>
          </div>
        </section>

        <!-- Presets -->
        <section class="panel">
          <div class="panel-heading">
            <div>
              <h2>تم‌های آماده</h2>
              <p class="muted">یک هویت بصری منسجم را انتخاب کنید و سپس جزئیات آن را سفارشی نمایید.</p>
            </div>
            <div class="ts-mode-toggle" role="group" aria-label="حالت روشنایی تم">
              <button
                type="button"
                [class.selected]="theme.draft().mode === 'light'"
                (click)="setMode('light')">
                <app-icon name="sun"/> روشن
              </button>
              <button
                type="button"
                [class.selected]="theme.draft().mode === 'dark'"
                (click)="setMode('dark')">
                <app-icon name="moon"/> تیره
              </button>
            </div>
          </div>

          <div class="ts-preset-grid">
            @for (preset of theme.presets; track preset.id) {
              <button
                type="button"
                class="ts-preset-card"
                [class.is-selected]="theme.draft().presetId === preset.id"
                (click)="selectPreset(preset.id)">
                <div class="ts-swatches" aria-hidden="true">
                  @for (color of preset.swatches; track color) {
                    <span [style.background]="color"></span>
                  }
                </div>
                <div class="ts-preset-meta">
                  <strong>{{ preset.name }}</strong>
                  <small>{{ preset.mood }}</small>
                </div>
                <p>{{ preset.description }}</p>
              </button>
            }
          </div>
        </section>

        <!-- Color tokens -->
        <section class="panel">
          <div class="panel-heading">
            <div>
              <h2>سفارشی‌سازی رنگ‌ها</h2>
              <p class="muted">تمامی بخش‌های سایت و داشبورد از همین توکن‌های مرکزی تغذیه می‌شوند.</p>
            </div>
          </div>
          <div class="ts-token-grid">
            @for (item of tokenFields; track item.key) {
              <label class="ts-color-field">
                <span class="ts-color-text">
                  <strong>{{ item.label }}</strong>
                  <small>{{ item.hint }}</small>
                </span>
                <div class="ts-color-input-wrap">
                  <input
                    type="color"
                    [value]="theme.draft().tokens[item.key]"
                    (input)="setToken(item.key, $any($event.target).value)"
                    [attr.aria-label]="item.label">
                  <input
                    type="text"
                    dir="ltr"
                    class="ts-hex-input tabular"
                    [value]="theme.draft().tokens[item.key]"
                    (change)="setTokenHex(item.key, $any($event.target).value)">
                </div>
              </label>
            }
          </div>
        </section>

        <!-- Typography & Component Appearance -->
        <section class="panel">
          <h2>تایپوگرافی و رفتار اجزا</h2>
          <div class="ts-appearance-grid">
            <div class="ts-group">
              <span class="ts-group-label">فونت اصلی</span>
              <div class="ts-option-list">
                @for (font of theme.fonts; track font.id) {
                  <button
                    type="button"
                    class="ts-option-row"
                    [class.selected]="theme.draft().font === font.id"
                    (click)="setFont(font.id)">
                    <strong>{{ font.label }}</strong>
                    <span [style.fontFamily]="font.family">{{ font.sample }}</span>
                  </button>
                }
              </div>
            </div>

            <div class="ts-group">
              <span class="ts-group-label">سبک دکمه‌ها</span>
              <div class="ts-seg-row">
                <button type="button" [class.selected]="theme.draft().buttonStyle === 'solid'" (click)="setButtonStyle('solid')">پر (Solid)</button>
                <button type="button" [class.selected]="theme.draft().buttonStyle === 'soft'" (click)="setButtonStyle('soft')">ملایم (Soft)</button>
                <button type="button" [class.selected]="theme.draft().buttonStyle === 'outline'" (click)="setButtonStyle('outline')">خطی (Outline)</button>
              </div>

              <span class="ts-group-label ts-spacer">گردی گوشه‌ها (Border Radius)</span>
              <div class="ts-seg-row">
                <button type="button" [class.selected]="theme.draft().radiusScale === 'sharp'" (click)="setRadius('sharp')">تیز و معماری</button>
                <button type="button" [class.selected]="theme.draft().radiusScale === 'balanced'" (click)="setRadius('balanced')">متعادل</button>
                <button type="button" [class.selected]="theme.draft().radiusScale === 'soft'" (click)="setRadius('soft')">نرم و گرد</button>
              </div>

              <span class="ts-group-label ts-spacer">شدت سایه</span>
              <div class="ts-seg-row">
                <button type="button" [class.selected]="theme.draft().shadowScale === 'flat'" (click)="setShadow('flat')">تخت</button>
                <button type="button" [class.selected]="theme.draft().shadowScale === 'subtle'" (click)="setShadow('subtle')">ظریف</button>
                <button type="button" [class.selected]="theme.draft().shadowScale === 'elevated'" (click)="setShadow('elevated')">عمق‌دار</button>
              </div>
            </div>
          </div>
        </section>

        <!-- Publish controls -->
        <section class="panel ts-publish-bar">
          <div>
            <strong>انتشار و مدیریت نسخه</strong>
            <p class="muted">تغییرات پیش از فشردن دکمه انتشار روی نسخه عمومی ثبت نمی‌شوند.</p>
          </div>
          <div class="button-row">
            <button type="button" class="quiet-btn" (click)="resetDefault()">
              <app-icon name="rotate"/> بازگردانی به پیش‌فرض
            </button>
            <button type="button" class="quiet-btn" [disabled]="!theme.hasUnpublishedChanges()" (click)="discard()">
              لغو تغییرات
            </button>
            <button type="button" class="quiet-btn" (click)="saveDraft()">
              ذخیره پیش‌نویس
            </button>
            <button type="button" class="primary-btn" [disabled]="publishing()" (click)="publish()">
              <app-icon name="check"/> {{ publishing() ? 'در حال انتشار…' : 'انتشار تم انتخاب‌شده' }}
            </button>
          </div>
        </section>

        <!-- User-specific dashboard preference -->
        <section class="panel">
          <div class="panel-heading">
            <div>
              <h2>ترجیح شخصی داشبورد</h2>
              <p class="muted">این تنظیم فقط ظاهر میزکار خود شما را تغییر می‌دهد و تأثیری بر تم عمومی سایت ندارد.</p>
            </div>
          </div>
          <div class="ts-user-prefs">
            <div class="ts-seg-row">
              <button
                type="button"
                [class.selected]="theme.userPrefs().mode === 'inherit'"
                (click)="setUserPrefMode('inherit')">همگام با تم سایت</button>
              <button
                type="button"
                [class.selected]="theme.userPrefs().mode === 'light'"
                (click)="setUserPrefMode('light')">داشبورد روشن</button>
              <button
                type="button"
                [class.selected]="theme.userPrefs().mode === 'dark'"
                (click)="setUserPrefMode('dark')">داشبورد تیره</button>
            </div>
            <label class="ts-check">
              <input
                type="checkbox"
                [checked]="theme.userPrefs().compactDensity"
                (change)="toggleCompact()">
              حالت فشرده جدول‌ها و فهرست‌های داشبورد
            </label>
          </div>
        </section>
      </div>

      <!-- Sticky Live Preview & Side-by-Side Comparison -->
      <aside class="ts-preview-col">
        <div class="panel ts-preview-panel">
          <div class="ts-preview-head">
            <div>
              <span class="eyebrow">پیش‌نمایش زنده</span>
              <h3>ظاهر وب‌سایت و فروشگاه</h3>
            </div>
            <button type="button" class="quiet-btn" (click)="compareMode.set(!compareMode())">
              {{ compareMode() ? 'نمای تکی' : 'مقایسه' }}
            </button>
          </div>

          <div class="ts-preview-canvas-wrap" [class.is-comparing]="compareMode()">
            @if (compareMode()) {
              <div class="ts-mini-site" [style]="publishedVars()" [attr.data-button-style]="theme.published().buttonStyle">
                <span class="ts-mini-caption">نسخه منتشرشده فعلی</span>
                <div class="ts-mini-nav">
                  <strong>{{ siteConfig.brand().name }}</strong>
                  <span>آکادمی · فروشگاه</span>
                </div>
                <div class="ts-mini-hero">
                  <h4>هنر پخت معاصر</h4>
                  <p>مواد اولیه منتخب و آموزش تخصصی.</p>
                  <button type="button" class="ts-mini-btn">مشاهده دوره‌ها</button>
                </div>
                <div class="ts-mini-card">
                  <div class="ts-mini-thumb"></div>
                  <div>
                    <strong>شکلات کوورتور ۷۰٪</strong>
                    <span class="tabular">۹۴۰٬۰۰۰ تومان</span>
                  </div>
                </div>
              </div>
            }

            <div class="ts-mini-site" [style]="draftVars()" [attr.data-button-style]="theme.draft().buttonStyle">
              @if (compareMode()) {
                <span class="ts-mini-caption is-draft">پیش‌نویس انتخاب‌شده</span>
              }
              <div class="ts-mini-nav">
                <strong>{{ siteConfig.brand().name }}</strong>
                <span>آکادمی · فروشگاه</span>
              </div>
              <div class="ts-mini-hero">
                <h4>هنر پخت و شیرینی‌پزی</h4>
                <p>آموزش عمیق و انتخاب ابزارهای ماندگار.</p>
                <div class="ts-mini-actions">
                  <button type="button" class="ts-mini-btn">شروع یادگیری</button>
                  <button type="button" class="ts-mini-btn-ghost">فروشگاه</button>
                </div>
              </div>
              <div class="ts-mini-card">
                <div class="ts-mini-thumb"></div>
                <div>
                  <small>مواد اولیه</small>
                  <strong>شکلات کوورتور ۷۰٪</strong>
                  <span class="tabular">۹۴۰٬۰۰۰ تومان</span>
                </div>
              </div>
              <div class="ts-mini-card ts-mini-course">
                <small>آکادمی · ترکیبی</small>
                <strong>شیرینی‌پزی مدرن فرانسوی</strong>
                <span class="tabular">۲۴ ساعت · الهام فرهادی</span>
              </div>
              <div class="ts-mini-input-row">
                <input type="text" readonly value="جست‌وجوی محصولات…" aria-label="پیش‌نمایش فیلد ورودی">
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  `
})
export class ThemeStudioComponent {
  readonly theme = inject(ThemeService);
  private readonly toast = inject(ToastService);
  private readonly api = inject(PlatformApi);
  readonly siteConfig = inject(SiteConfigService);
  readonly publishedChange = output<void>();

  readonly compareMode = signal(false);
  readonly publishing = signal(false);

  readonly activePreset = computed(() => getPresetById(this.theme.published().presetId));
  readonly draftVars = computed(() => this.theme.toCssVariables(this.theme.draft()));
  readonly publishedVars = computed(() => this.theme.toCssVariables(this.theme.published()));

  readonly tokenFields: TokenEditorItem[] = [
    { key: 'primary', label: 'رنگ اصلی', hint: 'دکمه‌ها و اکشن‌های کلیدی' },
    { key: 'secondary', label: 'رنگ ثانویه', hint: 'اجزای مکمل و پیوندها' },
    { key: 'accent', label: 'رنگ تأکید (Accent)', hint: 'هایلایت‌ها و جزئیات' },
    { key: 'background', label: 'پس‌زمینه صفحه', hint: 'بوم اصلی وب‌سایت' },
    { key: 'surface', label: 'سطح کارت‌ها', hint: 'کارت محصول و پنل‌ها' },
    { key: 'surfaceMuted', label: 'سطح ملایم', hint: 'نوارهای تفکیک و فیلتر' },
    { key: 'textPrimary', label: 'رنگ متن اصلی', hint: 'پاراگراف‌ها و برچسب‌ها' },
    { key: 'heading', label: 'رنگ تیترها', hint: 'عناوین بزرگ و بخش‌ها' },
    { key: 'border', label: 'رنگ خطوط مرزی', hint: 'خطوط جداکننده ظریف' }
  ];

  selectPreset(id: string): void {
    this.theme.selectPresetInDraft(id);
  }

  setMode(mode: ThemeMode): void {
    this.theme.setDraftMode(mode);
  }

  setToken<K extends keyof ThemeTokens>(key: K, value: string): void {
    this.theme.updateDraftToken(key, value);
    if (key === 'primary') {
      this.theme.updateDraftToken('primaryHover', value);
    }
  }

  setTokenHex<K extends keyof ThemeTokens>(key: K, value: string): void {
    const trimmed = value.trim();
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed)) {
      this.setToken(key, trimmed);
    }
  }

  setFont(font: FontChoice): void {
    this.theme.setDraftFont(font);
  }

  setButtonStyle(style: ButtonStyle): void {
    this.theme.setDraftButtonStyle(style);
  }

  setRadius(radius: RadiusScale): void {
    this.theme.setDraftRadius(radius);
  }

  setShadow(shadow: ShadowScale): void {
    this.theme.setDraftShadow(shadow);
  }

  toggleLivePreview(): void {
    this.theme.setLivePreview(!this.theme.livePreviewEnabled());
  }

  saveDraft(): void {
    this.theme.saveDraft();
    this.toast.show('پیش‌نویس تم با موفقیت ذخیره شد.');
  }

  discard(): void {
    this.theme.discardDraft();
    this.toast.show('تغییرات پیش‌نویس لغو شد.', 'info');
  }

  resetDefault(): void {
    this.theme.resetToDefault(false);
    this.toast.show('پیش‌نویس به تم پیش‌فرض مینیمال گرم بازگشت.', 'info');
  }

  publish(): void {
    this.publishing.set(true);
    const published = this.theme.publishDraft();
    // Attempt syncing primary/accent colors with backend branding contract when available
    this.api.get<Record<string, unknown>>('/branding').subscribe({
      next: branding => {
        const body = {
          ...branding,
          primaryColor: published.tokens.primary,
          accentColor: published.tokens.accent
        };
        this.api.send('PUT', '/branding', body).subscribe({
          next: () => this.finishPublish(true),
          error: () => this.finishPublish(false)
        });
      },
      error: () => this.finishPublish(false)
    });
  }

  private finishPublish(syncedRemote: boolean): void {
    this.publishing.set(false);
    this.publishedChange.emit();
    this.toast.show(
      syncedRemote
        ? 'تم جدید منتشر شد و با مشخصات سازمان همگام گردید.'
        : 'تم جدید منتشر شد و در مرورگر ذخیره گردید.'
    );
  }

  setUserPrefMode(mode: ThemeMode | 'inherit'): void {
    this.theme.updateUserPrefs({ mode });
  }

  toggleCompact(): void {
    this.theme.updateUserPrefs({ compactDensity: !this.theme.userPrefs().compactDensity });
  }
}
