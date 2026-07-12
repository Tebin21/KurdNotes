import { useCallback, useEffect, useState } from 'react';
import type { PropsWithChildren, ReactElement } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { radius } from '@/theme/radius';
import { shadows } from '@/theme/shadows';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useRTL } from '@/hooks/useRTL';
import { backdropFadeTiming } from '@/animations/springConfig';
import { useTheme } from '@/providers/ThemeProvider';

interface CenteredModalProps extends PropsWithChildren {
  visible: boolean;
  onClose: () => void;
  /** Fires once the close fade finishes and the native Modal has actually unmounted. */
  onHidden?: () => void;
  dismissAccessibilityLabel?: string;
}

/** Generic centered card. Appears/disappears instantly; only the backdrop fades. */
export function CenteredModal({
  visible,
  onClose,
  onHidden,
  dismissAccessibilityLabel = 'Dismiss',
  children,
}: CenteredModalProps): ReactElement | null {
  const { colors } = useTheme();
  const tokens = useResponsiveTokens();
  const isRTL = useRTL();
  const { height } = useWindowDimensions();
  const [mounted, setMounted] = useState(visible);
  const backdropOpacity = useSharedValue(0);

  // Becoming visible mounts immediately — adjusted during render (React's
  // recommended pattern for syncing state to a prop) rather than an effect,
  // so opening never costs an extra render-then-effect round trip.
  if (visible && !mounted) {
    setMounted(true);
  }

  // Must be a stable reference defined on the RN runtime (not a closure
  // created inside the worklet callback below) — react-native-worklets only
  // allows scheduling functions it can resolve back to the RN runtime.
  const handleFadeOutComplete = useCallback(() => {
    setMounted(false);
    onHidden?.();
  }, [onHidden]);

  useEffect(() => {
    if (visible) {
      backdropOpacity.value = withTiming(1, backdropFadeTiming);
    } else if (mounted) {
      backdropOpacity.value = withTiming(0, backdropFadeTiming, (finished) => {
        if (finished) runOnJS(handleFadeOutComplete)();
      });
    }
  }, [visible, mounted, backdropOpacity, handleFadeOutComplete]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: backdropOpacity.value }));

  if (!mounted) {
    return null;
  }

  return (
    <Modal
      transparent
      visible={mounted}
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View
        style={[
          styles.container,
          { direction: isRTL ? 'rtl' : 'ltr', padding: tokens.spacing('lg') },
        ]}
      >
        <Animated.View style={[styles.backdrop, { backgroundColor: colors.overlay }, backdropStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={dismissAccessibilityLabel}
          />
        </Animated.View>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.background, maxHeight: height * 0.8 },
            shadows.soft,
          ]}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.cardContent, { padding: tokens.spacing('lg') }]}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: radius.xxl,
  },
  cardContent: {},
});
