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
import { quickFadeTiming } from '@/animations/springConfig';
import { typography } from '@/theme/typography';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import type { LanguageCode } from '@/types/language';

export function LanguageSelectionScreen(): ReactElement {
  const { t } = useTranslation();
  const router = useRouter();
  const setLanguage = useSettingsStore((state) => state.setLanguage);
  const advanceTo = useOnboardingStore((state) => state.advanceTo);
  const [selected, setSelected] = useState<LanguageCode | null>(null);

  const continueStyle = useAnimatedStyle(() => ({
    opacity: withTiming(selected ? 1 : 0, quickFadeTiming),
  }));

  const handleContinue = useCallback(() => {
    if (!selected) return;
    setLanguage(selected);
    advanceTo('about');
    const reloadTriggered = applyLanguage(selected);
    if (!reloadTriggered) {
      router.replace('/about');
    }
  }, [selected, setLanguage, advanceTo, router]);

  return (
    <ScreenContainer centered>
      <Text style={styles.question}>{t('onboarding.language.question')}</Text>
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
        style={[styles.continueWrapper, continueStyle]}
        pointerEvents={selected ? 'auto' : 'none'}
      >
        <Button label={t('common.continue')} onPress={handleContinue} />
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  question: {
    ...typography.heading1,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  options: {
    width: '100%',
  },
  continueWrapper: {
    width: '100%',
    marginTop: spacing.lg,
  },
});
