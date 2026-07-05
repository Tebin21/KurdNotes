import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Icon, type IconName } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { useRTL } from '@/hooks/useRTL';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { mirrorTransform, rtlTextStyle } from '@/utils/rtl';
import { iconSize } from '@/theme/iconSize';
import { typography, resolveDynamicFontFamily } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';

interface SettingsRowProps {
  icon: IconName;
  label: string;
  value?: string;
  destructive?: boolean;
  onPress?: () => void;
  accessibilityLabel: string;
  /** Embeds an inline control (e.g. ThemeModeControl) in place of the trailing chevron. */
  children?: ReactNode;
}

/** Ratio derived from the existing type token (theme/typography.ts), not invented. */
const BODY_LINE_HEIGHT_RATIO = typography.body.lineHeight / typography.body.fontSize;

const ROW_MIN_HEIGHT = 64;

export function SettingsRow({
  icon,
  label,
  value,
  destructive = false,
  onPress,
  accessibilityLabel,
  children,
}: SettingsRowProps): ReactElement {
  const { colors, fontFamilyForWeight } = useTheme();
  const isRTL = useRTL();
  const tokens = useResponsiveTokens();

  const direction = isRTL ? 'rtl' : 'ltr';
  const minHeight = Math.round(ROW_MIN_HEIGHT * tokens.scale);
  const bodyFontSize = tokens.fontSize('body');
  const bodyLineHeight = Math.round(bodyFontSize * BODY_LINE_HEIGHT_RATIO);

  const content = (
    <View style={[styles.row, { direction, gap: tokens.spacing('md'), minHeight }]}>
      <Icon
        name={icon}
        size={Math.round(iconSize.lg * tokens.scale)}
        color={destructive ? colors.danger : colors.primary}
      />
      <Text
        style={[
          styles.label,
          {
            color: destructive ? colors.danger : colors.textPrimary,
            fontFamily: fontFamilyForWeight('medium'),
            fontSize: bodyFontSize,
            lineHeight: bodyLineHeight,
            ...rtlTextStyle(isRTL),
          },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
      <View style={styles.spacer} />
      {children ?? (
        <View style={[styles.trailing, { direction, gap: tokens.spacing('xs') }]}>
          {value ? (
            <Text
              style={[
                styles.value,
                {
                  color: colors.textSecondary,
                  fontFamily: resolveDynamicFontFamily(value, 'regular'),
                  fontSize: bodyFontSize,
                  lineHeight: bodyLineHeight,
                  ...rtlTextStyle(isRTL),
                },
              ]}
              numberOfLines={1}
            >
              {value}
            </Text>
          ) : null}
          {onPress ? (
            <View style={mirrorTransform(isRTL)}>
              <Icon
                name="chevron-right"
                size={Math.round(iconSize.md * tokens.scale)}
                color={colors.textSecondary}
              />
            </View>
          ) : null}
        </View>
      )}
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      style={[styles.pressable, { direction, minHeight }]}
    >
      {content}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  pressable: {
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    flexShrink: 1,
  },
  spacer: {
    flex: 1,
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '45%',
  },
  value: {},
});
