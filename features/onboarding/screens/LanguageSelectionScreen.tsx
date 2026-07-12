import { useCallback, useState } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Button } from '@/components/ui/Button';
import { LanguageOptionButton } from '@/features/onboarding/components/LanguageOptionButton';
import { useSettingsStore } from '@/store/settingsStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import { applyLanguage } from '@/services/rtl';
import { markSwitchStart, reportSwitchDuration } from '@/services/perf/languageSwitchPerf';
import { quickFadeTiming } from '@/animations/springConfig';
import { typography } from '@/theme/typography';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useTheme } from '@/providers/ThemeProvider';
import type { LanguageCode } from '@/types/language';

/** Ratio derived from the existing type token (theme/typography.ts), not invented. */
const HEADING1_LINE_HEIGHT_RATIO = typography.heading1.lineHeight / typography.heading1.fontSize;

export function LanguageSelectionScreen(): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken } = useTheme();
  const router = useRouter();
  const tokens = useResponsiveTokens();
  const setLanguage = useSettingsStore((state) => state.setLanguage);
  const advanceTo = useOnboardingStore((state) => state.advanceTo);
  const [selected, setSelected] = useState<LanguageCode | null>(null);

  const questionFontSize = tokens.fontSize('heading1');
  const questionLineHeight = Math.round(questionFontSize * HEADING1_LINE_HEIGHT_RATIO);

  const continueStyle = useAnimatedStyle(() => ({
    opacity: withTiming(selected ? 1 : 0, quickFadeTiming),
  }));

  const handleContinue = useCallback(() => {
    if (!selected) return;
    const switchStart = markSwitchStart();
    setLanguage(selected);
    advanceTo('about');
    const reloadTriggered = applyLanguage(selected);
    if (!reloadTriggered) {
      reportSwitchDuration(switchStart);
      router.replace('/about');
    }
  }, [selected, setLanguage, advanceTo, router]);

  return (
    <ScreenContainer centered>
      <Text
        style={[
          styles.question,
          {
            color: colors.textPrimary,
            fontFamily: fontFamilyForToken('heading1'),
            fontSize: questionFontSize,
            lineHeight: questionLineHeight,
            marginBottom: tokens.spacing('xl'),
          },
        ]}
      >
        {t('onboarding.language.question')}
      </Text>
      <View style={styles.options}>
        <LanguageOptionButton
          label={t('onboarding.language.kurdish')}
          isSelected={selected === 'ku'}
          onPress={() => setSelected('ku')}
        />
        <LanguageOptionButton
          label={t('onboarding.language.english')}
          isSelected={selected === 'en'}
          onPress={() => setSelected('en')}
        />
      </View>
      <Animated.View
        style={[styles.continueWrapper, { marginTop: tokens.spacing('lg') }, continueStyle]}
        pointerEvents={selected ? 'auto' : 'none'}
      >
        <Button label={t('common.continue')} onPress={handleContinue} />
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  question: {
    textAlign: 'center',
  },
  options: {
    width: '100%',
  },
  continueWrapper: {
    width: '100%',
  },
});
