import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { useRTL } from '@/hooks/useRTL';
import { rtlTextStyle } from '@/utils/rtl';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';

interface BadgeProps {
  label: string;
  tone?: 'neutral' | 'danger';
}

/** Small text pill, e.g. a converted-format chip on a PDF card. */
export function Badge({ label, tone = 'neutral' }: BadgeProps): ReactElement {
  const { colors, fontFamilyForToken } = useTheme();
  const isRTL = useRTL();
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: tone === 'danger' ? colors.dangerMuted : colors.surface },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: tone === 'danger' ? colors.danger : colors.textSecondary,
            fontFamily: fontFamilyForToken('caption'),
            ...rtlTextStyle(isRTL),
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

/** Small filled dot with a star glyph, used on favorited folder/file cards. */
export function FavoriteBadge({ size = 20 }: { size?: number }): ReactElement {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.favoriteBadge,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primary },
      ]}
    >
      <Icon name="star-filled" size={size * 0.6} color={colors.secondary} />
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  label: {
    ...typography.caption,
  },
  favoriteBadge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
