import type { ReactElement } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Icon } from '@/components/ui/Icon';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { SORT_OPTIONS, type SortOption } from '@/types/library';

interface SortMenuSheetProps {
  visible: boolean;
  value: SortOption;
  onChange: (option: SortOption) => void;
  onClose: () => void;
}

export function SortMenuSheet({
  visible,
  value,
  onChange,
  onClose,
}: SortMenuSheetProps): ReactElement {
  const { t } = useTranslation();

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      {SORT_OPTIONS.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => {
              void Haptics.selectionAsync();
              onChange(option);
              onClose();
            }}
            style={styles.row}
          >
            <Text style={[styles.label, selected && styles.labelSelected]}>
              {t(`dashboard.files.sort.${option}`)}
            </Text>
            {selected ? <Icon name="check" size={18} color={colors.primary} /> : null}
          </Pressable>
        );
      })}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  label: {
    ...typography.body,
    color: colors.textPrimary,
  },
  labelSelected: {
    color: colors.primary,
  },
});
