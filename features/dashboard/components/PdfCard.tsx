import type { ReactElement } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { FavoriteBadge } from '@/components/ui/Badge';
import { iconSize } from '@/theme/iconSize';
import { radius } from '@/theme/radius';
import { typography, resolveDynamicFontFamily } from '@/theme/typography';
import { usePressScale } from '@/animations/usePressScale';
import { usePdfCardPresentation } from '@/features/dashboard/hooks/usePdfCardPresentation';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useTheme } from '@/providers/ThemeProvider';
import type { FileEntity } from '@/types/library';

interface PdfCardProps {
  file: FileEntity;
  onPress: () => void;
  onPressMenu: () => void;
  onRetry: () => void;
  onCancel: () => void;
  onDismiss: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Ratios derived from the existing type tokens (theme/typography.ts), not invented. */
const BODY_LINE_HEIGHT_RATIO = typography.body.lineHeight / typography.body.fontSize;
const CAPTION_LINE_HEIGHT_RATIO = typography.caption.lineHeight / typography.caption.fontSize;

export function PdfCard({ file, onPress, onPressMenu, onRetry }: PdfCardProps): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForWeight } = useTheme();
  const tokens = useResponsiveTokens();
  const presentation = usePdfCardPresentation(file);
  const { animatedStyle, onPressIn, onPressOut, onPress: handlePress } = usePressScale({
    disabled: presentation.isBusy,
    onPress: presentation.isFailed ? onRetry : onPress,
  });

  const slotSize = Math.round(72 * tokens.scale);
  const placeholderIconSize = Math.round(60 * tokens.scale);

  const nameFontSize = tokens.fontSize('body');
  const nameLineHeight = Math.round(nameFontSize * BODY_LINE_HEIGHT_RATIO);
  const captionFontSize = tokens.fontSize('caption');
  const captionLineHeight = Math.round(captionFontSize * CAPTION_LINE_HEIGHT_RATIO);

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      accessibilityRole="button"
      accessibilityLabel={file.name}
      accessibilityState={{ disabled: presentation.isBusy }}
      style={animatedStyle}
    >
      <Card
        style={[
          styles.card,
          { padding: tokens.spacing('md') },
          presentation.isFailed && { backgroundColor: colors.dangerMuted },
        ]}
      >
        {file.isFavorite ? (
          <View style={[styles.favoriteBadge, { top: tokens.spacing('sm'), start: tokens.spacing('sm') }]}>
            <FavoriteBadge size={iconSize.md} />
          </View>
        ) : null}
        <IconButton
          name="more-horizontal"
          variant="ghost"
          size={28}
          iconSize={iconSize.md}
          iconColor={colors.textSecondary}
          onPress={onPressMenu}
          accessibilityLabel={t('dashboard.actionMenu.rename')}
          style={[styles.menuButton, { top: tokens.spacing('xs'), end: tokens.spacing('xs') }]}
        />

        <View
          style={[
            styles.visualSlot,
            { width: slotSize, height: slotSize, marginBottom: tokens.spacing('md') },
          ]}
        >
          {file.thumbnailUri ? (
            <Image
              source={{ uri: file.thumbnailUri }}
              style={[styles.thumbnail, { borderColor: colors.border }]}
              resizeMode="cover"
            />
          ) : presentation.isBusy ? (
            <ActivityIndicator color={colors.textSecondary} />
          ) : (
            <Icon name="pdf-file" size={placeholderIconSize} color={colors.danger} />
          )}
        </View>

        <Text
          style={[
            styles.name,
            {
              color: colors.textPrimary,
              fontFamily: resolveDynamicFontFamily(file.name, 'semiBold'),
              fontSize: nameFontSize,
              lineHeight: nameLineHeight,
              height: nameLineHeight * 2,
            },
          ]}
          numberOfLines={2}
        >
          {file.name}
        </Text>

        <Text
          style={[
            styles.caption,
            {
              color: presentation.isFailed ? colors.danger : colors.textSecondary,
              fontFamily: fontFamilyForWeight('medium'),
              fontSize: captionFontSize,
              lineHeight: captionLineHeight,
              height: captionLineHeight * 2,
              marginTop: tokens.spacing('xs'),
            },
          ]}
          numberOfLines={2}
        >
          {presentation.statusLabel ?? presentation.dateLabel}
        </Text>
      </Card>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
  },
  favoriteBadge: {
    position: 'absolute',
    zIndex: 1,
  },
  menuButton: {
    position: 'absolute',
    zIndex: 1,
  },
  visualSlot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
    borderRadius: radius.md,
    borderWidth: 1,
  },
  name: {
    textAlign: 'center',
  },
  caption: {
    textAlign: 'center',
  },
});
