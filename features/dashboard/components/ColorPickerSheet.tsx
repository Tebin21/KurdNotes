import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { ColorSwatchPicker } from '@/features/dashboard/components/ColorSwatchPicker';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import type { FolderColor } from '@/types/library';

interface ColorPickerSheetProps {
  visible: boolean;
  initialColor: FolderColor;
  onSubmit: (color: FolderColor) => void;
  onClose: () => void;
}

/** Dedicated color-only sheet for the "Change Folder Color" context-menu action. */
export function ColorPickerSheet({
  visible,
  initialColor,
  onSubmit,
  onClose,
}: ColorPickerSheetProps): ReactElement {
  const { t } = useTranslation();
  const [color, setColor] = useState<FolderColor>(initialColor);

  useEffect(() => {
    if (visible) setColor(initialColor);
  }, [visible, initialColor]);

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text style={styles.title}>{t('dashboard.actionMenu.changeColor')}</Text>
      <View style={styles.colorBlock}>
        <ColorSwatchPicker value={color} onChange={setColor} />
      </View>
      <View style={styles.actions}>
        <Button
          label={t('dashboard.nameEntry.cancel')}
          variant="secondary"
          onPress={onClose}
          style={styles.actionButton}
        />
        <Button
          label={t('dashboard.nameEntry.save')}
          onPress={() => onSubmit(color)}
          style={styles.actionButton}
        />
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
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  actionButton: {
    flex: 1,
  },
});
