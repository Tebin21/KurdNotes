import type { ReactElement } from 'react';
import Svg, { Path, Circle } from 'react-native-svg';
import { colors } from '@/theme/colors';

export type IconName = 'sparkle' | 'target' | 'users';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
}

export function Icon({ name, size = 24, color = colors.primary }: IconProps): ReactElement {
  switch (name) {
    case 'sparkle':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2z" fill={color} />
        </Svg>
      );
    case 'target':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2} />
          <Circle cx={12} cy={12} r={5} stroke={color} strokeWidth={2} />
          <Circle cx={12} cy={12} r={1.5} fill={color} />
        </Svg>
      );
    case 'users':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx={9} cy={8} r={3} stroke={color} strokeWidth={2} />
          <Path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke={color} strokeWidth={2} strokeLinecap="round" />
          <Circle cx={17} cy={9} r={2.5} stroke={color} strokeWidth={2} />
          <Path d="M15 20c0-2.2 1-4.1 2.5-5.2" stroke={color} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );
  }
}
