import { useCallback } from 'react';
import type { ReactElement } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { FavoriteBadge } from '@/components/ui/Badge';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { pressSpring } from '@/animations/springConfig';
import { usePdfCardPresentation } from '@/features/dashboard/hooks/usePdfCardPresentation';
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

export function PdfCard({
  file,
  onPress,
  onPressMenu,
  onRetry,
  onCancel,
  onDismiss,
}: PdfCardProps): ReactElement {
  const { t } = useTranslation();
  const presentation = usePdfCardPresentation(file);
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.97, pressSpring);
  }, [scale]);
  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, pressSpring);
  }, [scale]);
  const handlePress = useCallback(() => {
    if (presentation.isBusy || presentation.isFailed) return;
    void Haptics.selectionAsync();
    onPress();
  }, [presentation.isBusy, presentation.isFailed, onPress]);

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={animatedStyle}
    >
      <Card style={[styles.card, presentation.isFailed && styles.cardFailed]}>
        {file.isFavorite ? (
          <View style={styles.favoriteBadge}>
            <FavoriteBadge size={18} />
          </View>
        ) : null}
        {!presentation.isBusy ? (
          <IconButton
            name="more-horizontal"
            variant="ghost"
            size={28}
            iconSize={18}
            onPress={onPressMenu}
            accessibilityLabel={t('dashboard.actionMenu.rename')}
            style={styles.menuButton}
          />
        ) : null}

        <View style={styles.thumbnailWrap}>
          {file.thumbnailUri ? (
            <Image
              source={{ uri: file.thumbnailUri }}
              style={styles.thumbnail}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.thumbnailFallback}>
              <Icon name="pdf-file" size={32} color={colors.danger} />
            </View>
          )}
          {presentation.isBusy ? (
            <View style={styles.busyOverlay}>
              <ActivityIndicator color={colors.background} />
            </View>
          ) : null}
        </View>

        <Text style={styles.name} numberOfLines={1}>
          {file.name}
        </Text>

        {presentation.statusLabel ? (
          <Text
            style={[styles.status, presentation.isFailed && styles.statusFailed]}
            numberOfLines={2}
          >
            {presentation.statusLabel}
          </Text>
        ) : (
          <Text style={styles.date}>{presentation.dateLabel}</Text>
        )}

        {presentation.isBusy ? (
          <Pressable onPress={onCancel} style={styles.inlineAction}>
            <Text style={styles.inlineActionLabel}>{t('dashboard.conversion.cancel')}</Text>
          </Pressable>
        ) : null}

        {presentation.isFailed ? (
          <View style={styles.failedActions}>
            <Pressable onPress={onRetry} style={styles.inlineAction}>
              <Text style={styles.inlineActionLabel}>{t('dashboard.conversion.retry')}</Text>
            </Pressable>
            <Pressable onPress={onDismiss} style={styles.inlineAction}>
              <Text style={styles.inlineActionLabelMuted}>{t('dashboard.conversion.dismiss')}</Text>
            </Pressable>
          </View>
        ) : null}
      </Card>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    borderRadius: radius.xl,
  },
  cardFailed: {
    backgroundColor: colors.dangerMuted,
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
  thumbnailWrap: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    marginBottom: spacing.sm,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  thumbnailFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  busyOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    ...typography.body,
    color: colors.textPrimary,
  },
  date: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  status: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statusFailed: {
    color: colors.danger,
  },
  inlineAction: {
    marginTop: spacing.xs,
  },
  inlineActionLabel: {
    ...typography.caption,
    color: colors.primary,
  },
  inlineActionLabelMuted: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  failedActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
});
