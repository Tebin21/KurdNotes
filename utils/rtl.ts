import type { StyleProp, ViewStyle } from 'react-native';

/**
 * Mirrors directional icons/graphics that don't participate in React Native's
 * automatic layout-direction flip (e.g. raw SVG chevrons).
 */
export function mirrorTransform(isRTL: boolean): StyleProp<ViewStyle> {
  return isRTL ? { transform: [{ scaleX: -1 }] } : undefined;
}
