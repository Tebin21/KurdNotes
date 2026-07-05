import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

interface SignOutDialogProps {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function SignOutDialog({ visible, onConfirm, onCancel }: SignOutDialogProps): ReactElement {
  const { t } = useTranslation();

  return (
    <ConfirmDialog
      visible={visible}
      title={t('settings.signOut.confirmTitle')}
      message={t('settings.signOut.confirmMessage')}
      confirmLabel={t('settings.signOut.confirm')}
      cancelLabel={t('settings.signOut.cancel')}
      destructive
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
