import type { ReactElement } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CenteredModal } from '@/components/ui/CenteredModal';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { iconSize } from '@/theme/iconSize';
import { typography } from '@/theme/typography';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useRTL } from '@/hooks/useRTL';
import { rtlTextStyle } from '@/utils/rtl';
import { useTheme } from '@/providers/ThemeProvider';
import { SORT_OPTIONS, type SortOption } from '@/types/library';

/** Ratio derived from the existing type token (theme/typography.ts), not invented. */
const BODY_LINE_HEIGHT_RATIO = typography.body.lineHeight / typography.body.fontSize;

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
  const { colors, fontFamilyForToken } = useTheme();
  const tokens = useResponsiveTokens();
  const isRTL = useRTL();

  const labelFontSize = tokens.fontSize('body');
  const labelLineHeight = Math.round(labelFontSize * BODY_LINE_HEIGHT_RATIO);

  return (
    <CenteredModal visible={visible} onClose={onClose}>
      {SORT_OPTIONS.map((option) => {
        const selected = option === value;
        const label = t(`dashboard.files.sort.${option}`);
        return (
          <PressableScale
            key={option}
            onPress={() => {
              onChange(option);
              onClose();
            }}
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            style={[
              styles.row,
              { direction: isRTL ? 'rtl' : 'ltr', paddingVertical: tokens.spacing('md') },
            ]}
          >
            <Text
              style={[
                styles.label,
                {
                  color: selected ? colors.primary : colors.textPrimary,
                  fontFamily: fontFamilyForToken('body'),
                  fontSize: labelFontSize,
                  lineHeight: labelLineHeight,
                  ...rtlTextStyle(isRTL),
                },
              ]}
            >
              {label}
            </Text>
            {selected ? <Icon name="check" size={iconSize.md} color={colors.primary} /> : null}
          </PressableScale>
        );
      })}
    </CenteredModal>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {},
});
