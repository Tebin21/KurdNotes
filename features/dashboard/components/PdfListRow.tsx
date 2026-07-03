import { useCallback } from 'react';
import type { ReactElement } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { FavoriteBadge } from '@/components/ui/Badge';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { usePdfCardPresentation } from '@/features/dashboard/hooks/usePdfCardPresentation';
import type { FileEntity } from '@/types/library';

interface PdfListRowProps {
  file: FileEntity;
  onPress: () => void;
  onPressMenu: () => void;
}

export function PdfListRow({ file, onPress, onPressMenu }: PdfListRowProps): ReactElement {
  const { t } = useTranslation();
  const presentation = usePdfCardPresentation(file);

  const handlePress = useCallback(() => {
    if (presentation.isBusy || presentation.isFailed) return;
    void Haptics.selectionAsync();
    onPress();
  }, [presentation.isBusy, presentation.isFailed, onPress]);

  return (
    <Pressable onPress={handlePress} style={styles.row}>
      <View style={styles.thumbnailWrap}>
        {file.thumbnailUri ? (
          <Image source={{ uri: file.thumbnailUri }} style={styles.thumbnail} resizeMode="cover" />
        ) : (
          <Icon name="pdf-file" size={20} color={colors.danger} />
        )}
      </View>
      <View style={styles.textBlock}>
        <Text style={styles.name} numberOfLines={1}>
          {file.name}
        </Text>
        <Text style={[styles.meta, presentation.isFailed && styles.metaFailed]} numberOfLines={1}>
          {presentation.statusLabel ?? presentation.dateLabel}
        </Text>
      </View>
      {file.isFavorite ? <FavoriteBadge size={16} /> : null}
      <IconButton
        name="more-horizontal"
        variant="ghost"
        size={32}
        iconSize={18}
        onPress={onPressMenu}
        accessibilityLabel={t('dashboard.actionMenu.rename')}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  thumbnailWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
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
    color: colors.textPrimary,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  metaFailed: {
    color: colors.danger,
  },
});
