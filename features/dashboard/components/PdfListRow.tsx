import type { ReactElement } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { FavoriteBadge } from '@/components/ui/Badge';
import { iconSize } from '@/theme/iconSize';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography, resolveDynamicFontFamily } from '@/theme/typography';
import { usePdfCardPresentation } from '@/features/dashboard/hooks/usePdfCardPresentation';
import { useTheme } from '@/providers/ThemeProvider';
import type { FileEntity } from '@/types/library';

interface PdfListRowProps {
  file: FileEntity;
  onPress: () => void;
  onPressMenu: () => void;
}

export function PdfListRow({ file, onPress, onPressMenu }: PdfListRowProps): ReactElement {
  const { t } = useTranslation();
  const { colors, fontFamilyForToken } = useTheme();
  const presentation = usePdfCardPresentation(file);

  return (
    <PressableScale
      onPress={onPress}
      disabled={presentation.isBusy || presentation.isFailed}
      accessibilityLabel={file.name}
      style={styles.row}
    >
      <View style={[styles.thumbnailWrap, { backgroundColor: colors.surface }]}>
        {file.thumbnailUri ? (
          <Image source={{ uri: file.thumbnailUri }} style={styles.thumbnail} resizeMode="cover" />
        ) : (
          <Icon name="pdf-file" size={20} color={colors.danger} />
        )}
      </View>
      <View style={styles.textBlock}>
        <Text
          style={[
            styles.name,
            { color: colors.textPrimary, fontFamily: resolveDynamicFontFamily(file.name, 'regular') },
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
            },
          ]}
          numberOfLines={1}
        >
          {presentation.statusLabel ?? presentation.dateLabel}
        </Text>
      </View>
      {file.isFavorite ? <FavoriteBadge size={iconSize.sm} /> : null}
      <IconButton
        name="more-horizontal"
        variant="ghost"
        size={32}
        iconSize={iconSize.md}
        onPress={onPressMenu}
        accessibilityLabel={t('dashboard.actionMenu.rename')}
      />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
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
  textBlock: {
    flex: 1,
  },
  name: {
    ...typography.body,
  },
  meta: {
    ...typography.caption,
  },
});
