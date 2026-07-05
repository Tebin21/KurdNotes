import { Children, isValidElement } from 'react';
import type { PropsWithChildren, ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRTL } from '@/hooks/useRTL';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { rtlTextStyle } from '@/utils/rtl';
import { radius } from '@/theme/radius';
import { shadows } from '@/theme/shadows';
import { typography } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';

interface SettingsSectionProps extends PropsWithChildren {
  title?: string;
}

/** Ratio derived from the existing type token (theme/typography.ts), not invented. */
const OVERLINE_LINE_HEIGHT_RATIO = typography.overline.lineHeight / typography.overline.fontSize;

export function SettingsSection({ title, children }: SettingsSectionProps): ReactElement {
  const { colors, fontFamilyForToken } = useTheme();
  const isRTL = useRTL();
  const tokens = useResponsiveTokens();
  const direction = isRTL ? 'rtl' : 'ltr';
  const rows = Children.toArray(children).filter(isValidElement);

  const titleFontSize = tokens.fontSize('overline');
  const titleLineHeight = Math.round(titleFontSize * OVERLINE_LINE_HEIGHT_RATIO);

  return (
    <View style={[styles.section, { direction, marginTop: tokens.spacing('lg') }]}>
      {title ? (
        <Text
          style={[
            styles.title,
            {
              color: colors.textPrimary,
              fontFamily: fontFamilyForToken('overline'),
              fontSize: titleFontSize,
              lineHeight: titleLineHeight,
              marginBottom: tokens.spacing('sm'),
              marginHorizontal: tokens.spacing('xs'),
              ...rtlTextStyle(isRTL),
            },
          ]}
        >
          {title}
        </Text>
      ) : null}
      <View style={[styles.list, { direction, gap: tokens.spacing('sm') + Math.round(4 * tokens.scale) }]}>
        {rows.map((row, index) => (
          <View
            key={row.key ?? index}
            style={[
              styles.card,
              {
                backgroundColor: colors.background,
                direction,
                paddingHorizontal: tokens.spacing('lg'),
                ...shadows.soft,
              },
            ]}
          >
            {row}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {},
  title: {
    alignSelf: 'flex-start',
  },
  list: {},
  card: {
    borderRadius: radius.xxl,
  },
});
