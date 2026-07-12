import { useCallback } from 'react';
import type { ReactElement } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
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
import { IconButton } from '@/components/ui/IconButton';
import { FavoriteBadge } from '@/components/ui/Badge';
import { FolderGlyph } from '@/components/illustrations/FolderGlyph';
import { iconSize } from '@/theme/iconSize';
import { radius } from '@/theme/radius';
import { typography, resolveDynamicFontFamily, getLineHeightRatio } from '@/theme/typography';
import { usePressScale } from '@/animations/usePressScale';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useRTL } from '@/hooks/useRTL';
import { rtlTextStyle } from '@/utils/rtl';
import { containsKurdishScript } from '@/utils/scriptDetection';
import { useTheme } from '@/providers/ThemeProvider';
import { ACCENT_TO_FOLDER_COLOR } from '@/theme/accentToFolderColor';
import { lightenHex } from '@/utils/color';
import type { FolderEntity } from '@/types/library';

/**
 * Figma's mock only traces the folder icon's exact two-tone pair for the
 * green swatch (#3FAE5C body / #4FC06E tab); every other folder color
 * derives its tab shade from the body via `lightenHex` instead.
 */
const FIGMA_TAB_OVERRIDES: Record<string, string> = {
  '#3FAE5C': '#4FC06E',
};

interface FolderCardProps {
  folder: FolderEntity;
  fileCount: number;
  onPress: () => void;
  onPressMenu: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Settle time for the press-elevation halo, matched to the shared press-scale spring's feel. */
const PRESS_ELEVATION_TIMING = { duration: 150 };

export function FolderCard({
  folder,
  fileCount,
  onPress,
  onPressMenu,
}: FolderCardProps): ReactElement {
  const { t } = useTranslation();
  const { colors, folderColors, accentColor, fontFamilyForToken, isKurdish } = useTheme();
  const tokens = useResponsiveTokens();
  const isRTL = useRTL();
  const { animatedStyle, onPressIn, onPressOut, onPress: handlePress } = usePressScale({ onPress });

  const elevation = useSharedValue(0);

  /**
   * Layers a second animated cue on top of the shared press-scale (same pattern
   * `IconButton` uses for its opacity dip): a soft shadow/elevation halo that
   * fades in on press, added to `Card`'s own static shadow rather than
   * replacing it, so nothing doubles up at rest.
   */
  const elevationStyle = useAnimatedStyle(() => {
    if (Platform.OS === 'android') {
      return { elevation: interpolate(elevation.value, [0, 1], [0, 4]) };
    }
    if (Platform.OS === 'web') {
      // `boxShadow` (web's shadow style) is a string and can't be interpolated by
      // Reanimated, so the press-elevation halo is iOS/Android only; web keeps
      // Card's static shadow.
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
    elevation.value = withTiming(1, PRESS_ELEVATION_TIMING);
  }, [onPressIn, elevation]);

  const handlePressOut = useCallback(() => {
    onPressOut();
    elevation.value = withTiming(0, PRESS_ELEVATION_TIMING);
  }, [onPressOut, elevation]);

  // 'auto' folders (the default, including pre-existing folders with no
  // colorMode yet) track the live theme accent; 'custom' folders keep the
  // color the user explicitly picked via "Change Folder Color".
  const palette =
    folder.colorMode === 'custom'
      ? folderColors[folder.color]
      : folderColors[ACCENT_TO_FOLDER_COLOR[accentColor]];
  const tabColor = FIGMA_TAB_OVERRIDES[palette.accent] ?? lightenHex(palette.accent, 0.18);
  const iconWrapSize = Math.round(56 * tokens.scale);
  const isNameKurdish = containsKurdishScript(folder.name);
  const nameFontSize = tokens.fontSize('body');
  const nameLineHeight = Math.round(nameFontSize * getLineHeightRatio('body', isNameKurdish));
  const latinNameLineHeight = Math.round(nameFontSize * getLineHeightRatio('body', false));
  const captionLineHeight = Math.round(typography.caption.fontSize * getLineHeightRatio('caption', isKurdish));
  /** Kurdish names render with a taller line-height (Jana's diacritics need
   * more headroom), which grows the fixed 2-line name box; trim the
   * following caption's top margin by the same amount so the name→caption
   * gap still reads as intentional instead of loose. Zero for Latin names. */
  const nameBoxGrowth = nameLineHeight - latinNameLineHeight;
  const captionMarginTop = Math.max(tokens.spacing('xs'), tokens.spacing('sm') - nameBoxGrowth);
  /** Reclaims a sliver of width on the title's trailing edge (physically the
   * left in RTL) so long Kurdish names truncate less; flips for LTR via the
   * logical `marginEnd`, same token system as the rest of the card. */
  const titleTrailingInset = -tokens.spacing('xs');

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={folder.name}
      style={[styles.pressable, animatedStyle, elevationStyle]}
    >
      <Card
        style={{
          padding: tokens.spacing('md'),
          backgroundColor: colors.background,
        }}
      >
        {folder.isFavorite ? (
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
        <View style={[styles.iconWrap, { marginBottom: tokens.spacing('md') }]}>
          <FolderGlyph size={iconWrapSize} bodyColor={palette.accent} tabColor={tabColor} />
        </View>
        <Text
          style={[
            styles.name,
            {
              color: colors.textPrimary,
              fontFamily: resolveDynamicFontFamily(folder.name, 'semiBold'),
              fontSize: nameFontSize,
              lineHeight: nameLineHeight,
              height: nameLineHeight * 2,
              marginEnd: titleTrailingInset,
              ...rtlTextStyle(isRTL),
            },
          ]}
          numberOfLines={2}
        >
          {folder.name}
        </Text>
        <Text
          style={[
            styles.count,
            {
              color: colors.textSecondary,
              fontFamily: fontFamilyForToken('caption'),
              lineHeight: captionLineHeight,
              marginTop: captionMarginTop,
              marginEnd: titleTrailingInset,
              ...rtlTextStyle(isRTL),
            },
          ]}
          numberOfLines={1}
        >
          {t('dashboard.categories.fileCount', { count: fileCount })}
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
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {},
  count: {
    ...typography.caption,
  },
});
