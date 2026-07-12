import type { ReactElement } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CenteredModal } from '@/components/ui/CenteredModal';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { useRTL } from '@/hooks/useRTL';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { rtlTextStyle } from '@/utils/rtl';
import { iconSize } from '@/theme/iconSize';
import { typography, resolveDynamicFontFamily } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';
import { useSettingsStore } from '@/store/settingsStore';
import { applyLanguage } from '@/services/rtl';
import { markSwitchStart, reportSwitchDuration } from '@/services/perf/languageSwitchPerf';
import type { LanguageCode } from '@/types/language';

/** Ratios derived from the existing type tokens (theme/typography.ts), not invented. */
const HEADING2_LINE_HEIGHT_RATIO = typography.heading2.lineHeight / typography.heading2.fontSize;
const BODY_LINE_HEIGHT_RATIO = typography.body.lineHeight / typography.body.fontSize;

interface LanguageSheetProps {
  visible: boolean;
  onClose: () => void;
}

const LANGUAGES: { code: LanguageCode; labelKey: string }[] = [
  { code: 'ku', labelKey: 'onboarding.language.kurdish' },
  { code: 'en', labelKey: 'onboarding.language.english' },
];

/**
 * ku<->en always flips RTL direction, and RN's I18nManager architecturally
 * requires a native reload to fully mirror every view — see services/rtl.ts.
 * The reload happens automatically here (masked by BootGate's splash
 * hold); this sheet applies the preference immediately rather than
 * promising a flicker-free instant switch, which the platform can't do.
 */
export function LanguageSheet({ visible, onClose }: LanguageSheetProps): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken } = useTheme();
  const isRTL = useRTL();
  const tokens = useResponsiveTokens();
  const language = useSettingsStore((state) => state.language);
  const setLanguage = useSettingsStore((state) => state.setLanguage);

  const titleFontSize = tokens.fontSize('heading2');
  const titleLineHeight = Math.round(titleFontSize * HEADING2_LINE_HEIGHT_RATIO);
  const labelFontSize = tokens.fontSize('body');
  const labelLineHeight = Math.round(labelFontSize * BODY_LINE_HEIGHT_RATIO);

  const handleSelect = (code: LanguageCode) => {
    const switchStart = markSwitchStart();
    setLanguage(code);
    const reloadTriggered = applyLanguage(code);
    if (!reloadTriggered) {
      reportSwitchDuration(switchStart);
      onClose();
    }
  };

  return (
    <CenteredModal visible={visible} onClose={onClose}>
      <Text
        style={[
          styles.title,
          {
            color: colors.textPrimary,
            fontFamily: fontFamilyForToken('heading2'),
            fontSize: titleFontSize,
            lineHeight: titleLineHeight,
            marginBottom: tokens.spacing('md'),
            ...rtlTextStyle(isRTL),
            alignSelf: isRTL ? 'flex-end' : 'flex-start',
          },
        ]}
      >
        {t('settings.language.label')}
      </Text>
      {LANGUAGES.map(({ code, labelKey }) => {
        const isSelected = code === language;
        const label = t(labelKey);
        return (
          <PressableScale
            key={code}
            onPress={() => handleSelect(code)}
            accessibilityLabel={label}
            accessibilityState={{ selected: isSelected }}
            style={[
              styles.row,
              { direction: isRTL ? 'rtl' : 'ltr', paddingVertical: tokens.spacing('md') },
            ]}
          >
            <Text
              style={[
                styles.label,
                {
                  color: isSelected ? colors.primary : colors.textPrimary,
                  // Each language's own name is always shown in its own script
                  // (e.g. "کوردی" even while the app UI language is English),
                  // so this follows the label's script, not the app language.
                  fontFamily: resolveDynamicFontFamily(label, 'regular'),
                  fontSize: labelFontSize,
                  lineHeight: labelLineHeight,
                  ...rtlTextStyle(isRTL),
                },
              ]}
            >
              {label}
            </Text>
            {isSelected ? <Icon name="check" size={iconSize.md} color={colors.primary} /> : null}
          </PressableScale>
        );
      })}
    </CenteredModal>
  );
}

const styles = StyleSheet.create({
  title: {},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    flex: 1,
  },
});
