import { Injectable } from '@angular/core';

export type ThemeConfig = {
  preset: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  heading: string;
  border: string;
  buttonRadius: string;
  cardRadius: string;
  shadow: string;
  fontFamily: 'Vazirmatn Modern' | 'Iranian Sans';
  mode: 'light' | 'dark';
};

export const themePresets: ThemeConfig[] = [
  {preset:'warm-minimal',primary:'#34483b',secondary:'#e9e2d4',accent:'#aa8952',background:'#f7f5f0',surface:'#fffefa',text:'#363a35',heading:'#232a24',border:'#e4dfd4',buttonRadius:'8px',cardRadius:'12px',shadow:'low',fontFamily:'Vazirmatn Modern',mode:'light'},
  {preset:'modern-luxury',primary:'#252725',secondary:'#e8e0d0',accent:'#c3a56a',background:'#f6f3ed',surface:'#fffefa',text:'#30312e',heading:'#20221f',border:'#ddd7cb',buttonRadius:'4px',cardRadius:'6px',shadow:'high',fontFamily:'Vazirmatn Modern',mode:'light'},
  {preset:'fresh-patisserie',primary:'#74564d',secondary:'#f1e4e0',accent:'#bb7d81',background:'#fbf7f3',surface:'#fffdfb',text:'#433735',heading:'#352a29',border:'#eadfda',buttonRadius:'16px',cardRadius:'18px',shadow:'medium',fontFamily:'Vazirmatn Modern',mode:'light'},
  {preset:'contemporary-editorial',primary:'#374c57',secondary:'#e5e9e8',accent:'#b47c53',background:'#f2f4f3',surface:'#ffffff',text:'#303738',heading:'#202a2d',border:'#d7dfde',buttonRadius:'2px',cardRadius:'3px',shadow:'low',fontFamily:'Vazirmatn Modern',mode:'light'},
  {preset:'natural-artisan',primary:'#40513c',secondary:'#e7dfca',accent:'#b1844c',background:'#f5f1e7',surface:'#fcfaf4',text:'#3b3b31',heading:'#282d23',border:'#e0d8c6',buttonRadius:'8px',cardRadius:'14px',shadow:'medium',fontFamily:'Vazirmatn Modern',mode:'light'}
];

@Injectable({providedIn:'root'})
export class ThemeService {
  defaults(): ThemeConfig { return {...themePresets[0]}; }
  preset(name: string): ThemeConfig { return {...(themePresets.find(item => item.preset === name) ?? themePresets[0])}; }

  resolved(config: ThemeConfig): ThemeConfig {
    return config.mode === 'dark' ? {...config, background:'#1b201c', surface:'#262c27', secondary:'#303a32', text:'#e3e7df', heading:'#f7f5ee', border:'#414840'} : {...config};
  }

  parse(value: unknown): ThemeConfig | null {
    if (typeof value !== 'string' || !value) return null;
    try {
      const parsed = JSON.parse(value) as Partial<ThemeConfig>;
      const base = this.preset(parsed.preset ?? 'warm-minimal');
      return {...base, ...parsed, fontFamily: parsed.fontFamily === 'Iranian Sans' ? 'Iranian Sans' : 'Vazirmatn Modern', mode: parsed.mode === 'dark' ? 'dark' : 'light'};
    } catch { return null; }
  }

  apply(config: ThemeConfig): void {
    if (typeof document === 'undefined') return;
    const active = this.resolved(config);
    const root = document.documentElement;
    root.dataset['themePreset'] = active.preset;
    root.dataset['themeMode'] = active.mode;
    const tokens: Record<string,string> = {
      '--brand-primary':active.primary,'--brand-secondary':active.secondary,'--brand-accent':active.accent,
      '--brand-background':active.background,'--brand-surface':active.surface,'--brand-text':active.text,
      '--brand-heading':active.heading,'--brand-border':active.border,'--brand-button-radius':active.buttonRadius,
      '--brand-card-radius':active.cardRadius,'--brand-shadow':active.shadow === 'high' ? '0 16px 38px #20251f20' : active.shadow === 'medium' ? '0 12px 28px #30352816' : '0 6px 16px #30352810','--brand-font':`'${active.fontFamily}', sans-serif`
    };
    Object.entries(tokens).forEach(([name,value]) => root.style.setProperty(name,value));
  }

  applyPublic(themeJson: unknown, primaryColor: unknown, accentColor: unknown): void {
    const config = this.parse(themeJson) ?? this.defaults();
    if (typeof primaryColor === 'string' && /^#[\da-f]{6}$/i.test(primaryColor)) config.primary = primaryColor;
    if (typeof accentColor === 'string' && /^#[\da-f]{6}$/i.test(accentColor)) config.accent = accentColor;
    this.apply(config);
  }
}
