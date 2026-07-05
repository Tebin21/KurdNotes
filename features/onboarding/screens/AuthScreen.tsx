import { useCallback } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Button } from '@/components/ui/Button';
import { WelcomeIllustration } from '@/components/illustrations/WelcomeIllustration';
import { GoogleLogo } from '@/components/illustrations/GoogleLogo';
import { AppleLogo } from '@/components/illustrations/AppleLogo';
import { useFadeInUp } from '@/animations/useFadeInUp';
import { useOnboardingStore } from '@/store/onboardingStore';
import { typography } from '@/theme/typography';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useTheme } from '@/providers/ThemeProvider';

/** Ratios derived from the existing type tokens (theme/typography.ts), not invented. */
const DISPLAY_LINE_HEIGHT_RATIO = typography.display.lineHeight / typography.display.fontSize;
const BODY_LINE_HEIGHT_RATIO = typography.body.lineHeight / typography.body.fontSize;
const CAPTION_LINE_HEIGHT_RATIO = typography.caption.lineHeight / typography.caption.fontSize;

export function AuthScreen(): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken } = useTheme();
  const router = useRouter();
  const tokens = useResponsiveTokens();
  const advanceTo = useOnboardingStore((state) => state.advanceTo);
  const setAuthChoice = useOnboardingStore((state) => state.setAuthChoice);

  const titleFontSize = tokens.fontSize('display');
  const titleLineHeight = Math.round(titleFontSize * DISPLAY_LINE_HEIGHT_RATIO);
  const subtitleFontSize = tokens.fontSize('body');
  const subtitleLineHeight = Math.round(subtitleFontSize * BODY_LINE_HEIGHT_RATIO);
  const termsFontSize = tokens.fontSize('caption');
  const termsLineHeight = Math.round(termsFontSize * CAPTION_LINE_HEIGHT_RATIO);

  const logoStyle = useFadeInUp(20, 0);
  const titleStyle = useFadeInUp(16, 150);
  const subtitleStyle = useFadeInUp(16, 270);
  const buttonsStyle = useFadeInUp(16, 390);
  const footerStyle = useFadeInUp(12, 510);

  const goToProfile = useCallback(() => {
    advanceTo('profile');
    router.replace('/profile');
  }, [advanceTo, router]);

  const handleChoice = useCallback(
    (choice: 'google' | 'apple') => {
      setAuthChoice(choice);
      goToProfile();
    },
    [setAuthChoice, goToProfile]
  );

  const handleSkip = useCallback(() => {
    setAuthChoice('skipped');
    goToProfile();
  }, [setAuthChoice, goToProfile]);

  return (
    <ScreenContainer style={[styles.container, { paddingVertical: tokens.spacing('xxl') }]}>
      <View style={styles.top}>
        <Animated.View style={[styles.logoBlock, { marginBottom: tokens.spacing('lg') }, logoStyle]}>
          <WelcomeIllustration />
        </Animated.View>
        <Animated.Text
          style={[
            styles.title,
            {
              color: colors.textPrimary,
              fontFamily: fontFamilyForToken('display'),
              fontSize: titleFontSize,
              lineHeight: titleLineHeight,
            },
            titleStyle,
          ]}
        >
          {t('onboarding.auth.heading')}
        </Animated.Text>
        <Animated.Text
          style={[
            styles.subtitle,
            {
              color: colors.textSecondary,
              fontFamily: fontFamilyForToken('body'),
              fontSize: subtitleFontSize,
              lineHeight: subtitleLineHeight,
              marginTop: tokens.spacing('sm'),
            },
            subtitleStyle,
          ]}
        >
          {t('onboarding.auth.subtitle')}
        </Animated.Text>
      </View>

      <Animated.View style={[styles.buttons, buttonsStyle]}>
        <Button
          variant="google"
          icon={<GoogleLogo size={20} />}
          label={t('onboarding.auth.google')}
          onPress={() => handleChoice('google')}
          style={[styles.spaced, { marginBottom: tokens.spacing('md') }]}
        />
        <Button
          variant="apple"
          icon={<AppleLogo size={20} color={colors.secondary} />}
          label={t('onboarding.auth.apple')}
          onPress={() => handleChoice('apple')}
        />
      </Animated.View>

      <Animated.View style={[styles.footer, { marginTop: tokens.spacing('md') }, footerStyle]}>
        <Button label={t('common.skip')} onPress={handleSkip} variant="text" />
        <Text
          style={[
            styles.terms,
            {
              color: colors.textSecondary,
              fontFamily: fontFamilyForToken('caption'),
              fontSize: termsFontSize,
              lineHeight: termsLineHeight,
              marginTop: tokens.spacing('xs'),
              paddingHorizontal: tokens.spacing('lg'),
            },
          ]}
        >
          {t('onboarding.auth.terms')}
        </Text>
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {},
  top: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBlock: {},
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  buttons: {
    width: '100%',
  },
  spaced: {},
  footer: {
    width: '100%',
    alignItems: 'center',
  },
  terms: {
    textAlign: 'center',
  },
});
