import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { useRTL } from '@/hooks/useRTL';
import { FOLDER_COLOR_TOKENS, type FolderColorToken } from '@/theme/folderColors';
import { iconSize } from '@/theme/iconSize';
import { spacing } from '@/theme/spacing';
import { useTheme } from '@/providers/ThemeProvider';

interface ColorSwatchPickerProps {
  value: FolderColorToken;
  onChange: (color: FolderColorToken) => void;
}

export function ColorSwatchPicker({ value, onChange }: ColorSwatchPickerProps): ReactElement {
  const { t } = useTranslation();
  const { colors, folderColors } = useTheme();
  const isRTL = useRTL();

  return (
    <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
      {FOLDER_COLOR_TOKENS.map((token) => {
        const isSelected = token === value;
        return (
          <PressableScale
            key={token}
            onPress={() => onChange(token)}
            accessibilityLabel={t(`dashboard.colors.${token}`)}
            accessibilityState={{ selected: isSelected }}
            hitSlop={4}
            style={[styles.swatch, { backgroundColor: folderColors[token].accent }]}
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
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
