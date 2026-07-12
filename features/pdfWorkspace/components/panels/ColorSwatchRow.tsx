import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { useRTL } from '@/hooks/useRTL';
import { useTheme } from '@/providers/ThemeProvider';
import { iconSize } from '@/theme/iconSize';
import { spacing } from '@/theme/spacing';

interface ColorSwatchRowProps {
  colors: string[];
  selectedColor: string;
  onSelect: (color: string) => void;
  getAccessibilityLabel: (color: string) => string;
}

/** Quick-access swatch row shared by the pen/highlighter panels now, and the
 *  shape panel later — the full color picker (recents/favorites/hex/rgb,
 *  favorites build step) is a separate, richer panel these link out to for
 *  anything beyond the common-case colors shown here. */
export function ColorSwatchRow({
  colors,
  selectedColor,
  onSelect,
  getAccessibilityLabel,
}: ColorSwatchRowProps): ReactElement {
  const isRTL = useRTL();

  return (
    <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
      {colors.map((color) => {
        const isSelected = color === selectedColor;
        return (
          <PressableScale
            key={color}
            onPress={() => onSelect(color)}
            accessibilityLabel={getAccessibilityLabel(color)}
            accessibilityState={{ selected: isSelected }}
            style={[styles.swatch, { backgroundColor: color }]}
          >
            {isSelected ? <SwatchCheck /> : null}
          </PressableScale>
        );
      })}
    </View>
  );
}

function SwatchCheck(): ReactElement {
  const { colors } = useTheme();
  return <Icon name="check" size={iconSize.sm} color={colors.secondary} />;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
