import { Injectable, computed, effect, signal } from '@angular/core';
import {
  ButtonStyle,
  DEFAULT_PRESET_ID,
  FONT_OPTIONS,
  FontChoice,
  RADIUS_SCALES,
  RadiusScale,
  SHADOW_SCALES,
  ShadowScale,
  THEME_PRESETS,
  ThemeConfig,
  ThemeMode,
  ThemeTokens,
  buildConfigFromPreset,
  getPresetById
} from './theme.presets';

export interface DashboardUserPrefs {
  mode: ThemeMode | 'inherit';
  compactDensity: boolean;
}

const PUBLISHED_KEY_PREFIX = 'fandogh.theme.published.';
const DRAFT_KEY_PREFIX = 'fandogh.theme.draft.';
const USER_PREFS_KEY = 'fandogh.user.dashboardPrefs';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly presets = THEME_PRESETS;
  readonly fonts = FONT_OPTIONS;
  readonly radiusScales = RADIUS_SCALES;
  readonly shadowScales = SHADOW_SCALES;

  private readonly scope = signal<string>('fandoq');
  readonly published = signal<ThemeConfig>(this.loadPublished('fandoq'));
  readonly draft = signal<ThemeConfig>(this.loadDraft('fandoq', this.published()));
  readonly livePreviewEnabled = signal<boolean>(false);
  readonly userPrefs = signal<DashboardUserPrefs>(this.loadUserPrefs());

  readonly activeConfig = computed<ThemeConfig>(() =>
    this.livePreviewEnabled() ? this.draft() : this.published()
  );

  readonly hasUnpublishedChanges = computed<boolean>(() =>
    JSON.stringify(this.normalizeForCompare(this.draft())) !==
    JSON.stringify(this.normalizeForCompare(this.published()))
  );

  constructor() {
    effect(() => {
      this.applyToDocument(this.activeConfig());
    });
  }

  setScope(slug: string): void {
    const clean = slug?.trim() || 'fandoq';
    if (clean === this.scope()) return;
    this.scope.set(clean);
    const pub = this.loadPublished(clean);
    this.published.set(pub);
    this.draft.set(this.loadDraft(clean, pub));
    this.livePreviewEnabled.set(false);
  }

  syncFromBranding(branding: Record<string, unknown>): void {
    const primary = this.validHex(branding['primaryColor']);
    const accent = this.validHex(branding['accentColor']);
    if (!primary && !accent) return;
    // Apply only if no local customized published theme overrides it, or keep consistent fallback
    const stored = this.safeGetItem(PUBLISHED_KEY_PREFIX + this.scope());
    if (stored) return;
    this.published.update(cfg => ({
      ...cfg,
      tokens: {
        ...cfg.tokens,
        ...(primary ? { primary, primaryHover: primary } : {}),
        ...(accent ? { accent } : {})
      }
    }));
    this.draft.set(this.cloneConfig(this.published()));
  }

  applyPublic(themeJson: unknown, primaryColor?: unknown, accentColor?: unknown): void {
    let parsed: Record<string, unknown> = {};
    if (typeof themeJson === 'string' && themeJson.trim()) {
      try {
        const obj = JSON.parse(themeJson);
        if (obj && typeof obj === 'object') parsed = obj as Record<string, unknown>;
      } catch {
        // Ignore malformed themeJson
      }
    } else if (themeJson && typeof themeJson === 'object') {
      parsed = themeJson as Record<string, unknown>;
    }
    this.syncFromBranding({
      ...parsed,
      ...(primaryColor !== undefined ? { primaryColor } : {}),
      ...(accentColor !== undefined ? { accentColor } : {})
    });
  }

  selectPresetInDraft(presetId: string): void {
    const preset = getPresetById(presetId);
    const next = buildConfigFromPreset(preset, this.draft().mode);
    this.draft.set(next);
  }

  setDraftMode(mode: ThemeMode): void {
    const preset = getPresetById(this.draft().presetId);
    this.draft.update(cfg => ({
      ...cfg,
      mode,
      tokens: { ...(mode === 'dark' ? preset.dark : preset.light) }
    }));
  }

  updateDraftToken<K extends keyof ThemeTokens>(key: K, value: ThemeTokens[K]): void {
    this.draft.update(cfg => ({
      ...cfg,
      tokens: { ...cfg.tokens, [key]: value }
    }));
  }

  setDraftFont(font: FontChoice): void {
    this.draft.update(cfg => ({ ...cfg, font }));
  }

  setDraftRadius(radiusScale: RadiusScale): void {
    this.draft.update(cfg => ({ ...cfg, radiusScale }));
  }

  setDraftShadow(shadowScale: ShadowScale): void {
    this.draft.update(cfg => ({ ...cfg, shadowScale }));
  }

  setDraftButtonStyle(buttonStyle: ButtonStyle): void {
    this.draft.update(cfg => ({ ...cfg, buttonStyle }));
  }

  setLivePreview(enabled: boolean): void {
    this.livePreviewEnabled.set(enabled);
  }

  saveDraft(): void {
    this.safeSetItem(DRAFT_KEY_PREFIX + this.scope(), JSON.stringify(this.draft()));
  }

  publishDraft(): ThemeConfig {
    const next: ThemeConfig = {
      ...this.cloneConfig(this.draft()),
      updatedAt: new Date().toISOString()
    };
    this.published.set(next);
    this.draft.set(this.cloneConfig(next));
    this.livePreviewEnabled.set(false);
    this.safeSetItem(PUBLISHED_KEY_PREFIX + this.scope(), JSON.stringify(next));
    this.safeRemoveItem(DRAFT_KEY_PREFIX + this.scope());
    return next;
  }

  discardDraft(): void {
    this.draft.set(this.cloneConfig(this.published()));
    this.livePreviewEnabled.set(false);
    this.safeRemoveItem(DRAFT_KEY_PREFIX + this.scope());
  }

  resetToDefault(publishImmediately = false): void {
    const def = buildConfigFromPreset(getPresetById(DEFAULT_PRESET_ID), 'light');
    this.draft.set(def);
    if (publishImmediately) {
      this.publishDraft();
    } else {
      this.saveDraft();
    }
  }

  updateUserPrefs(partial: Partial<DashboardUserPrefs>): void {
    this.userPrefs.update(prev => {
      const next = { ...prev, ...partial };
      this.safeSetItem(USER_PREFS_KEY, JSON.stringify(next));
      return next;
    });
  }

  /**
   * Builds inline CSS custom properties map for isolated preview containers
   * so administrators can compare published vs draft themes side-by-side.
   */
  toCssVariables(config: ThemeConfig): Record<string, string> {
    const t = config.tokens;
    const radius = RADIUS_SCALES[config.radiusScale] ?? RADIUS_SCALES.balanced;
    const shadow = SHADOW_SCALES[config.shadowScale] ?? SHADOW_SCALES.subtle;
    const font = FONT_OPTIONS.find(f => f.id === config.font)?.family ?? FONT_OPTIONS[0].family;
    return {
      '--color-primary': t.primary,
      '--color-primary-hover': t.primaryHover,
      '--color-on-primary': t.onPrimary,
      '--color-secondary': t.secondary,
      '--color-accent': t.accent,
      '--color-accent-soft': t.accentSoft,
      '--color-background': t.background,
      '--color-surface': t.surface,
      '--color-surface-muted': t.surfaceMuted,
      '--color-surface-strong': t.surfaceStrong,
      '--color-text-primary': t.textPrimary,
      '--color-text-secondary': t.textSecondary,
      '--color-text-muted': t.textMuted,
      '--color-heading': t.heading,
      '--color-border': t.border,
      '--color-border-strong': t.borderStrong,
      '--color-sidebar-bg': t.sidebarBg,
      '--color-sidebar-text': t.sidebarText,
      '--color-sidebar-muted': t.sidebarMuted,
      '--color-sidebar-active-bg': t.sidebarActiveBg,
      '--color-sidebar-active-text': t.sidebarActiveText,
      '--color-hero-bg': t.heroBg,
      '--color-hero-text': t.heroText,
      '--color-hero-muted': t.heroMuted,
      '--color-success': t.success,
      '--color-warning': t.warning,
      '--color-danger': t.danger,
      '--radius-sm': radius.sm,
      '--radius-md': radius.md,
      '--radius-lg': radius.lg,
      '--radius-btn': radius.btn,
      '--shadow-sm': shadow.sm,
      '--shadow-md': shadow.md,
      '--shadow-lg': shadow.lg,
      '--font-family': font,
      '--font-display': font
    };
  }

  private applyToDocument(config: ThemeConfig): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const vars = this.toCssVariables(config);
    for (const [key, value] of Object.entries(vars)) {
      root.style.setProperty(key, value);
    }
    root.setAttribute('data-theme-preset', config.presetId);
    root.setAttribute('data-theme-mode', config.mode);
    root.setAttribute('data-radius-scale', config.radiusScale);
    root.setAttribute('data-shadow-scale', config.shadowScale);
    root.setAttribute('data-button-style', config.buttonStyle);
    root.classList.toggle('dark', config.mode === 'dark');
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) themeColorMeta.setAttribute('content', config.tokens.heroBg);
  }

  private loadPublished(scope: string): ThemeConfig {
    const raw = this.safeGetItem(PUBLISHED_KEY_PREFIX + scope);
    if (raw) {
      const parsed = this.parseConfig(raw);
      if (parsed) return parsed;
    }
    return buildConfigFromPreset(getPresetById(DEFAULT_PRESET_ID), 'light');
  }

  private loadDraft(scope: string, fallback: ThemeConfig): ThemeConfig {
    const raw = this.safeGetItem(DRAFT_KEY_PREFIX + scope);
    if (raw) {
      const parsed = this.parseConfig(raw);
      if (parsed) return parsed;
    }
    return this.cloneConfig(fallback);
  }

  private loadUserPrefs(): DashboardUserPrefs {
    const raw = this.safeGetItem(USER_PREFS_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Partial<DashboardUserPrefs>;
        return {
          mode: parsed.mode === 'light' || parsed.mode === 'dark' ? parsed.mode : 'inherit',
          compactDensity: Boolean(parsed.compactDensity)
        };
      } catch {
        // Fallback below
      }
    }
    return { mode: 'inherit', compactDensity: false };
  }

  private parseConfig(raw: string): ThemeConfig | null {
    try {
      const p = JSON.parse(raw) as Partial<ThemeConfig>;
      if (!p || !p.tokens || !p.presetId) return null;
      const basePreset = getPresetById(p.presetId);
      const mode: ThemeMode = p.mode === 'dark' ? 'dark' : 'light';
      const baseTokens = mode === 'dark' ? basePreset.dark : basePreset.light;
      return {
        presetId: basePreset.id,
        mode,
        font: p.font === 'iransans' || p.font === 'modern-sans' ? p.font : 'vazirmatn',
        radiusScale: p.radiusScale === 'sharp' || p.radiusScale === 'soft' ? p.radiusScale : 'balanced',
        shadowScale: p.shadowScale === 'flat' || p.shadowScale === 'elevated' ? p.shadowScale : 'subtle',
        buttonStyle: p.buttonStyle === 'soft' || p.buttonStyle === 'outline' ? p.buttonStyle : 'solid',
        tokens: { ...baseTokens, ...p.tokens },
        updatedAt: p.updatedAt
      };
    } catch {
      return null;
    }
  }

  private cloneConfig(cfg: ThemeConfig): ThemeConfig {
    return { ...cfg, tokens: { ...cfg.tokens } };
  }

  private normalizeForCompare(cfg: ThemeConfig): Omit<ThemeConfig, 'updatedAt'> {
    const { updatedAt: _, ...rest } = cfg;
    return rest;
  }

  private validHex(value: unknown): string | null {
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed) ? trimmed : null;
  }

  private safeGetItem(key: string): string | null {
    try {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }

  private safeSetItem(key: string, value: string): void {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota or sandbox errors
    }
  }

  private safeRemoveItem(key: string): void {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  }
}
