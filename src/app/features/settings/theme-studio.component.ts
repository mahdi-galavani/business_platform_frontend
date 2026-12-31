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
  templateUrl: './theme-studio.component.html'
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
