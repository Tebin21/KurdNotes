import { containsKurdishScript } from '@/utils/scriptDetection';

/**
 * Latin/English text uses Batica Sans, which only ships 2 weights (like Jana
 * below) — every token collapses onto regular or bold. Names match the keys
 * registered in hooks/useAppFonts.ts.
 */
export const fontFamily = {
  regular: 'BaticaSans-Regular',
  medium: 'BaticaSans-Regular',
  semiBold: 'BaticaSans-Bold',
  bold: 'BaticaSans-Bold',
  extraBold: 'BaticaSans-Bold',
} as const;

export type FontWeightToken = keyof typeof fontFamily;

/**
 * Kurdish (Sorani) only ships 2 weights — jana (regular) and jana-bold — so
 * every Vazirmatn weight collapses onto one of these two. Names match the
 * keys registered in hooks/useAppFonts.ts.
 */
export const kurdishFontFamily = {
  regular: 'Jana-Regular',
  bold: 'Jana-Bold',
} as const;

/** Which Kurdish file a given Vazirmatn weight collapses onto. */
const KURDISH_WEIGHT_BUCKET: Record<FontWeightToken, keyof typeof kurdishFontFamily> = {
  regular: 'regular',
  medium: 'regular',
  semiBold: 'bold',
  bold: 'bold',
  extraBold: 'bold',
};

/** App-language-based resolution, for static/translated UI text (titles, buttons, labels, ...). */
export function resolveFontFamily(weight: FontWeightToken, isKurdish: boolean): string {
  return isKurdish ? kurdishFontFamily[KURDISH_WEIGHT_BUCKET[weight]] : fontFamily[weight];
}

export const typography = {
  display: { fontFamily: fontFamily.extraBold, fontSize: 34, lineHeight: 42 },
  heading1: { fontFamily: fontFamily.bold, fontSize: 26, lineHeight: 34 },
  heading2: { fontFamily: fontFamily.semiBold, fontSize: 20, lineHeight: 28 },
  body: { fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 24 },
  bodySmall: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fontFamily.medium, fontSize: 12, lineHeight: 16 },
  button: { fontFamily: fontFamily.semiBold, fontSize: 16, lineHeight: 20 },
  /** Section-header label style (e.g. Settings section titles). */
  overline: { fontFamily: fontFamily.bold, fontSize: 15, lineHeight: 20 },
} as const;

export type TypographyToken = keyof typeof typography;

const TOKEN_WEIGHT: Record<TypographyToken, FontWeightToken> = {
  display: 'extraBold',
  heading1: 'bold',
  heading2: 'semiBold',
  body: 'regular',
  bodySmall: 'regular',
  caption: 'medium',
  button: 'semiBold',
  overline: 'bold',
};

/** App-language-based resolution for a typography token (screen/section/card/dialog titles, body, etc.). */
export function resolveTypographyFontFamily(token: TypographyToken, isKurdish: boolean): string {
  return resolveFontFamily(TOKEN_WEIGHT[token], isKurdish);
}

/**
 * Jana's diacritics and joined Arabic-script letterforms need more vertical
 * headroom than BaticaSans's Latin metrics at the same pixel fontSize.
 * Starting values — confirm against real Jana rendering.
 */
const KURDISH_LINE_HEIGHT_RATIO: Partial<Record<TypographyToken, number>> = {
  body: 1.68, // was 1.5 (24/16) for Latin
  caption: 1.48, // was 1.333 (16/12) for Latin
};

/**
 * Line-height ratio for a text block. Pass `isKurdishScript` using whichever
 * signal already decided that block's font family: `containsKurdishScript(text)`
 * for user-generated names (matches `resolveDynamicFontFamily`), or the app's
 * `isKurdish` flag for translated UI text (matches `resolveTypographyFontFamily`/
 * `fontFamilyForToken`). Never `isRTL` — layout direction and rendered script
 * are independent (a Kurdish-app user can name a folder in Latin script).
 */
export function getLineHeightRatio(token: TypographyToken, isKurdishScript: boolean): number {
  const latinRatio = typography[token].lineHeight / typography[token].fontSize;
  return isKurdishScript ? (KURDISH_LINE_HEIGHT_RATIO[token] ?? latinRatio) : latinRatio;
}

/**
 * Script-based resolution for user-generated text (folder/file names) that isn't
 * tied to the app's selected language — inspects the actual string instead.
 */
export function resolveDynamicFontFamily(text: string, weight: FontWeightToken): string {
  return containsKurdishScript(text) ? kurdishFontFamily[KURDISH_WEIGHT_BUCKET[weight]] : fontFamily[weight];
}
