import type { StyleProp, TextStyle, ViewStyle } from 'react-native';

/**
 * Mirrors directional icons/graphics that don't participate in React Native's
 * automatic layout-direction flip (e.g. raw SVG chevrons).
 */
export function mirrorTransform(isRTL: boolean): StyleProp<ViewStyle> {
  return isRTL ? { transform: [{ scaleX: -1 }] } : undefined;
}

/**
 * Text alignment/writing-direction pair that every RTL-aware text block needs,
 * since React Native doesn't flip these automatically the way it does flexDirection.
 */
export function rtlTextStyle(isRTL: boolean): TextStyle {
  return {
    textAlign: isRTL ? 'right' : 'left',
    writingDirection: isRTL ? 'rtl' : 'ltr',
  };
}
