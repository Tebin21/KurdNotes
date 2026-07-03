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
import Svg, { Defs, LinearGradient as SvgLinearGradient, Stop, Circle, Path } from 'react-native-svg';
import { colors } from '@/theme/colors';

const AnimatedSvg = Animated.createAnimatedComponent(Svg);

export function DashboardIllustration(): ReactElement {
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
      <AnimatedSvg width={140} height={140} viewBox="0 0 140 140" style={animatedStyle}>
        <Defs>
          <SvgLinearGradient id="dashGradient" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.primaryMuted} />
            <Stop offset="1" stopColor={colors.primary} stopOpacity={0.15} />
          </SvgLinearGradient>
        </Defs>
        <Circle cx={70} cy={70} r={60} fill="url(#dashGradient)" />
        <Path
          d="M50 46h40a6 6 0 016 6v36a6 6 0 01-6 6H50a6 6 0 01-6-6V52a6 6 0 016-6z"
          fill={colors.background}
          stroke={colors.primary}
          strokeWidth={3}
        />
        <Path
          d="M56 62h28M56 74h28M56 86h18"
          stroke={colors.primary}
          strokeWidth={3}
          strokeLinecap="round"
        />
      </AnimatedSvg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
