import { useCallback } from 'react';
import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { Icon, type IconName } from '@/components/ui/Icon';
import { usePressScale } from '@/animations/usePressScale';
import { SearchBar } from '@/features/dashboard/components/SearchBar';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useRTL } from '@/hooks/useRTL';
import { useTheme } from '@/providers/ThemeProvider';
import { accentColors } from '@/theme/accentColors';
import { radius } from '@/theme/radius';
import { shadows } from '@/theme/shadows';

interface DashboardTopBarProps {
  searchQuery: string;
  onSearchChange: (text: string) => void;
  onPressSettings: () => void;
  onPressCreateFolder: () => void;
  onPressCreateFile: () => void;
  onPressFavorites: () => void;
}

interface ToolbarActionProps {
  icon: IconName;
  iconColor: string;
  iconSize: number;
  chipSize: number;
  chipColor: string;
  strokeWidth: number;
  accessibilityLabel: string;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Matches IconButton's press-opacity timing so every press cue in the app settles in lockstep. */
const PRESS_CHIP_TIMING = { duration: 180 };

/** A step lighter than the app-wide 1.75 stroke — this row is the one place refined enough to want the extra delta. */
const TOOLBAR_ICON_STROKE_WIDTH = 1.5;

/**
 * One glyph inside the shared toolbar pill. Bypasses the generic `PressableScale`
 * (per its own docstring) because this needs a second animated channel beyond
 * scale: a soft background chip that fades in behind the icon on press and out
 * on release, mirroring `IconButton`'s scale+opacity dual-animation pattern.
 * The chip is a fixed-size, absolutely-positioned sibling of the icon (not a
 * wrapper around it) so its opacity animation never dims the glyph itself.
 */
function ToolbarAction({
  icon,
  iconColor,
  iconSize,
  chipSize,
  chipColor,
  strokeWidth,
  accessibilityLabel,
  onPress,
}: ToolbarActionProps): ReactElement {
  const chipOpacity = useSharedValue(0);
  const {
    animatedStyle: scaleStyle,
    onPressIn: onScalePressIn,
    onPressOut: onScalePressOut,
    onPress: handlePress,
  } = usePressScale({ onPress });

  const chipAnimatedStyle = useAnimatedStyle(() => ({ opacity: chipOpacity.value }));

  const handlePressIn = useCallback(() => {
    onScalePressIn();
    chipOpacity.value = withTiming(1, PRESS_CHIP_TIMING);
  }, [onScalePressIn, chipOpacity]);

  const handlePressOut = useCallback(() => {
    onScalePressOut();
    chipOpacity.value = withTiming(0, PRESS_CHIP_TIMING);
  }, [onScalePressOut, chipOpacity]);

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={[styles.action, scaleStyle]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.chip,
          { width: chipSize, height: chipSize, backgroundColor: chipColor },
          chipAnimatedStyle,
        ]}
      />
      <Icon name={icon} size={iconSize} color={iconColor} strokeWidth={strokeWidth} />
    </AnimatedPressable>
  );
}

export function DashboardTopBar({
  searchQuery,
  onSearchChange,
  onPressSettings,
  onPressCreateFolder,
  onPressCreateFile,
  onPressFavorites,
}: DashboardTopBarProps): ReactElement {
  const { t } = useTranslation();
  const tokens = useResponsiveTokens();
  const isRTL = useRTL();
  const { mode, colors } = useTheme();
  const isDark = mode === 'dark';

  const controlSize = Math.round(52 * tokens.scale);
  const iconSize = Math.round(25 * tokens.scale);
  const heartIconSize = Math.round(26 * tokens.scale);
  const chipSize = iconSize + tokens.spacing('sm') * 2;
  const pillStyle = isDark ? styles.pillDark : styles.pillLight;
  const tone = isDark ? 'dark' : 'light';

  /** Each toolbar glyph gets its own premium accent instead of a shared neutral gray. */
  const settingsColor = accentColors.indigo[tone].base;
  const folderColor = accentColors.amber[tone].base;
  const fileColor = accentColors.blue[tone].base;
  const heartColor = accentColors.pink[tone].base;

  return (
    <View style={{ gap: Math.round(tokens.spacing('md') * 0.8) }}>
      <View
        style={[
          styles.pill,
          pillStyle,
          {
            direction: isRTL ? 'rtl' : 'ltr',
            height: controlSize,
            borderRadius: controlSize / 2,
            paddingHorizontal: tokens.spacing('md'),
          },
        ]}
      >
        <ToolbarAction
          icon="settings"
          iconColor={settingsColor}
          iconSize={iconSize}
          chipSize={chipSize}
          chipColor={colors.surface}
          strokeWidth={TOOLBAR_ICON_STROKE_WIDTH}
          accessibilityLabel={t('dashboard.topBar.settings')}
          onPress={onPressSettings}
        />
        <ToolbarAction
          icon="folder-plus"
          iconColor={folderColor}
          iconSize={iconSize}
          chipSize={chipSize}
          chipColor={colors.surface}
          strokeWidth={TOOLBAR_ICON_STROKE_WIDTH}
          accessibilityLabel={t('dashboard.topBar.createFolder')}
          onPress={onPressCreateFolder}
        />
        <ToolbarAction
          icon="file-plus"
          iconColor={fileColor}
          iconSize={iconSize}
          chipSize={chipSize}
          chipColor={colors.surface}
          strokeWidth={TOOLBAR_ICON_STROKE_WIDTH}
          accessibilityLabel={t('dashboard.topBar.createFile')}
          onPress={onPressCreateFile}
        />
        <ToolbarAction
          icon="heart"
          iconColor={heartColor}
          iconSize={heartIconSize}
          chipSize={chipSize}
          chipColor={colors.surface}
          strokeWidth={TOOLBAR_ICON_STROKE_WIDTH}
          accessibilityLabel={t('dashboard.topBar.favorites')}
          onPress={onPressFavorites}
        />
      </View>
      <SearchBar value={searchQuery} onChangeText={onSearchChange} height={controlSize} />
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
  },
  action: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    position: 'absolute',
    borderRadius: radius.sm,
  },
  pillLight: {
    backgroundColor: '#FFFFFF',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#F1F1F3',
    ...shadows.soft,
  },
  pillDark: {
    backgroundColor: '#242426',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#2C2C2E',
    ...shadows.soft,
  },
});
