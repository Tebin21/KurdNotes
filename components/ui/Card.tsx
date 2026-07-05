import type { PropsWithChildren, ReactElement } from 'react';
import { View, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { shadows } from '@/theme/shadows';
import { useTheme } from '@/providers/ThemeProvider';

interface CardProps extends PropsWithChildren {
  style?: StyleProp<ViewStyle>;
}

export function Card({ children, style }: CardProps): ReactElement {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.background }, style]}>{children}</View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xxl,
    padding: spacing.lg,
    ...shadows.soft,
  },
});
