import type { ReactElement } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CenteredModal } from '@/components/ui/CenteredModal';
import { Icon, type IconName } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useRTL } from '@/hooks/useRTL';
import { rtlTextStyle } from '@/utils/rtl';
import { typography } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';

/** Ratio derived from the existing type token (theme/typography.ts), not invented. */
const BODY_LINE_HEIGHT_RATIO = typography.body.lineHeight / typography.body.fontSize;
import type { ConversionStatus } from '@/types/library';

export type ActionMenuAction =
  | 'rename'
  | 'changeColor'
  | 'favorite'
  | 'share'
  | 'delete'
  | 'retry'
  | 'cancel'
  | 'dismiss';

interface ActionMenuSheetProps {
  visible: boolean;
  mode: 'folder' | 'file';
  isFavorite: boolean;
  /** Only meaningful when `mode === 'file'` — drives the busy/failed action set. */
  fileConversionStatus?: ConversionStatus;
  onAction: (action: ActionMenuAction) => void;
  onClose: () => void;
  onHidden?: () => void;
}

const ACTION_ICON: Record<ActionMenuAction, IconName> = {
  rename: 'pencil',
  changeColor: 'palette',
  favorite: 'star',
  share: 'share',
  delete: 'trash',
  retry: 'refresh',
  cancel: 'close',
  dismiss: 'close',
};

const CONVERSION_LABEL_ACTIONS = new Set<ActionMenuAction>(['retry', 'cancel', 'dismiss']);

export function ActionMenuSheet({
  visible,
  mode,
  isFavorite,
  fileConversionStatus,
  onAction,
  onClose,
  onHidden,
}: ActionMenuSheetProps): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken } = useTheme();
  const tokens = useResponsiveTokens();
  const isRTL = useRTL();

  const labelFontSize = tokens.fontSize('body');
  const labelLineHeight = Math.round(labelFontSize * BODY_LINE_HEIGHT_RATIO);

  const isBusy = fileConversionStatus === 'queued' || fileConversionStatus === 'converting';
  const isFailed = fileConversionStatus === 'failed' || fileConversionStatus === 'cancelled';

  const actions: ActionMenuAction[] =
    mode === 'folder'
      ? ['rename', 'changeColor', 'favorite', 'share', 'delete']
      : isBusy
        ? ['rename', 'favorite', 'cancel']
        : isFailed
          ? ['retry', 'rename', 'favorite', 'dismiss']
          : ['rename', 'favorite', 'share', 'delete'];

  return (
    <CenteredModal visible={visible} onClose={onClose} onHidden={onHidden}>
      {actions.map((action) => (
        <PressableScale
          key={action}
          onPress={() => onAction(action)}
          accessibilityLabel={
            action === 'favorite'
              ? t(isFavorite ? 'dashboard.actionMenu.unfavorite' : 'dashboard.actionMenu.favorite')
              : CONVERSION_LABEL_ACTIONS.has(action)
                ? t(`dashboard.conversion.${action}`)
                : t(`dashboard.actionMenu.${action}`)
          }
          style={[
            styles.row,
            {
              direction: isRTL ? 'rtl' : 'ltr',
              gap: tokens.spacing('md'),
              paddingVertical: tokens.spacing('md'),
            },
            (action === 'delete' || action === 'dismiss') && {
              borderTopWidth: 1,
              borderTopColor: colors.border,
              marginTop: tokens.spacing('xs'),
            },
          ]}
        >
          <Icon
            name={action === 'favorite' && isFavorite ? 'star-filled' : ACTION_ICON[action]}
            size={20}
            color={action === 'delete' || action === 'dismiss' ? colors.danger : colors.textPrimary}
          />
          <Text
            style={[
              styles.label,
              {
                color: action === 'delete' || action === 'dismiss' ? colors.danger : colors.textPrimary,
                fontFamily: fontFamilyForToken('body'),
                fontSize: labelFontSize,
                lineHeight: labelLineHeight,
                ...rtlTextStyle(isRTL),
              },
            ]}
          >
            {action === 'favorite'
              ? t(isFavorite ? 'dashboard.actionMenu.unfavorite' : 'dashboard.actionMenu.favorite')
              : CONVERSION_LABEL_ACTIONS.has(action)
                ? t(`dashboard.conversion.${action}`)
                : t(`dashboard.actionMenu.${action}`)}
          </Text>
        </PressableScale>
      ))}
    </CenteredModal>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {},
});
