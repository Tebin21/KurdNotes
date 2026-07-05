import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Stop, Rect } from 'react-native-svg';
import { useTheme } from '@/providers/ThemeProvider';

export function AboutIllustration(): ReactElement {
  const { colors } = useTheme();
  return (
    <View style={styles.container} pointerEvents="none">
      <Svg width={96} height={96} viewBox="0 0 96 96">
        <Defs>
          <SvgLinearGradient id="aboutGradient" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.primary} />
            <Stop offset="1" stopColor="#00C97A" />
          </SvgLinearGradient>
        </Defs>
        <Rect x={8} y={22} width={60} height={44} rx={10} fill={colors.primaryMuted} />
        <Rect x={20} y={12} width={60} height={44} rx={10} fill="url(#aboutGradient)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
});
