import type { ReactElement } from 'react';
import Svg, { Path } from 'react-native-svg';

interface AppleLogoProps {
  size?: number;
  color: string;
}

/**
 * Apple logo silhouette. Single-color brand asset — honors a `color` prop
 * (unlike `GoogleLogo`) since Apple's own button guidelines permit either a
 * black-on-white or white-on-black treatment.
 */
export function AppleLogo({ size = 20, color }: AppleLogoProps): ReactElement {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        fill={color}
        d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.966-.94-3.68-.94-1.686 0-2.275.97-3.72 1-1.418.02-2.55-1.44-3.514-2.78-1.87-2.6-3.32-7.34-1.39-10.61.955-1.63 2.674-2.66 4.512-2.69 1.398-.03 2.69.95 3.55.95.84 0 2.44-1.18 4.11-1 .696.03 2.66.28 3.92 2.11-.1.06-2.34 1.37-2.31 4.08.02 3.24 2.83 4.32 2.86 4.33z"
      />
    </Svg>
  );
}
