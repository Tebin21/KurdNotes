import type { ReactElement } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { FavoriteBadge } from '@/components/ui/Badge';
import { EmptyFileThumbnail } from '@/components/ui/EmptyFileThumbnail';
import { useRTL } from '@/hooks/useRTL';
import { rtlTextStyle } from '@/utils/rtl';
import { iconSize } from '@/theme/iconSize';
import { radius } from '@/theme/radius';
import { shadows } from '@/theme/shadows';
import { spacing } from '@/theme/spacing';
import { typography, resolveDynamicFontFamily, getLineHeightRatio } from '@/theme/typography';
import { usePdfCardPresentation } from '@/features/dashboard/hooks/usePdfCardPresentation';
import { useTheme } from '@/providers/ThemeProvider';
import { containsKurdishScript } from '@/utils/scriptDetection';
import type { FileEntity } from '@/types/library';

interface PdfListRowProps {
  file: FileEntity;
  onPress: () => void;
  onPressMenu: () => void;
}

export function PdfListRow({ file, onPress, onPressMenu }: PdfListRowProps): ReactElement {
  const { t } = useTranslation();
  const { colors, mode, fontFamilyForToken, isKurdish } = useTheme();
  const isRTL = useRTL();
  const presentation = usePdfCardPresentation(file);

  // Light mode's empty tile is rendered outside `thumbnailWrap`'s clipping
  // (`overflow: hidden`, needed to round off the real Image thumbnail) so its
  // own soft shadow isn't clipped away — see emptyThumbnailLight below.
  const iconEl =
    presentation.isEmpty && !file.thumbnailUri && mode === 'light' ? (
      <View
        style={[
          styles.emptyThumbnailLight,
          shadows.soft,
          { backgroundColor: colors.background, borderColor: colors.border },
        ]}
      />
    ) : (
      <View style={[styles.thumbnailWrap, { backgroundColor: colors.surface }]}>
        {file.thumbnailUri ? (
          <Image source={{ uri: file.thumbnailUri }} style={styles.thumbnail} resizeMode="cover" />
        ) : presentation.isEmpty ? (
          <EmptyFileThumbnail size={40} cornerRadius={radius.sm} />
        ) : (
          <Icon name="pdf-file" size={20} color={colors.danger} />
        )}
      </View>
    );
  const textEl = (
    <View style={styles.textBlock}>
      <Text
        style={[
          styles.name,
          {
            color: colors.textPrimary,
            fontFamily: resolveDynamicFontFamily(file.name, 'semiBold'),
            lineHeight: Math.round(
              typography.body.fontSize * getLineHeightRatio('body', containsKurdishScript(file.name))
            ),
            ...rtlTextStyle(isRTL),
          },
        ]}
        numberOfLines={1}
      >
        {file.name}
      </Text>
      <Text
        style={[
          styles.meta,
          {
            color: presentation.isFailed ? colors.danger : colors.textSecondary,
            fontFamily: fontFamilyForToken('caption'),
            lineHeight: Math.round(typography.caption.fontSize * getLineHeightRatio('caption', isKurdish)),
            ...rtlTextStyle(isRTL),
          },
        ]}
        numberOfLines={1}
      >
        {presentation.statusLabel ?? presentation.dateLabel}
      </Text>
    </View>
  );
  const favoriteEl = file.isFavorite ? (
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
    <PressableScale
      onPress={onPress}
      disabled={presentation.isBusy || presentation.isFailed}
      accessibilityLabel={file.name}
      style={styles.wrapper}
    >
      {/* English keeps its original order (icon → text → favorite → menu);
          Kurdish uses the RTL-native order from design review (favorite →
          text → icon → menu). `rowDirection` pins physical LTR either way so
          neither order gets auto-mirrored by the ambient RTL context. */}
      <Card style={[styles.card, styles.rowDirection]}>
        {isRTL ? (
          <>
            {favoriteEl}
            {textEl}
            {iconEl}
            {menuEl}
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
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  /** Light mode's empty state has no illustration to lean on, so an
   * ultra-faint hairline plus a soft shadow (applied outside thumbnailWrap's
   * clipping, see iconEl above) keep the tile readable as a container
   * against the equally-white row behind it. */
  emptyThumbnailLight: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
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
