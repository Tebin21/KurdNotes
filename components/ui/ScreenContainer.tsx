import type { PropsWithChildren, ReactElement } from 'react';
import { StyleSheet, View, type ViewStyle, type StyleProp } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  DASHBOARD_HORIZONTAL_PADDING,
  DASHBOARD_MAX_CONTENT_WIDTH,
  MAX_CONTENT_WIDTH,
} from '@/constants/layout';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useTheme } from '@/providers/ThemeProvider';

interface ScreenContainerProps extends PropsWithChildren {
  style?: StyleProp<ViewStyle>;
  centered?: boolean;
  /** Swaps in the wider dashboard content cap (multi-column grid screens) instead of the default single-column width. */
  fullBleed?: boolean;
  /** Overrides the safe-area canvas color (defaults to `colors.surface`, the muted canvas cards sit on). */
  backgroundColor?: string;
}

/**
 * Caps content width on large screens (tablets) so text doesn't stretch
 * full-bleed, while staying full-width on phones — no device-type checks.
 */
export function ScreenContainer({
  children,
  style,
  centered = false,
  fullBleed = false,
  backgroundColor,
}: ScreenContainerProps): ReactElement {
  const { colors } = useTheme();
  const tokens = useResponsiveTokens();
  const paddingHorizontal = fullBleed
    ? tokens.spacing(DASHBOARD_HORIZONTAL_PADDING[tokens.breakpoint])
    : tokens.spacing('lg');
  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: backgroundColor ?? colors.surface }]}
    >
      <View
        style={[
          styles.content,
          {
            maxWidth: fullBleed ? DASHBOARD_MAX_CONTENT_WIDTH : MAX_CONTENT_WIDTH,
            paddingHorizontal,
          },
          centered && styles.centered,
          style,
        ]}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
