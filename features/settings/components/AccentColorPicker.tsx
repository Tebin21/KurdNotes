import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { useRTL } from '@/hooks/useRTL';
import { ACCENT_COLOR_TOKENS, accentColors, type AccentColorToken } from '@/theme/accentColors';
import { iconSize } from '@/theme/iconSize';
import { spacing } from '@/theme/spacing';
import { useTheme } from '@/providers/ThemeProvider';

interface AccentColorPickerProps {
  value: AccentColorToken;
  onChange: (color: AccentColorToken) => void;
}

export function AccentColorPicker({ value, onChange }: AccentColorPickerProps): ReactElement {
  const { t } = useTranslation();
  const { colors, mode } = useTheme();
  const isRTL = useRTL();

  return (
    <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
      {ACCENT_COLOR_TOKENS.map((token) => {
        const isSelected = token === value;
        return (
          <PressableScale
            key={token}
            onPress={() => onChange(token)}
            accessibilityLabel={t(`settings.accentColor.colors.${token}`)}
            accessibilityState={{ selected: isSelected }}
            hitSlop={2}
            style={[styles.swatch, { backgroundColor: accentColors[token][mode].base }]}
          >
            {isSelected ? <Icon name="check" size={iconSize.sm} color={colors.secondary} /> : null}
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  swatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
