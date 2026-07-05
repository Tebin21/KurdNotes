import { useEffect } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Stop, Rect, Path } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useTheme } from '@/providers/ThemeProvider';

const AnimatedView = Animated.createAnimatedComponent(View);

export function WelcomeIllustration(): ReactElement {
  const { colors } = useTheme();
  const tokens = useResponsiveTokens();
  const drift = useSharedValue(0);

  useEffect(() => {
    drift.value = withRepeat(
      withTiming(1, { duration: 6000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, [drift]);

  const blobStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: drift.value * -16 }, { translateX: drift.value * 12 }],
  }));

  const logoSize = Math.round(120 * tokens.scale);
  const blobSize = Math.round(260 * tokens.scale);

  return (
    <View style={[styles.container, { height: Math.round(220 * tokens.scale) }]} pointerEvents="none">
      <AnimatedView
        style={[
          styles.blob,
          { width: blobSize, height: blobSize, borderRadius: blobSize / 2 },
          blobStyle,
        ]}
      >
        <LinearGradient
          colors={[colors.primaryMuted, 'transparent']}
          style={StyleSheet.absoluteFill}
        />
      </AnimatedView>
      <Svg width={logoSize} height={logoSize} viewBox="0 0 120 120">
        <Defs>
          <SvgLinearGradient id="logoGradient" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.primary} />
            <Stop offset="1" stopColor="#00C97A" />
          </SvgLinearGradient>
        </Defs>
        <Rect x={10} y={10} width={100} height={100} rx={28} fill="url(#logoGradient)" />
        <Path
          d="M40 38v44M40 60l24-22M40 60l24 22"
          stroke="#FFFFFF"
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  blob: {
    position: 'absolute',
  },
});
