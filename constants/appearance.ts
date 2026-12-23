import { ImageSourcePropType } from 'react-native';
import { LIGHT_COLORS } from './theme';

/** ユーザーが「きせかえ」で選べる見た目。候補を増やすときはここに足す。 */

export type IconColorId = 'coral' | 'mint' | 'lavender' | 'sky' | 'cream' | 'butter';
export type AccentId = 'sage' | 'coral' | 'mint' | 'lavender' | 'sky' | 'butter';
export type HomeHaruId = 'none' | 'greeting' | 'pencil';

export interface Appearance {
  icon: IconColorId;
  accent: AccentId;
  homeHaru: HomeHaruId;
}

export const DEFAULT_APPEARANCE: Appearance = { icon: 'coral', accent: 'coral', homeHaru: 'greeting' };

/** コーラルは app.json の標準アイコン。ほかは expo-alternate-app-icons に登録した名前と対応する。 */
export const ICON_OPTIONS: { id: IconColorId; label: string; image: ImageSourcePropType }[] = [
  { id: 'coral', label: 'コーラル', image: require('../assets/kisekae/icon-coral.png') },
  { id: 'mint', label: 'ミント', image: require('../assets/kisekae/icon-mint.png') },
  { id: 'lavender', label: 'ラベンダー', image: require('../assets/kisekae/icon-lavender.png') },
  { id: 'sky', label: 'スカイ', image: require('../assets/kisekae/icon-sky.png') },
  { id: 'cream', label: 'クリーム', image: require('../assets/kisekae/icon-cream.png') },
  { id: 'butter', label: 'バター', image: require('../assets/kisekae/icon-butter.png') },
];

type Scale = typeof LIGHT_COLORS.sage;

const scale = (...c: string[]): Scale => ({
  50: c[0], 100: c[1], 200: c[2], 300: c[3], 400: c[4],
  500: c[5], 600: c[6], 700: c[7], 800: c[8], 900: c[9],
});

/** scale はライトモード用。ダークモードでは明暗を反転して使う。onAccent は 500 の上の文字色。 */
export const ACCENT_OPTIONS: { id: AccentId; label: string; scale: Scale; onAccent: string }[] = [
  { id: 'sage', label: 'セージ', scale: LIGHT_COLORS.sage, onAccent: '#FFFFFF' },
  { id: 'coral', label: 'コーラル', scale: LIGHT_COLORS.coral, onAccent: '#3B1A10' },
  { id: 'mint', label: 'ミント', scale: LIGHT_COLORS.mint, onAccent: '#0F2A22' },
  {
    id: 'lavender',
    label: 'ラベンダー',
    scale: scale('#F8F5FE', '#EFE9FD', '#DFD4FB', '#CBBAF7', '#B9A2F2', '#A68BEA', '#7F62CC', '#6148A6', '#45337A', '#2B2050'),
    onAccent: '#23183F',
  },
  {
    id: 'sky',
    label: 'スカイ',
    scale: scale('#F1F8FE', '#E0F0FD', '#C2E1FB', '#99CDF8', '#7ABFF5', '#5AAFF0', '#2F82C4', '#23659A', '#1A4A70', '#112F48'),
    onAccent: '#0E2A40',
  },
  {
    id: 'butter',
    label: 'バター',
    scale: scale('#FFFBEB', '#FFF4CF', '#FEE9A2', '#FDDC73', '#FBD158', '#F5C33B', '#A87807', '#7F5B08', '#5C420A', '#3A2A08'),
    onAccent: '#3A2A08',
  },
];

export const HARU_BACKGROUND = '#FDEFE4';

export const HOME_HARU_OPTIONS: {
  id: HomeHaruId;
  label: string;
  message?: string;
  image?: ImageSourcePropType;
}[] = [
  { id: 'none', label: 'なし' },
  { id: 'greeting', label: 'あいさつ', message: 'おかえり！', image: require('../assets/kisekae/haru-greeting.png') },
  { id: 'pencil', label: '鉛筆', message: '今日も3分、\nいっしょに。', image: require('../assets/kisekae/haru-pencil.png') },
];

export const invertScale = (s: Scale): Scale =>
  scale(s[900], s[800], s[700], s[600], s[500], s[400], s[300], s[200], s[100], s[50]);

/** 保存データが壊れていたり、候補が消えていたりしても既定値で動くようにする。 */
export const parseAppearance = (raw: string | null): Appearance => {
  try {
    const saved = raw ? JSON.parse(raw) : null;
    const pick = <T extends string>(options: { id: T }[], value: unknown, fallback: T): T =>
      options.find((o) => o.id === value)?.id ?? fallback;
    return {
      icon: pick(ICON_OPTIONS, saved?.icon, DEFAULT_APPEARANCE.icon),
      accent: pick(ACCENT_OPTIONS, saved?.accent, DEFAULT_APPEARANCE.accent),
      homeHaru: pick(HOME_HARU_OPTIONS, saved?.homeHaru, DEFAULT_APPEARANCE.homeHaru),
    };
  } catch {
    return DEFAULT_APPEARANCE;
  }
};
