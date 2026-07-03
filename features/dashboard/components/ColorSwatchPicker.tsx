import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { folderColors, type FolderColorToken } from '@/theme/folderColors';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

interface ColorSwatchPickerProps {
  value: FolderColorToken;
  onChange: (color: FolderColorToken) => void;
}

const SWATCH_ORDER: FolderColorToken[] = [
  'green',
  'blue',
  'purple',
  'orange',
  'red',
  'yellow',
  'gray',
  'pink',
  'teal',
];

export function ColorSwatchPicker({ value, onChange }: ColorSwatchPickerProps): ReactElement {
  const { t } = useTranslation();

  return (
    <View style={styles.row}>
      {SWATCH_ORDER.map((token) => {
        const isSelected = token === value;
        return (
          <Pressable
            key={token}
            onPress={() => {
              void Haptics.selectionAsync();
              onChange(token);
            }}
            accessibilityRole="button"
            accessibilityLabel={t(`dashboard.colors.${token}`)}
            accessibilityState={{ selected: isSelected }}
            style={[styles.swatch, { backgroundColor: folderColors[token].accent }]}
          >
            {isSelected ? <Icon name="check" size={16} color={colors.secondary} /> : null}
          </Pressable>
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
