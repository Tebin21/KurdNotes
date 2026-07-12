import { useCallback } from 'react';
import type { ReactElement } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { FavoriteBadge } from '@/components/ui/Badge';
import { EmptyFileThumbnail } from '@/components/ui/EmptyFileThumbnail';
import { iconSize } from '@/theme/iconSize';
import { radius } from '@/theme/radius';
import { shadows } from '@/theme/shadows';
import { typography, resolveDynamicFontFamily, getLineHeightRatio } from '@/theme/typography';
import { usePressScale } from '@/animations/usePressScale';
import { usePdfCardPresentation } from '@/features/dashboard/hooks/usePdfCardPresentation';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useRTL } from '@/hooks/useRTL';
import { rtlTextStyle } from '@/utils/rtl';
import { containsKurdishScript } from '@/utils/scriptDetection';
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

/** Settle time for the press-elevation halo, matched to the shared press-scale spring's feel. */
const PRESS_ELEVATION_TIMING = { duration: 150 };

export function PdfCard({ file, onPress, onPressMenu, onRetry }: PdfCardProps): ReactElement {
  const { t } = useTranslation();
  const { colors, mode, fontFamilyForToken, isKurdish } = useTheme();
  const tokens = useResponsiveTokens();
  const isRTL = useRTL();
  const presentation = usePdfCardPresentation(file);
  const { animatedStyle, onPressIn, onPressOut, onPress: handlePress } = usePressScale({
    disabled: presentation.isBusy,
    onPress: presentation.isFailed ? onRetry : onPress,
  });

  const elevation = useSharedValue(0);

  /** Mirrors `FolderCard`'s press-elevation halo, layered on top of `Card`'s static shadow. */
  const elevationStyle = useAnimatedStyle(() => {
    if (Platform.OS === 'android') {
      return { elevation: interpolate(elevation.value, [0, 1], [0, 4]) };
    }
    if (Platform.OS === 'web') {
      return {};
    }
    return {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: interpolate(elevation.value, [0, 1], [0, 6]) },
      shadowOpacity: interpolate(elevation.value, [0, 1], [0, 0.12]),
      shadowRadius: interpolate(elevation.value, [0, 1], [0, 14]),
    };
  });

  const handlePressIn = useCallback(() => {
    onPressIn();
    if (!presentation.isBusy) {
      elevation.value = withTiming(1, PRESS_ELEVATION_TIMING);
    }
  }, [onPressIn, elevation, presentation.isBusy]);

  const handlePressOut = useCallback(() => {
    onPressOut();
    if (!presentation.isBusy) {
      elevation.value = withTiming(0, PRESS_ELEVATION_TIMING);
    }
  }, [onPressOut, elevation, presentation.isBusy]);

  const slotSize = Math.round(56 * tokens.scale);
  const placeholderIconSize = Math.round(46 * tokens.scale);

  const isNameKurdish = containsKurdishScript(file.name);
  const nameFontSize = tokens.fontSize('body');
  const nameLineHeight = Math.round(nameFontSize * getLineHeightRatio('body', isNameKurdish));
  const latinNameLineHeight = Math.round(nameFontSize * getLineHeightRatio('body', false));
  const captionFontSize = tokens.fontSize('caption');
  const captionLineHeight = Math.round(captionFontSize * getLineHeightRatio('caption', isKurdish));
  /** Kurdish names render with a taller line-height (Jana's diacritics need
   * more headroom), which grows the fixed 2-line name box; trim the
   * following caption's top margin by the same amount so the name→caption
   * gap still reads as intentional instead of loose. Zero for Latin names. */
  const nameBoxGrowth = nameLineHeight - latinNameLineHeight;
  const captionMarginTop = Math.max(tokens.spacing('xs'), tokens.spacing('sm') - nameBoxGrowth);
  /** Reclaims a sliver of width on the title's trailing edge (physically the
   * left in RTL) so long names truncate less; flips for LTR via the logical
   * `marginEnd`, same token system as `FolderCard`. */
  const titleTrailingInset = -tokens.spacing('xs');

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={file.name}
      accessibilityState={{ disabled: presentation.isBusy }}
      style={[styles.pressable, animatedStyle, elevationStyle]}
    >
      <Card
        style={[
          { padding: tokens.spacing('md'), backgroundColor: colors.background },
          presentation.isFailed && { backgroundColor: colors.dangerMuted },
        ]}
      >
        {file.isFavorite ? (
          <Animated.View
            entering={ZoomIn.duration(200)}
            exiting={ZoomOut.duration(150)}
            style={[styles.favoriteBadge, { top: tokens.spacing('sm'), start: tokens.spacing('sm') }]}
          >
            <FavoriteBadge size={iconSize.md} />
          </Animated.View>
        ) : null}
        <IconButton
          name="more-vertical"
          variant="ghost"
          size={28}
          iconSize={iconSize.md}
          onPress={onPressMenu}
          accessibilityLabel={t('dashboard.actionMenu.rename')}
          style={[styles.menuButton, { top: tokens.spacing('xs'), end: tokens.spacing('xs') }]}
        />

        <View style={[styles.visualSlot, { marginBottom: tokens.spacing('md') }]}>
          {file.thumbnailUri ? (
            <Image
              source={{ uri: file.thumbnailUri }}
              style={[
                styles.thumbnail,
                { width: slotSize, height: slotSize, borderColor: colors.border },
              ]}
              resizeMode="cover"
            />
          ) : presentation.isBusy ? (
            <ActivityIndicator color={colors.textSecondary} />
          ) : presentation.isEmpty ? (
            mode === 'light' ? (
              <View
                style={[
                  styles.emptyThumbnail,
                  styles.emptyThumbnailLight,
                  shadows.soft,
                  { width: slotSize, height: slotSize, backgroundColor: colors.background, borderColor: colors.border },
                ]}
              />
            ) : (
              <View style={[styles.emptyThumbnail, shadows.soft, { width: slotSize, height: slotSize }]}>
                <EmptyFileThumbnail size={slotSize} cornerRadius={radius.md} />
              </View>
            )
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
              marginEnd: titleTrailingInset,
              ...rtlTextStyle(isRTL),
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
              fontFamily: fontFamilyForToken('caption'),
              fontSize: captionFontSize,
              lineHeight: captionLineHeight,
              height: captionLineHeight * 2,
              marginTop: captionMarginTop,
              marginEnd: titleTrailingInset,
              ...rtlTextStyle(isRTL),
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
  pressable: {
    borderRadius: radius.xxl,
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
    borderRadius: radius.md,
    borderWidth: 1,
  },
  emptyThumbnail: {
    borderRadius: radius.md,
  },
  /** Light mode's empty state has no illustration to lean on, so an
   * ultra-faint hairline keeps the tile readable as a container against
   * the equally-white card behind it. */
  emptyThumbnailLight: {
    borderWidth: StyleSheet.hairlineWidth,
  },
  name: {},
  caption: {},
});
