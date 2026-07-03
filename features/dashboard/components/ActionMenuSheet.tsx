import type { ReactElement } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Icon, type IconName } from '@/components/ui/Icon';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export type ActionMenuAction = 'rename' | 'changeColor' | 'favorite' | 'share' | 'delete';

interface ActionMenuSheetProps {
  visible: boolean;
  mode: 'folder' | 'file';
  isFavorite: boolean;
  onAction: (action: ActionMenuAction) => void;
  onClose: () => void;
}

const ACTION_ICON: Record<ActionMenuAction, IconName> = {
  rename: 'pencil',
  changeColor: 'palette',
  favorite: 'star',
  share: 'share',
  delete: 'trash',
};

export function ActionMenuSheet({
  visible,
  mode,
  isFavorite,
  onAction,
  onClose,
}: ActionMenuSheetProps): ReactElement {
  const { t } = useTranslation();

  const actions: ActionMenuAction[] =
    mode === 'folder'
      ? ['rename', 'changeColor', 'favorite', 'share', 'delete']
      : ['rename', 'favorite', 'share', 'delete'];

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      {actions.map((action) => (
        <Pressable
          key={action}
          onPress={() => {
            void Haptics.selectionAsync();
            onAction(action);
          }}
          style={[styles.row, action === 'delete' && styles.deleteRow]}
        >
          <Icon
            name={action === 'favorite' && isFavorite ? 'star-filled' : ACTION_ICON[action]}
            size={20}
            color={action === 'delete' ? colors.danger : colors.textPrimary}
          />
          <Text style={[styles.label, action === 'delete' && styles.deleteLabel]}>
            {action === 'favorite'
              ? t(isFavorite ? 'dashboard.actionMenu.unfavorite' : 'dashboard.actionMenu.favorite')
              : t(`dashboard.actionMenu.${action}`)}
          </Text>
        </Pressable>
      ))}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  deleteRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.xs,
  },
  label: {
    ...typography.body,
    color: colors.textPrimary,
  },
  deleteLabel: {
    color: colors.danger,
  },
});
