import {
  getAppIconName,
  setAlternateAppIcon,
  supportsAlternateIcons,
} from 'expo-alternate-app-icons';
import { DEFAULT_APPEARANCE, ICON_OPTIONS, IconColorId } from '../constants/appearance';

const nativeName = (id: IconColorId) => id.charAt(0).toUpperCase() + id.slice(1);

export const appIconService = {
  isSupported: supportsAlternateIcons,

  /** 端末に今出ているアイコン。変更に対応していない環境では null。 */
  getCurrent(): IconColorId | null {
    if (!supportsAlternateIcons) return null;
    const name = getAppIconName();
    return ICON_OPTIONS.find((o) => nativeName(o.id) === name)?.id ?? DEFAULT_APPEARANCE.icon;
  },

  async set(id: IconColorId): Promise<void> {
    await setAlternateAppIcon(id === DEFAULT_APPEARANCE.icon ? null : nativeName(id));
  },
};
