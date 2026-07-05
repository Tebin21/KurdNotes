import { useEffect } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { useCelebrationGlow } from '@/animations/useCelebrationGlow';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useProfileStore } from '@/store/profileStore';
import { typography } from '@/theme/typography';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useTheme } from '@/providers/ThemeProvider';

const AUTO_ADVANCE_DELAY = 2200;

/** Ratio derived from the existing type token (theme/typography.ts), not invented. */
const DISPLAY_LINE_HEIGHT_RATIO = typography.display.lineHeight / typography.display.fontSize;

export function PersonalizedWelcomeScreen(): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken } = useTheme();
  const router = useRouter();
  const tokens = useResponsiveTokens();
  const advanceTo = useOnboardingStore((state) => state.advanceTo);
  const name = useProfileStore((state) => state.profile.name);
  const glowStyle = useCelebrationGlow();

  useEffect(() => {
    const timer = setTimeout(() => {
      advanceTo('done');
      router.replace('/dashboard');
    }, AUTO_ADVANCE_DELAY);
    return () => clearTimeout(timer);
  }, [advanceTo, router]);

  const greetingFontSize = tokens.fontSize('display');
  const greetingLineHeight = Math.round(greetingFontSize * DISPLAY_LINE_HEIGHT_RATIO);
  const glowSize = Math.round(220 * tokens.scale);

  return (
    <ScreenContainer centered>
      <Animated.View
        style={[
          styles.glow,
          { width: glowSize, height: glowSize, borderRadius: glowSize / 2, backgroundColor: colors.successGlow },
          glowStyle,
        ]}
      />
      <Text
        style={[
          styles.greeting,
          {
            color: colors.textPrimary,
            fontFamily: fontFamilyForToken('display'),
            fontSize: greetingFontSize,
            lineHeight: greetingLineHeight,
          },
        ]}
      >
        {t('onboarding.success.greeting', { name })}
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  glow: {
    position: 'absolute',
  },
  greeting: {
    textAlign: 'center',
  },
});
