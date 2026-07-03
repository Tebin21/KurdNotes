import { useEffect, useState } from 'react';
import type { PropsWithChildren, ReactElement } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { selectSpring, quickFadeTiming } from '@/animations/springConfig';

interface BottomSheetProps extends PropsWithChildren {
  visible: boolean;
  onClose: () => void;
}

/** Generic slide-up sheet. Stays mounted through the close animation, then unmounts. */
export function BottomSheet({ visible, onClose, children }: BottomSheetProps): ReactElement | null {
  const { height } = useWindowDimensions();
  const [mounted, setMounted] = useState(visible);
  const translateY = useSharedValue(height);
  const backdropOpacity = useSharedValue(0);

  // Becoming visible mounts immediately — adjusted during render (React's
  // recommended pattern for syncing state to a prop) rather than an effect,
  // so opening never costs an extra render-then-effect round trip.
  if (visible && !mounted) {
    setMounted(true);
  }

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, selectSpring);
      backdropOpacity.value = withTiming(1, quickFadeTiming);
    } else if (mounted) {
      translateY.value = withSpring(height, selectSpring);
      backdropOpacity.value = withTiming(0, quickFadeTiming, (finished) => {
        if (finished) runOnJS(setMounted)(false);
      });
    }
  }, [visible, height, mounted, translateY, backdropOpacity]);

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));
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
      <View style={styles.container}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Dismiss"
          />
        </Animated.View>
        <Animated.View style={[styles.sheet, sheetStyle]}>{children}</Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.overlay,
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
});
