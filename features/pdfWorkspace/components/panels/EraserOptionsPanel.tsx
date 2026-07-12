import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { PressableScale } from '@/components/ui/PressableScale';
import { PanelHeader } from '@/features/pdfWorkspace/components/panels/PanelHeader';
import { useRTL } from '@/hooks/useRTL';
import { useTheme } from '@/providers/ThemeProvider';
import { useAnnotationStore } from '@/store/annotationStore';
import { spacing } from '@/theme/spacing';
import type { EraserMode } from '@/types/annotation';

const ERASER_MODES: EraserMode[] = ['object', 'stroke', 'pixel', 'partial'];
const SIZE_PRESETS = [12, 20, 32, 48];

interface EraserOptionsPanelProps {
  onClose: () => void;
}

export function EraserOptionsPanel({ onClose }: EraserOptionsPanelProps): ReactElement {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const isRTL = useRTL();

  const eraser = useAnnotationStore((state) => state.toolPreferences.eraser);
  const setEraserMode = useAnnotationStore((state) => state.setEraserMode);
  const setEraserSize = useAnnotationStore((state) => state.setEraserSize);

  return (
    <View style={styles.container}>
      <PanelHeader title={t('pdfWorkspace.tools.eraser')} onClose={onClose} />

      <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        {ERASER_MODES.map((mode) => {
          const isActive = mode === eraser.mode;
          return (
            <PressableScale
              key={mode}
              onPress={() => setEraserMode(mode)}
              accessibilityLabel={t(`pdfWorkspace.eraserModes.${mode}`)}
              accessibilityState={{ selected: isActive }}
              style={[
                styles.modeChip,
                { backgroundColor: isActive ? colors.primaryMuted : colors.surface },
              ]}
            >
              <Text style={{ color: isActive ? colors.primary : colors.textSecondary, fontSize: 13 }}>
                {t(`pdfWorkspace.eraserModes.${mode}`)}
              </Text>
            </PressableScale>
          );
        })}
      </View>

      <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        {SIZE_PRESETS.map((size) => {
          const isSelected = size === eraser.size;
          const dotSize = 12 + size / 4;
          return (
            <PressableScale
              key={size}
              onPress={() => setEraserSize(size)}
              accessibilityLabel={t('pdfWorkspace.thickness', { value: size })}
              accessibilityState={{ selected: isSelected }}
              style={[
                styles.sizeSlot,
                { backgroundColor: isSelected ? colors.primaryMuted : colors.surface },
              ]}
            >
              <View
                style={{
                  width: dotSize,
                  height: dotSize,
                  borderRadius: dotSize / 2,
                  borderWidth: 2,
                  borderColor: isSelected ? colors.primary : colors.textSecondary,
                }}
              />
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 260,
    padding: spacing.md,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  modeChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 999,
  },
  sizeSlot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
