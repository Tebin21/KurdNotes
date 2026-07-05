import { useEffect } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Circle,
  Path,
} from 'react-native-svg';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useTheme } from '@/providers/ThemeProvider';

const AnimatedView = Animated.createAnimatedComponent(View);

export function EmptyFolderIllustration(): ReactElement {
  const { colors } = useTheme();
  const tokens = useResponsiveTokens();
  const breathe = useSharedValue(0);

  useEffect(() => {
    breathe.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2200, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [breathe]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + breathe.value * 0.03 }],
  }));

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Transform lives on a wrapping Animated.View, not the Svg itself —
          react-native-svg's web setNativeProps can't take a Reanimated style update directly. */}
      <AnimatedView style={animatedStyle}>
        <Svg width={Math.round(140 * tokens.scale)} height={Math.round(140 * tokens.scale)} viewBox="0 0 140 140">
          <Defs>
            <SvgLinearGradient id="emptyFolderGradient" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={colors.primaryMuted} />
              <Stop offset="1" stopColor={colors.primary} stopOpacity={0.15} />
            </SvgLinearGradient>
          </Defs>
          <Circle cx={70} cy={70} r={60} fill="url(#emptyFolderGradient)" />
          <Path
            d="M38 54a6 6 0 016-6h16l6 7h30a6 6 0 016 6v34a6 6 0 01-6 6H44a6 6 0 01-6-6V54z"
            fill={colors.background}
            stroke={colors.primary}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <Path
            d="M60 82h20M70 72v20"
            stroke={colors.primary}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </Svg>
      </AnimatedView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
