import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { FavoriteBadge } from '@/components/ui/Badge';
import { FolderGlyph } from '@/components/illustrations/FolderGlyph';
import { useRTL } from '@/hooks/useRTL';
import { rtlTextStyle } from '@/utils/rtl';
import { iconSize } from '@/theme/iconSize';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography, resolveDynamicFontFamily, getLineHeightRatio } from '@/theme/typography';
import { useTheme } from '@/providers/ThemeProvider';
import { ACCENT_TO_FOLDER_COLOR } from '@/theme/accentToFolderColor';
import { lightenHex } from '@/utils/color';
import { containsKurdishScript } from '@/utils/scriptDetection';
import type { FolderEntity } from '@/types/library';

/** Mirrors `FolderCard`'s Figma tab-color override for the green swatch. */
const FIGMA_TAB_OVERRIDES: Record<string, string> = {
  '#3FAE5C': '#4FC06E',
};

/** Mirrors `usePdfCardPresentation`'s formatDate (year included, unlike `RecentItemRow`'s). */
function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Latin-digit → Eastern Arabic-Indic digit map, so the Kurdish file count
 * reads as one strongly-RTL unit next to "فایل" instead of bidi-splitting
 * apart from the Latin-digit date that precedes it. */
const EASTERN_ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
function toEasternArabicDigits(text: string): string {
  return text.replace(/[0-9]/g, (digit) => EASTERN_ARABIC_DIGITS[Number(digit)]);
}

interface FolderListRowProps {
  folder: FolderEntity;
  fileCount: number;
  onPress: () => void;
  onPressMenu: () => void;
}

export function FolderListRow({
  folder,
  fileCount,
  onPress,
  onPressMenu,
}: FolderListRowProps): ReactElement {
  const { t } = useTranslation();
  const { colors, folderColors, accentColor, fontFamilyForToken, isKurdish } = useTheme();
  const isRTL = useRTL();

  // 'auto' folders (the default, including pre-existing folders with no
  // colorMode yet) track the live theme accent; 'custom' folders keep the
  // color the user explicitly picked via "Change Folder Color".
  const palette =
    folder.colorMode === 'custom'
      ? folderColors[folder.color]
      : folderColors[ACCENT_TO_FOLDER_COLOR[accentColor]];
  const tabColor = FIGMA_TAB_OVERRIDES[palette.accent] ?? lightenHex(palette.accent, 0.18);
  const fileCountLabel = t('dashboard.categories.fileCount', { count: fileCount });
  /** Kurdish uses Eastern Arabic-Indic digits (see `toEasternArabicDigits`)
   * and a slightly wider separator so the date/count groups read as two
   * distinct clusters instead of merging together. */
  const metaLine = isRTL
    ? `${formatDate(folder.updatedAt)} • ${toEasternArabicDigits(fileCountLabel)}`
    : `${formatDate(folder.updatedAt)} · ${fileCountLabel}`;

  const iconEl = (
    <View style={[styles.thumbnailWrap, { backgroundColor: colors.surface }]}>
      <FolderGlyph size={28} bodyColor={palette.accent} tabColor={tabColor} />
    </View>
  );
  const textEl = (
    <View style={styles.textBlock}>
      <Text
        style={[
          styles.name,
          {
            color: colors.textPrimary,
            fontFamily: resolveDynamicFontFamily(folder.name, 'semiBold'),
            lineHeight: Math.round(
              typography.body.fontSize * getLineHeightRatio('body', containsKurdishScript(folder.name))
            ),
            ...rtlTextStyle(isRTL),
          },
        ]}
        numberOfLines={1}
      >
        {folder.name}
      </Text>
      <Text
        style={[
          styles.meta,
          {
            color: colors.textSecondary,
            fontFamily: fontFamilyForToken('caption'),
            lineHeight: Math.round(typography.caption.fontSize * getLineHeightRatio('caption', isKurdish)),
            textAlign: isRTL ? 'right' : 'left',
            /** This line mixes an LTR date with an RTL count phrase, so it
             * always resolves as an LTR paragraph (date first, count second)
             * regardless of language — otherwise bidi would swap which
             * group renders first. The embedded Kurdish word still renders
             * correctly RTL-shaped; only the block-level order is pinned. */
            writingDirection: 'ltr',
          },
        ]}
        numberOfLines={1}
      >
        {metaLine}
      </Text>
    </View>
  );
  const favoriteEl = folder.isFavorite ? (
    <Animated.View entering={ZoomIn.duration(200)} exiting={ZoomOut.duration(150)}>
      <FavoriteBadge size={iconSize.sm} />
    </Animated.View>
  ) : null;
  const menuEl = (
    <IconButton
      name="more-vertical"
      variant="ghost"
      size={32}
      iconSize={iconSize.md}
      onPress={onPressMenu}
      accessibilityLabel={t('dashboard.actionMenu.rename')}
    />
  );

  return (
    <PressableScale onPress={onPress} accessibilityLabel={folder.name} style={styles.wrapper}>
      {/* English keeps its original order (icon → text → favorite → menu);
          Kurdish uses the RTL-native order from design review (menu →
          favorite → text → icon), putting the overflow menu on the left.
          `rowDirection` pins physical LTR either way so neither order gets
          auto-mirrored by the ambient RTL context. */}
      <Card style={[styles.card, styles.rowDirection]}>
        {isRTL ? (
          <>
            {menuEl}
            {favoriteEl}
            {textEl}
            {iconEl}
          </>
        ) : (
          <>
            {iconEl}
            {textEl}
            {favoriteEl}
            {menuEl}
          </>
        )}
      </Card>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  /** Forces the row's layout direction to stay LTR regardless of app
   * language, so the icon/text/favorite/menu order never mirrors. */
  rowDirection: {
    direction: 'ltr',
  },
  thumbnailWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  textBlock: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    ...typography.body,
  },
  meta: {
    ...typography.caption,
    marginTop: 2,
  },
});
