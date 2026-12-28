export type ThemeMode = 'light' | 'dark';
export type RadiusScale = 'sharp' | 'balanced' | 'soft';
export type ShadowScale = 'flat' | 'subtle' | 'elevated';
export type ButtonStyle = 'solid' | 'soft' | 'outline';
export type FontChoice = 'vazirmatn' | 'iransans' | 'modern-sans';

export interface ThemeTokens {
  primary: string;
  primaryHover: string;
  onPrimary: string;
  secondary: string;
  accent: string;
  accentSoft: string;
  background: string;
  surface: string;
  surfaceMuted: string;
  surfaceStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  heading: string;
  border: string;
  borderStrong: string;
  sidebarBg: string;
  sidebarText: string;
  sidebarMuted: string;
  sidebarActiveBg: string;
  sidebarActiveText: string;
  heroBg: string;
  heroText: string;
  heroMuted: string;
  success: string;
  warning: string;
  danger: string;
}

export interface ThemeConfig {
  presetId: string;
  mode: ThemeMode;
  font: FontChoice;
  radiusScale: RadiusScale;
  shadowScale: ShadowScale;
  buttonStyle: ButtonStyle;
  tokens: ThemeTokens;
  updatedAt?: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  englishName: string;
  description: string;
  mood: string;
  swatches: [string, string, string, string];
  light: ThemeTokens;
  dark: ThemeTokens;
  defaultFont: FontChoice;
  defaultRadius: RadiusScale;
  defaultShadow: ShadowScale;
  defaultButton: ButtonStyle;
}

export const FONT_OPTIONS: { id: FontChoice; label: string; sample: string; family: string }[] = [
  {
    id: 'vazirmatn',
    label: 'وزیرمتن (پیش‌فرض)',
    sample: 'هنر پخت و شیرینی‌پزی معاصر',
    family: "'Vazirmatn Modern', 'Vazirmatn Variable', 'Iranian Sans', Tahoma, sans-serif"
  },
  {
    id: 'iransans',
    label: 'ایران‌سنس کلاسیک',
    sample: 'توازن خوانایی و وقار تایپوگرافی',
    family: "'Iranian Sans', 'IRANSans Web', 'Vazirmatn Modern', Tahoma, sans-serif"
  },
  {
    id: 'modern-sans',
    label: 'ایران‌سنس وب نرم',
    sample: 'ساختار مدرن برای تجربهٔ دیجیتال',
    family: "'IRANSans Web', 'Vazirmatn Modern', 'Iranian Sans', Tahoma, sans-serif"
  }
];

export const RADIUS_SCALES: Record<RadiusScale, { sm: string; md: string; lg: string; btn: string; label: string }> = {
  sharp: { sm: '2px', md: '4px', lg: '6px', btn: '3px', label: 'معماری و تیز' },
  balanced: { sm: '6px', md: '10px', lg: '16px', btn: '8px', label: 'متعادل' },
  soft: { sm: '10px', md: '16px', lg: '22px', btn: '999px', label: 'نرم و ارگانیک' }
};

