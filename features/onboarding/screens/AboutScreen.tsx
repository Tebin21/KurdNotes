import { useCallback } from 'react';
import type { ReactElement } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { AboutIllustration } from '@/components/illustrations/AboutIllustration';
import { ScrollRevealCard } from '@/features/onboarding/components/ScrollRevealCard';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useRTL } from '@/hooks/useRTL';
import { rtlTextStyle } from '@/utils/rtl';
import { typography } from '@/theme/typography';
import { iconSize } from '@/theme/iconSize';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useTheme } from '@/providers/ThemeProvider';

const CARDS = [
  { key: 'what', icon: 'sparkle' as const },
  { key: 'mission', icon: 'target' as const },
  { key: 'who', icon: 'users' as const },
];

/** Ratios derived from the existing type tokens (theme/typography.ts), not invented. */
const HEADING1_LINE_HEIGHT_RATIO = typography.heading1.lineHeight / typography.heading1.fontSize;
const HEADING2_LINE_HEIGHT_RATIO = typography.heading2.lineHeight / typography.heading2.fontSize;
const BODY_LINE_HEIGHT_RATIO = typography.body.lineHeight / typography.body.fontSize;

export function AboutScreen(): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken } = useTheme();
  const router = useRouter();
  const tokens = useResponsiveTokens();
  const isRTL = useRTL();
  const advanceTo = useOnboardingStore((state) => state.advanceTo);

  const handleGetStarted = useCallback(() => {
    advanceTo('auth');
    router.replace('/auth');
  }, [advanceTo, router]);

  const titleFontSize = tokens.fontSize('heading1');
  const titleLineHeight = Math.round(titleFontSize * HEADING1_LINE_HEIGHT_RATIO);
  const cardTitleFontSize = tokens.fontSize('heading2');
  const cardTitleLineHeight = Math.round(cardTitleFontSize * HEADING2_LINE_HEIGHT_RATIO);
  const cardBodyFontSize = tokens.fontSize('body');
  const cardBodyLineHeight = Math.round(cardBodyFontSize * BODY_LINE_HEIGHT_RATIO);

  return (
    <ScreenContainer>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: tokens.spacing('xl'), paddingBottom: tokens.spacing('xxl') },
        ]}
      >
        <AboutIllustration />
        <Text
          style={[
            styles.title,
            {
              color: colors.textPrimary,
              fontFamily: fontFamilyForToken('heading1'),
              fontSize: titleFontSize,
              lineHeight: titleLineHeight,
              marginBottom: tokens.spacing('xl'),
            },
          ]}
        >
          {t('onboarding.about.title')}
        </Text>

        {CARDS.map(({ key, icon }, index) => (
          <ScrollRevealCard key={key} index={index}>
            <Card style={styles.card}>
              <View style={[styles.cardIcon, { marginBottom: tokens.spacing('sm') }]}>
                <Icon name={icon} size={iconSize.xl} color={colors.primary} />
              </View>
              <Text
                style={[
                  styles.cardTitle,
                  {
                    color: colors.textPrimary,
                    fontFamily: fontFamilyForToken('heading2'),
                    fontSize: cardTitleFontSize,
                    lineHeight: cardTitleLineHeight,
                    marginBottom: tokens.spacing('xs'),
                    ...rtlTextStyle(isRTL),
                  },
                ]}
              >
                {t(`onboarding.about.cards.${key}.title`)}
              </Text>
              <Text
                style={[
                  styles.cardBody,
                  {
                    color: colors.textSecondary,
                    fontFamily: fontFamilyForToken('body'),
                    fontSize: cardBodyFontSize,
                    lineHeight: cardBodyLineHeight,
                    ...rtlTextStyle(isRTL),
                  },
                ]}
              >
                {t(`onboarding.about.cards.${key}.body`)}
              </Text>
            </Card>
          </ScrollRevealCard>
        ))}

        <Button
          label={t('onboarding.about.cta')}
          onPress={handleGetStarted}
          style={[styles.cta, { marginTop: tokens.spacing('lg') }]}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {},
  title: {
    textAlign: 'center',
  },
  card: {
    marginBottom: 0,
  },
  cardIcon: {},
  cardTitle: {},
  cardBody: {},
  cta: {},
});
