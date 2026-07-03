import type { ReactElement } from 'react';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { colors } from '@/theme/colors';

export type IconName =
  | 'sparkle'
  | 'target'
  | 'users'
  | 'folder'
  | 'folder-plus'
  | 'file-plus'
  | 'settings'
  | 'search'
  | 'upload-cloud'
  | 'more-horizontal'
  | 'star'
  | 'star-filled'
  | 'chevron-right'
  | 'chevron-down'
  | 'grid'
  | 'list'
  | 'sort'
  | 'close'
  | 'check'
  | 'trash'
  | 'share'
  | 'pencil'
  | 'palette'
  | 'home'
  | 'warning'
  | 'pdf-file';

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
          <Path
            d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Circle cx={17} cy={9} r={2.5} stroke={color} strokeWidth={2} />
          <Path
            d="M15 20c0-2.2 1-4.1 2.5-5.2"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'folder':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 7a2 2 0 012-2h4l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2V7z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'folder-plus':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 7a2 2 0 012-2h4l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2V7z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Path d="M12 11v6M9 14h6" stroke={color} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );
    case 'file-plus':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M7 3h7l4 4v13a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Path d="M14 3v4h4" stroke={color} strokeWidth={2} strokeLinejoin="round" />
          <Path d="M12 12v6M9 15h6" stroke={color} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );
    case 'settings':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx={12} cy={12} r={3} stroke={color} strokeWidth={2} />
          <Path
            d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'search':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx={11} cy={11} r={7} stroke={color} strokeWidth={2} />
          <Path d="M21 21l-4.35-4.35" stroke={color} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );
    case 'upload-cloud':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M7 18a4 4 0 01-.6-7.96A5.5 5.5 0 0117 9.5a4 4 0 011 7.86"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M12 20v-8M9 14.5L12 11.5l3 3"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'more-horizontal':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx={5} cy={12} r={1.7} fill={color} />
          <Circle cx={12} cy={12} r={1.7} fill={color} />
          <Circle cx={19} cy={12} r={1.7} fill={color} />
        </Svg>
      );
    case 'star':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.5z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'star-filled':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.5z"
            fill={color}
          />
        </Svg>
      );
    case 'chevron-right':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M9 5l7 7-7 7"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'chevron-down':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5 9l7 7 7-7"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'grid':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x={4} y={4} width={7} height={7} rx={1.5} stroke={color} strokeWidth={2} />
          <Rect x={13} y={4} width={7} height={7} rx={1.5} stroke={color} strokeWidth={2} />
          <Rect x={4} y={13} width={7} height={7} rx={1.5} stroke={color} strokeWidth={2} />
          <Rect x={13} y={13} width={7} height={7} rx={1.5} stroke={color} strokeWidth={2} />
        </Svg>
      );
    case 'list':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M8 6h12M8 12h12M8 18h12" stroke={color} strokeWidth={2} strokeLinecap="round" />
          <Circle cx={4} cy={6} r={1.3} fill={color} />
          <Circle cx={4} cy={12} r={1.3} fill={color} />
          <Circle cx={4} cy={18} r={1.3} fill={color} />
        </Svg>
      );
    case 'sort':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M7 4v16M4 7l3-3 3 3"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M17 20V4M14 17l3 3 3-3"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'close':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );
    case 'check':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5 13l4 4L19 7"
            stroke={color}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'trash':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2m-9 0l1 12a1 1 0 001 1h8a1 1 0 001-1l1-12"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path d="M10 11v6M14 11v6" stroke={color} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );
    case 'share':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx={6} cy={12} r={2.2} stroke={color} strokeWidth={2} />
          <Circle cx={18} cy={6} r={2.2} stroke={color} strokeWidth={2} />
          <Circle cx={18} cy={18} r={2.2} stroke={color} strokeWidth={2} />
          <Path
            d="M8 10.8l8-4.4M8 13.2l8 4.4"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'pencil':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 20l1-4.5L15.5 5 19 8.5 8.5 19 4 20z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Path d="M13 7l4 4" stroke={color} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );
    case 'palette':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3a9 9 0 100 18c1.1 0 2-.9 2-2 0-.5-.2-.9-.5-1.3-.3-.3-.5-.7-.5-1.2 0-.8.7-1.5 1.5-1.5H16a4 4 0 004-4c0-4.4-3.6-8-8-8z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Circle cx={7.5} cy={10.5} r={1.2} fill={color} />
          <Circle cx={9.5} cy={7} r={1.2} fill={color} />
          <Circle cx={14.5} cy={7} r={1.2} fill={color} />
          <Circle cx={16.5} cy={10.5} r={1.2} fill={color} />
        </Svg>
      );
    case 'home':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 11l8-7 8 7"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M6 10v9a1 1 0 001 1h10a1 1 0 001-1v-9"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'warning':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M12 4l9 16H3L12 4z" stroke={color} strokeWidth={2} strokeLinejoin="round" />
          <Path d="M12 10v4" stroke={color} strokeWidth={2} strokeLinecap="round" />
          <Circle cx={12} cy={17} r={1} fill={color} />
        </Svg>
      );
    case 'pdf-file':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M7 3h7l4 4v13a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Path d="M14 3v4h4" stroke={color} strokeWidth={2} strokeLinejoin="round" />
          <Path
            d="M9 13.5h1.4a1.1 1.1 0 010 2.2H9V13.5zM9 13.5v4M12.3 17.5v-4h1a1.4 1.4 0 011.4 1.4v1.2a1.4 1.4 0 01-1.4 1.4h-1zM16.2 17.5v-4h2.1M16.2 15.5h1.6"
            stroke={color}
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
  }
}
