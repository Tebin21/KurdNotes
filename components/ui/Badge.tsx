import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

interface BadgeProps {
  label: string;
  tone?: 'neutral' | 'danger';
}

/** Small text pill, e.g. a converted-format chip on a PDF card. */
export function Badge({ label, tone = 'neutral' }: BadgeProps): ReactElement {
  return (
    <View style={[styles.pill, tone === 'danger' && styles.pillDanger]}>
      <Text style={[styles.label, tone === 'danger' && styles.labelDanger]}>{label}</Text>
    </View>
  );
}

/** Small filled dot with a star glyph, used on favorited folder/file cards. */
export function FavoriteBadge({ size = 20 }: { size?: number }): ReactElement {
  return (
    <View style={[styles.favoriteBadge, { width: size, height: size, borderRadius: size / 2 }]}>
      <Icon name="star-filled" size={size * 0.6} color={colors.secondary} />
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    backgroundColor: colors.surface,
    alignSelf: 'flex-start',
  },
  pillDanger: {
    backgroundColor: colors.dangerMuted,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  labelDanger: {
    color: colors.danger,
  },
  favoriteBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
});
