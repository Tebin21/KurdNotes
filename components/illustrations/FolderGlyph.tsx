import type { ReactElement } from 'react';
import Svg, { G, Path } from 'react-native-svg';

interface FolderGlyphProps {
  size: number;
  bodyColor: string;
  tabColor: string;
}

const VIEWBOX_WIDTH = 175;
const TAB_HEIGHT = 36;
const BODY_HEIGHT = 131;
const VIEWBOX_HEIGHT = TAB_HEIGHT + BODY_HEIGHT;
const TAB_X_OFFSET = (VIEWBOX_WIDTH - 170) / 2;

/** Two-tone folder glyph traced from the Figma "file_manager_ui" folder card icon (nodes 22:51 / 22:52). */
export function FolderGlyph({ size, bodyColor, tabColor }: FolderGlyphProps): ReactElement {
  const height = Math.round((size * VIEWBOX_HEIGHT) / VIEWBOX_WIDTH);
  return (
    <Svg width={size} height={height} viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}>
      <G transform={`translate(${TAB_X_OFFSET}, 0)`}>
        <Path
          d="M0 20.0788V10.0394C0 7.37679 1.11941 4.82322 3.11198 2.94046C5.10455 1.05771 7.80707 0 10.625 0H53.1249L69.0624 20.0788H159.375C162.193 20.0788 164.895 21.1365 166.888 23.0193C168.88 24.902 170 27.4556 170 30.1182V35.1379"
          fill={tabColor}
        />
      </G>
      <G transform={`translate(0, ${TAB_HEIGHT})`}>
        <Path
          d="M153.788 0H21.2121C9.49699 0 0 8.97357 0 20.043V110.237C0 121.306 9.49699 130.28 21.2121 130.28H153.788C165.503 130.28 175 121.306 175 110.237V20.043C175 8.97357 165.503 0 153.788 0Z"
          fill={bodyColor}
        />
      </G>
    </Svg>
  );
}
