import type { ReactElement } from 'react';
import Svg, { G, Path } from 'react-native-svg';

interface DropzoneFolderIllustrationProps {
  size: number;
  blobColor: string;
  strokeColor: string;
}

const VIEWBOX_WIDTH = 186;
const VIEWBOX_HEIGHT = 176;

/** Upload/drop-zone illustration traced from the Figma "file_manager_ui" import banner icon (nodes 22:33 / 22:34 / 22:35). */
export function DropzoneFolderIllustration({
  size,
  blobColor,
  strokeColor,
}: DropzoneFolderIllustrationProps): ReactElement {
  const height = Math.round((size * VIEWBOX_HEIGHT) / VIEWBOX_WIDTH);
  return (
    <Svg width={size} height={height} viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}>
      <Path
        d="M132.857 0H53.1428C23.7928 0 0 22.4815 0 50.2139V125.535C0 153.267 23.7928 175.749 53.1428 175.749H132.857C162.207 175.749 186 153.267 186 125.535V50.2139C186 22.4815 162.207 0 132.857 0Z"
        fill={blobColor}
      />
      <G transform="translate(36, 38)">
        <Path
          d="M29.6782 91.5C22.6355 90.9883 15.9924 88.0656 10.8891 83.2337C5.78578 78.4017 2.54066 71.9619 1.71075 65.0195C0.88084 58.0772 2.51789 51.0654 6.34091 45.1876C10.1639 39.3099 15.9345 34.9329 22.662 32.8079C24.3278 24.7708 28.518 17.4522 34.6403 11.8863C40.7627 6.32047 48.5076 2.78895 56.7805 1.79081C65.0533 0.792682 73.4356 2.37841 80.7428 6.32396C88.0501 10.2695 93.9125 16.3753 97.5017 23.7784C101.648 23.449 105.814 23.9987 109.762 25.396C113.71 26.7934 117.363 29.011 120.512 31.9224C123.661 34.8337 126.245 38.3819 128.115 42.364C129.986 46.3461 131.106 50.6843 131.413 55.131C131.721 59.5776 131.208 64.0456 129.905 68.2798C128.602 72.5141 126.534 76.4316 123.82 79.8088C121.105 83.186 117.797 85.9567 114.084 87.9626C110.371 89.9686 106.325 91.1706 102.179 91.5H29.6782Z"
          stroke={strokeColor}
          strokeWidth={3}
          fill="none"
        />
      </G>
      <G transform="translate(71.16, 52.65)">
        <Path
          d="M28.3405 1.51772V72.4823M55.1633 26.8622L28.3405 1.51772L1.51772 26.8622"
          stroke={strokeColor}
          strokeWidth={3.03544}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </G>
    </Svg>
  );
}
