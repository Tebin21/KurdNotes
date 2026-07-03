import { useCallback } from 'react';
import type { ReactElement } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { FavoriteBadge } from '@/components/ui/Badge';
import { folderColors } from '@/theme/folderColors';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { pressSpring } from '@/animations/springConfig';
import type { FolderEntity } from '@/types/library';

interface FolderCardProps {
  folder: FolderEntity;
  fileCount: number;
  onPress: () => void;
  onPressMenu: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function FolderCard({
  folder,
  fileCount,
  onPress,
  onPressMenu,
}: FolderCardProps): ReactElement {
  const { t } = useTranslation();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.97, pressSpring);
  }, [scale]);
  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, pressSpring);
  }, [scale]);
  const handlePress = useCallback(() => {
    void Haptics.selectionAsync();
    onPress();
  }, [onPress]);

  const palette = folderColors[folder.color];

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={animatedStyle}
    >
      <Card style={styles.card}>
        {folder.isFavorite ? (
          <View style={styles.favoriteBadge}>
            <FavoriteBadge size={18} />
          </View>
        ) : null}
        <IconButton
          name="more-horizontal"
          variant="ghost"
          size={28}
          iconSize={18}
          onPress={onPressMenu}
          accessibilityLabel={t('dashboard.actionMenu.rename')}
          style={styles.menuButton}
        />
        <View style={[styles.iconWrap, { backgroundColor: palette.tint }]}>
          <Icon name="folder" size={26} color={palette.accent} />
        </View>
        <Text style={styles.name} numberOfLines={1}>
          {folder.name}
        </Text>
        <Text style={styles.count}>
          {t('dashboard.categories.fileCount', { count: fileCount })}
        </Text>
      </Card>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    borderRadius: radius.xl,
  },
  favoriteBadge: {
    position: 'absolute',
    top: spacing.sm,
    start: spacing.sm,
    zIndex: 1,
  },
  menuButton: {
    position: 'absolute',
    top: spacing.xs,
    end: spacing.xs,
    zIndex: 1,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  name: {
    ...typography.body,
    color: colors.textPrimary,
  },
  count: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
