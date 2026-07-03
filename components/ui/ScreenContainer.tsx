import type { PropsWithChildren, ReactElement } from 'react';
import { StyleSheet, View, type ViewStyle, type StyleProp } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { MAX_CONTENT_WIDTH } from '@/constants/layout';

interface ScreenContainerProps extends PropsWithChildren {
  style?: StyleProp<ViewStyle>;
  centered?: boolean;
}

/**
 * Caps content width on large screens (tablets) so text doesn't stretch
 * full-bleed, while staying full-width on phones — no device-type checks.
 */
export function ScreenContainer({
  children,
  style,
  centered = false,
}: ScreenContainerProps): ReactElement {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.content, centered && styles.centered, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
