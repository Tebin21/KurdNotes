import type { ReactElement } from 'react';
import Svg, { Defs, LinearGradient, Stop, Rect, Ellipse, G, Path } from 'react-native-svg';
import { useTheme } from '@/providers/ThemeProvider';

interface EmptyFileThumbnailProps {
  /** Must match the pixel size of the real thumbnail this replaces. */
  size: number;
  /** Must match the corner radius of the real thumbnail this replaces. */
  cornerRadius: number;
}

/**
 * Premium "blank file" illustration shown in place of a real PDF thumbnail
 * until one is generated. Deliberately a full illustration (tinted tile +
 * a small stack of pages with a folded corner and placeholder text lines)
 * rather than a bare icon, so an empty file still reads as a real,
 * present document — matching the visual weight of a populated thumbnail.
 */
export function EmptyFileThumbnail({ size, cornerRadius }: EmptyFileThumbnailProps): ReactElement {
  const { colors, mode } = useTheme();
  const rx = (cornerRadius / size) * 100;

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="emptyFileBg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={colors.surface} stopOpacity={1} />
          <Stop offset="1" stopColor={colors.surfaceStrong} stopOpacity={1} />
        </LinearGradient>
      </Defs>

      <Rect x={0} y={0} width={100} height={100} rx={rx} fill="url(#emptyFileBg)" />

      {/* Contact shadow grounding the page stack, for a touch of depth. */}
      <Ellipse cx={53} cy={83} rx={24} ry={5} fill="#000000" opacity={0.08} />

      {/* Back sheet peeking out bottom-right — reads as a small stack of pages. */}
      <G opacity={0.65} transform="translate(66, 66) rotate(8)">
        <Rect
          x={-15}
          y={-22}
          width={30}
          height={40}
          rx={5}
          fill={colors.background}
          stroke={colors.border}
          strokeWidth={1}
        />
      </G>

      {/* Front page: the PDF glyph's fold-corner shape, scaled up into a full page illustration. */}
      <G transform="translate(14, 6) scale(3)">
        {/* Light mode only: the page fill and card background are both white, so a soft
            halo (in lieu of a real blur filter, matching the flat-shape shadow technique
            used above) is needed to keep the page from disappearing into the card. */}
        {mode === 'light' && (
          <>
            <Rect x={5.2} y={2.2} width={13.6} height={19.6} rx={2.2} fill="#1A1A1A" opacity={0.05} />
            <Rect x={5.6} y={2.6} width={12.8} height={18.8} rx={1.8} fill="#1A1A1A" opacity={0.06} />
          </>
        )}
        <Path
          d="M7 3h7l4 4v13a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z"
          fill={colors.background}
          stroke={colors.border}
          strokeWidth={0.9}
          strokeLinejoin="round"
        />
        <Path d="M14 3l4 4h-4V3z" fill={colors.surfaceStrong} />

        {/* Blank content lines standing in for absent text. */}
        <Rect x={8.5} y={9} width={6} height={1.3} rx={0.65} fill={colors.border} />
        <Rect x={8.5} y={12.4} width={8} height={1.3} rx={0.65} fill={colors.border} />
        <Rect x={8.5} y={15.8} width={5} height={1.3} rx={0.65} fill={colors.border} />
      </G>
    </Svg>
  );
}
