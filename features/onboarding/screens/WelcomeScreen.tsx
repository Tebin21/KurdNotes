import { useEffect } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { WelcomeIllustration } from '@/components/illustrations/WelcomeIllustration';
import { useFadeInUp } from '@/animations/useFadeInUp';
import { useOnboardingStore } from '@/store/onboardingStore';
import { typography } from '@/theme/typography';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useTheme } from '@/providers/ThemeProvider';

const AUTO_ADVANCE_DELAY = 2600;

/** Ratio derived from the existing type token (theme/typography.ts), not invented. */
const DISPLAY_LINE_HEIGHT_RATIO = typography.display.lineHeight / typography.display.fontSize;

export function WelcomeScreen(): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken } = useTheme();
  const router = useRouter();
  const tokens = useResponsiveTokens();
  const advanceTo = useOnboardingStore((state) => state.advanceTo);
  const greetingStyle = useFadeInUp(20, 300);

  useEffect(() => {
    const timer = setTimeout(() => {
      advanceTo('language');
      router.replace('/language');
    }, AUTO_ADVANCE_DELAY);
    return () => clearTimeout(timer);
  }, [advanceTo, router]);

  const greetingFontSize = tokens.fontSize('display');
  const greetingLineHeight = Math.round(greetingFontSize * DISPLAY_LINE_HEIGHT_RATIO);

  return (
    <ScreenContainer centered>
      <WelcomeIllustration />
      <Animated.Text
        style={[
          styles.greeting,
          {
            color: colors.textPrimary,
            fontFamily: fontFamilyForToken('display'),
            fontSize: greetingFontSize,
            lineHeight: greetingLineHeight,
            marginTop: tokens.spacing('xl'),
          },
          greetingStyle,
        ]}
      >
        {t('onboarding.welcome.greeting')}
      </Animated.Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  greeting: {
    textAlign: 'center',
  },
});