export const SHADOW_SCALES: Record<ShadowScale, { sm: string; md: string; lg: string; label: string }> = {
  flat: {
    sm: 'none',
    md: '0 1px 0 rgba(0, 0, 0, 0.04)',
    lg: '0 4px 16px rgba(0, 0, 0, 0.05)',
    label: 'تخت و مینیمال'
  },
  subtle: {
    sm: '0 1px 3px rgba(24, 24, 20, 0.04), 0 1px 2px rgba(24, 24, 20, 0.02)',
    md: '0 8px 24px rgba(24, 24, 20, 0.06)',
    lg: '0 20px 50px rgba(24, 24, 20, 0.1)',
    label: 'ظریف و لطیف'
  },
  elevated: {
    sm: '0 2px 6px rgba(20, 20, 18, 0.06)',
    md: '0 12px 32px rgba(20, 20, 18, 0.1)',
    lg: '0 26px 64px rgba(20, 20, 18, 0.16)',
    label: 'عمق‌دار'
  }
};

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'warm-minimal',
    name: 'مینیمال گرم',
    englishName: 'Warm Minimal',
    description: 'عاج گرم، بژ لطیف، ذغالی عمیق و طلایی مهار‌شده برای تجربه‌ای آرام و اصیل.',
    mood: 'اسکاندیناویایی و صمیمی',
    swatches: ['#FAF8F4', '#EFEBDF', '#232622', '#A88952'],
    defaultFont: 'vazirmatn',
    defaultRadius: 'balanced',
    defaultShadow: 'subtle',
    defaultButton: 'solid',
    light: {
      primary: '#2F3A32',
      primaryHover: '#222B25',
      onPrimary: '#FAF8F4',
      secondary: '#5E6856',
      accent: '#A88952',
      accentSoft: '#F3ECE0',
      background: '#FAF8F4',
      surface: '#FFFFFF',
      surfaceMuted: '#F2EEE7',
      surfaceStrong: '#E8E1D6',
      textPrimary: '#232622',
      textSecondary: '#545750',
      textMuted: '#787A72',
      heading: '#1B1D1A',
      border: '#E4DDD2',
      borderStrong: '#CBC1B2',
      sidebarBg: '#202420',
      sidebarText: '#ECEAE4',
      sidebarMuted: '#9EA299',
      sidebarActiveBg: '#A88952',
      sidebarActiveText: '#1A1C19',
      heroBg: '#232824',
      heroText: '#FAF7F1',
      heroMuted: '#D4CFC4',
      success: '#2E6A4E',
      warning: '#9A6B26',
      danger: '#A63A3A'
    },
    dark: {
      primary: '#D4B982',
      primaryHover: '#E2CB9A',
      onPrimary: '#1A1C19',
      secondary: '#8C9682',
      accent: '#C7A668',
      accentSoft: '#2E2A22',
      background: '#161715',
      surface: '#1F211E',
      surfaceMuted: '#282B26',
      surfaceStrong: '#333630',
      textPrimary: '#F0ECE4',
      textSecondary: '#BDB9B0',
      textMuted: '#8E8B82',
      heading: '#FAF7F0',
      border: '#32352F',
      borderStrong: '#474B42',
      sidebarBg: '#121311',
      sidebarText: '#E8E4DC',
      sidebarMuted: '#8E9088',
      sidebarActiveBg: '#C7A668',
      sidebarActiveText: '#161715',
      heroBg: '#1D201D',
      heroText: '#FAF7F0',
      heroMuted: '#C9C4B8',
      success: '#67B08C',
      warning: '#DFAD5D',
      danger: '#E07474'
    }
  },
  {
    id: 'modern-luxury',
    name: 'لوکس معاصر',
    englishName: 'Modern Luxury',
    description: 'تضاد شیک ذغالی، کرم روشن و طلای شامپاین با ساختار ادیتوریال و دقیق.',
    mood: 'شیک و مجلل',
    swatches: ['#181918', '#F6F2E9', '#C8A96B', '#3E423F'],
    defaultFont: 'vazirmatn',
    defaultRadius: 'sharp',
    defaultShadow: 'subtle',
    defaultButton: 'solid',
    light: {
      primary: '#181918',
      primaryHover: '#2C2E2C',
      onPrimary: '#F6F2E9',
      secondary: '#4A4741',
      accent: '#B69450',
      accentSoft: '#F3ECE0',
      background: '#F6F3EC',
      surface: '#FFFEFC',
      surfaceMuted: '#EDE8DE',
      surfaceStrong: '#E2DACB',
      textPrimary: '#1A1B1A',
      textSecondary: '#4E4B45',
      textMuted: '#757169',
      heading: '#111211',
      border: '#E1D9CB',
      borderStrong: '#C6BBA6',
      sidebarBg: '#141514',
      sidebarText: '#F0ECE3',
      sidebarMuted: '#99948A',
      sidebarActiveBg: '#C8A96B',
      sidebarActiveText: '#141514',
      heroBg: '#141514',
      heroText: '#FAF7F0',
      heroMuted: '#CEC7B8',
      success: '#2A6347',
      warning: '#9A6C22',
      danger: '#9F3232'
    },
    dark: {
      primary: '#C8A96B',
      primaryHover: '#D8BD84',
      onPrimary: '#131413',
      secondary: '#8A8478',
      accent: '#D2B477',
      accentSoft: '#29241B',
      background: '#111211',
      surface: '#1A1B1A',
      surfaceMuted: '#242523',
      surfaceStrong: '#2E302D',
      textPrimary: '#F3EFE6',
      textSecondary: '#C2BDB2',
      textMuted: '#8F8A7F',
      heading: '#FFFFFF',
      border: '#2E2F2C',
      borderStrong: '#444640',
      sidebarBg: '#0C0D0C',
      sidebarText: '#ECE7DD',
      sidebarMuted: '#878278',
      sidebarActiveBg: '#C8A96B',
      sidebarActiveText: '#111211',
      heroBg: '#181918',
      heroText: '#FFFFFF',
      heroMuted: '#CBC5B7',
      success: '#6BB58E',
      warning: '#E0B262',
      danger: '#E17272'
    }
  },
  {
    id: 'fresh-patisserie',
    name: 'قنادی لطیف',
    englishName: 'Fresh Patisserie',
    description: 'کرم مخملی، رز غبارآلود و قهوه‌ای کاکائویی؛ الهام‌گرفته از شیرینی‌پزی‌های پاریسی.',
    mood: 'ظریف و هنری',
    swatches: ['#FCF8F5', '#B98280', '#4A352D', '#F2E7E4'],
    defaultFont: 'vazirmatn',
    defaultRadius: 'soft',
    defaultShadow: 'subtle',
    defaultButton: 'solid',
    light: {
      primary: '#4A352D',
      primaryHover: '#362620',
      onPrimary: '#FCF8F5',
      secondary: '#7B5E54',
      accent: '#B47977',
      accentSoft: '#F6EAEA',
      background: '#FCF8F5',
      surface: '#FFFFFF',
      surfaceMuted: '#F4ECE8',
      surfaceStrong: '#E9DCD6',
      textPrimary: '#362823',
      textSecondary: '#66524B',
      textMuted: '#8C7871',
      heading: '#261B17',
      border: '#EAE0DC',
      borderStrong: '#D3C3BC',
      sidebarBg: '#362722',
      sidebarText: '#F8EFEA',
      sidebarMuted: '#C2AEA6',
      sidebarActiveBg: '#C99694',
      sidebarActiveText: '#2A1D18',
      heroBg: '#3C2B25',
      heroText: '#FDF8F4',
      heroMuted: '#E0CFC7',
      success: '#346E54',
      warning: '#A46D2A',
      danger: '#A63E4A'
    },
    dark: {
      primary: '#D4A5A2',
      primaryHover: '#E2BABA',
      onPrimary: '#241815',
      secondary: '#9F8076',
      accent: '#C98E8B',
      accentSoft: '#352524',
      background: '#1C1614',
      surface: '#261E1B',
      surfaceMuted: '#322824',
      surfaceStrong: '#40342F',
      textPrimary: '#F6ECE8',
      textSecondary: '#C8B6B0',
      textMuted: '#9A867F',
      heading: '#FFF8F4',
      border: '#3C302B',
      borderStrong: '#52423B',
      sidebarBg: '#16110F',
      sidebarText: '#F2E6E1',
      sidebarMuted: '#9E8B84',
      sidebarActiveBg: '#D4A5A2',
      sidebarActiveText: '#1C1614',
      heroBg: '#2A201D',
      heroText: '#FFF8F4',
      heroMuted: '#D7C5BE',
      success: '#74B898',
      warning: '#E0AE66',
      danger: '#E27E89'
    }
  },
  {
    id: 'contemporary-editorial',
    name: 'ادیتوریال معاصر',
    englishName: 'Contemporary Editorial',
    description: 'ساختار مجله‌ای با بوم خنثی، تایپوگرافی قدرتمند و رنگ تأکید خاکستری-آبی آرام.',
    mood: 'مدرن و شفاف',
    swatches: ['#F6F6F4', '#1A1A1A', '#4D5E69', '#E5E7E4'],
    defaultFont: 'vazirmatn',
    defaultRadius: 'sharp',
    defaultShadow: 'flat',
    defaultButton: 'outline',
    light: {
      primary: '#1C1E1F',
      primaryHover: '#0E1011',
      onPrimary: '#FFFFFF',
      secondary: '#4D5E69',
      accent: '#3F5C6E',
      accentSoft: '#E8EFF3',
      background: '#F5F5F3',
      surface: '#FFFFFF',
      surfaceMuted: '#ECECE9',
      surfaceStrong: '#DFE0DC',
      textPrimary: '#1D1E1E',
      textSecondary: '#4E5154',
      textMuted: '#74777A',
      heading: '#111213',
      border: '#DCDBD6',
      borderStrong: '#BFBEB8',
      sidebarBg: '#1A1D1F',
      sidebarText: '#F1F2F3',
      sidebarMuted: '#9CA3A8',
      sidebarActiveBg: '#FFFFFF',
      sidebarActiveText: '#141719',
      heroBg: '#1E2225',
      heroText: '#F8F9FA',
      heroMuted: '#C7CCD0',
      success: '#27684A',
      warning: '#946820',
      danger: '#A63434'
    },
    dark: {
      primary: '#E8ECEE',
      primaryHover: '#FFFFFF',
      onPrimary: '#141618',
      secondary: '#8CA0AC',
      accent: '#7BA1B8',
      accentSoft: '#1E282E',
      background: '#121314',
      surface: '#1A1C1E',
      surfaceMuted: '#24272A',
      surfaceStrong: '#2F3336',
      textPrimary: '#EFF1F2',
      textSecondary: '#BAC0C4',
      textMuted: '#888F94',
      heading: '#FFFFFF',
      border: '#2D3135',
      borderStrong: '#43484D',
      sidebarBg: '#0E0F10',
      sidebarText: '#E9ECEE',
      sidebarMuted: '#868D92',
      sidebarActiveBg: '#7BA1B8',
      sidebarActiveText: '#101417',
      heroBg: '#1C2023',
      heroText: '#FFFFFF',
      heroMuted: '#C3CBD0',
      success: '#6BB590',
      warning: '#DFB062',
      danger: '#E27272'
    }
  },
  {
    id: 'natural-artisan',
    name: 'آرتیسان طبیعی',
    englishName: 'Natural Artisan',
    description: 'سبز زیتونی خاکی، شن گرم و بافت‌های طبیعی برای برندهای دست‌ساز و ارگانیک.',
    mood: 'طبیعی و خاکی',
    swatches: ['#F6F2EA', '#364A3B', '#8A6E4E', '#E3DACB'],
    defaultFont: 'vazirmatn',
    defaultRadius: 'balanced',
    defaultShadow: 'subtle',
    defaultButton: 'solid',
    light: {
      primary: '#2F4636',
      primaryHover: '#223327',
      onPrimary: '#F6F2EA',
      secondary: '#6B5843',
      accent: '#8E6F46',
      accentSoft: '#EFE7DA',
      background: '#F6F2EA',
      surface: '#FFFDFA',
      surfaceMuted: '#ECE5D8',
      surfaceStrong: '#DFD6C6',
      textPrimary: '#242B24',
      textSecondary: '#515A50',
      textMuted: '#757B72',
      heading: '#1B221C',
      border: '#DED6C8',
      borderStrong: '#C2B7A5',
      sidebarBg: '#203025',
      sidebarText: '#EEF2EC',
      sidebarMuted: '#9FB0A1',
      sidebarActiveBg: '#C8A972',
      sidebarActiveText: '#1B261E',
      heroBg: '#24352A',
      heroText: '#F8F5EE',
      heroMuted: '#CCD4C8',
      success: '#2E6A4E',
      warning: '#9C6C22',
      danger: '#A43B3B'
    },
    dark: {
      primary: '#A3BE9F',
      primaryHover: '#B9D1B6',
      onPrimary: '#162018',
      secondary: '#B29B7B',
      accent: '#CCA86E',
      accentSoft: '#292A20',
      background: '#141915',
      surface: '#1C241E',
      surfaceMuted: '#263028',
      surfaceStrong: '#313E34',
      textPrimary: '#EDF0E9',
      textSecondary: '#B9C1B5',
      textMuted: '#889284',
      heading: '#F8F9F4',
      border: '#2F3B32',
      borderStrong: '#445448',
      sidebarBg: '#101511',
      sidebarText: '#E7ECE4',
      sidebarMuted: '#8A988B',
      sidebarActiveBg: '#CCA86E',
      sidebarActiveText: '#141915',
      heroBg: '#1D2920',
      heroText: '#F7F8F3',
      heroMuted: '#C5CEC0',
      success: '#72BA94',
      warning: '#DFB062',
      danger: '#E27474'
    }
  }
];

export const DEFAULT_PRESET_ID = 'warm-minimal';

export function buildConfigFromPreset(preset: ThemePreset, mode: ThemeMode = 'light'): ThemeConfig {
  return {
    presetId: preset.id,
    mode,
    font: preset.defaultFont,
    radiusScale: preset.defaultRadius,
    shadowScale: preset.defaultShadow,
    buttonStyle: preset.defaultButton,
    tokens: { ...(mode === 'dark' ? preset.dark : preset.light) }
  };
}

export function getPresetById(id: string): ThemePreset {
  return THEME_PRESETS.find(p => p.id === id) ?? THEME_PRESETS[0];
}
