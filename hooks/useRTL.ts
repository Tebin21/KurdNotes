import { I18nManager } from 'react-native';

/**
 * I18nManager.isRTL is fixed for the lifetime of a JS session (any change
 * requires a full reload, handled in services/rtl.ts), so this can be read
 * directly without subscribing to any store.
 */
export function useRTL(): boolean {
  return I18nManager.isRTL;
}
