import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

interface ConfirmDeleteDialogProps {
  visible: boolean;
  mode: 'folder' | 'file';
  itemName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDeleteDialog({
  visible,
  mode,
  itemName,
  onConfirm,
  onCancel,
}: ConfirmDeleteDialogProps): ReactElement {
  const { t } = useTranslation();

  return (
    <ConfirmDialog
      visible={visible}
      title={t(
        mode === 'folder'
          ? 'dashboard.deleteDialog.titleFolder'
          : 'dashboard.deleteDialog.titleFile'
      )}
      message={t(
        mode === 'folder'
          ? 'dashboard.deleteDialog.messageFolder'
          : 'dashboard.deleteDialog.messageFile',
        { name: itemName }
      )}
      confirmLabel={t('dashboard.deleteDialog.confirm')}
      cancelLabel={t('dashboard.deleteDialog.cancel')}
      destructive
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
