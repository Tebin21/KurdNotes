import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { ColorSwatchPicker } from '@/features/dashboard/components/ColorSwatchPicker';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import type { FolderColor } from '@/types/library';

interface NameEntrySheetProps {
  visible: boolean;
  title: string;
  submitLabel: string;
  initialValue?: string;
  showColorPicker?: boolean;
  initialColor?: FolderColor;
  onSubmit: (name: string, color?: FolderColor) => void;
  onClose: () => void;
}

/** Single parameterized sheet reused for create/rename of both folders and files. */
export function NameEntrySheet({
  visible,
  title,
  submitLabel,
  initialValue = '',
  showColorPicker = false,
  initialColor = 'green',
  onSubmit,
  onClose,
}: NameEntrySheetProps): ReactElement {
  const { t } = useTranslation();
  const [name, setName] = useState(initialValue);
  const [color, setColor] = useState<FolderColor>(initialColor);

  useEffect(() => {
    if (visible) {
      setName(initialValue);
      setColor(initialColor);
    }
  }, [visible, initialValue, initialColor]);

  const handleSubmit = (): void => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onSubmit(trimmed, showColorPicker ? color : undefined);
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text style={styles.title}>{title}</Text>
      <TextField
        label={t('dashboard.nameEntry.nameLabel')}
        value={name}
        onChangeText={setName}
        autoFocus
      />
      {showColorPicker ? (
        <View style={styles.colorBlock}>
          <Text style={styles.colorLabel}>{t('dashboard.nameEntry.colorLabel')}</Text>
          <ColorSwatchPicker value={color} onChange={setColor} />
        </View>
      ) : null}
      <View style={styles.actions}>
        <Button
          label={t('dashboard.nameEntry.cancel')}
          variant="secondary"
          onPress={onClose}
          style={styles.actionButton}
        />
        <Button label={submitLabel} onPress={handleSubmit} style={styles.actionButton} />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.heading2,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  colorBlock: {
    marginTop: spacing.xs,
  },
  colorLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  actionButton: {
    flex: 1,
  },
});
