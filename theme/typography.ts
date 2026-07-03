/**
 * Font family strings match the export names from @expo-google-fonts/vazirmatn
 * and must stay in sync with the weights loaded in hooks/useAppFonts.ts.
 */
export const fontFamily = {
  regular: 'Vazirmatn_400Regular',
  medium: 'Vazirmatn_500Medium',
  semiBold: 'Vazirmatn_600SemiBold',
  bold: 'Vazirmatn_700Bold',
  extraBold: 'Vazirmatn_800ExtraBold',
} as const;

export const typography = {
  display: { fontFamily: fontFamily.extraBold, fontSize: 34, lineHeight: 42 },
  heading1: { fontFamily: fontFamily.bold, fontSize: 26, lineHeight: 34 },
  heading2: { fontFamily: fontFamily.semiBold, fontSize: 20, lineHeight: 28 },
  body: { fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 24 },
  bodySmall: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fontFamily.medium, fontSize: 12, lineHeight: 16 },
  button: { fontFamily: fontFamily.semiBold, fontSize: 16, lineHeight: 20 },
} as const;

export type TypographyToken = keyof typeof typography;
