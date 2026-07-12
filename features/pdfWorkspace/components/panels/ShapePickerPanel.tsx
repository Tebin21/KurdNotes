import type { ReactElement } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon, type IconName } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { PanelHeader } from '@/features/pdfWorkspace/components/panels/PanelHeader';
import { ColorPickerSection } from '@/features/pdfWorkspace/components/panels/ColorPickerSection';
import { useRTL } from '@/hooks/useRTL';
import { iconSize } from '@/theme/iconSize';
import { useTheme } from '@/providers/ThemeProvider';
import { useAnnotationStore } from '@/store/annotationStore';
import { PEN_COLOR_TOKENS, penColors, type PenColorToken } from '@/theme/annotationColors';
import { spacing } from '@/theme/spacing';
import { SHAPE_TYPES, type ShapeType } from '@/types/annotation';

const STROKE_WIDTH_PRESETS = [1.5, 2.5, 4, 6];
const FILL_OPACITY_PRESETS = [0.15, 0.3, 0.5];
const STROKE_COLOR_VALUES = PEN_COLOR_TOKENS.map((token) => penColors[token]);
const STROKE_COLOR_BY_VALUE = new Map<string, PenColorToken>(
  PEN_COLOR_TOKENS.map((token) => [penColors[token], token])
);

const SHAPE_ICONS: Record<ShapeType, IconName> = {
  rectangle: 'shape-rectangle',
  roundedRectangle: 'shape-rounded-rectangle',
  circle: 'shape-circle',
  ellipse: 'shape-ellipse',
  triangle: 'shape-triangle',
  diamond: 'shape-diamond',
  arrow: 'shape-arrow',
  polygon: 'shape-polygon',
  star: 'shape-star',
  heart: 'shape-heart',
  cloud: 'shape-cloud',
  speechBubble: 'shape-speech-bubble',
};

interface ShapePickerPanelProps {
  onClose: () => void;
}

export function ShapePickerPanel({ onClose }: ShapePickerPanelProps): ReactElement {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const isRTL = useRTL();

  const shape = useAnnotationStore((state) => state.toolPreferences.shape);
  const favoriteShapes = useAnnotationStore((state) => state.toolPreferences.favoriteShapes);
  const favoriteColors = useAnnotationStore((state) => state.toolPreferences.favoriteColors);
  const recentColors = useAnnotationStore((state) => state.toolPreferences.recentColors);
  const setShapeStyle = useAnnotationStore((state) => state.setShapeStyle);
  const toggleFavoriteShape = useAnnotationStore((state) => state.toggleFavoriteShape);
  const toggleFavoriteColor = useAnnotationStore((state) => state.toggleFavoriteColor);
  const pushRecentColor = useAnnotationStore((state) => state.pushRecentColor);

  const isCurrentShapeFavorite = favoriteShapes.includes(shape.shapeType);

  const handleSelectStrokeColor = (color: string) => {
    setShapeStyle({ strokeColor: color });
    pushRecentColor(color);
  };

  return (
    <View style={styles.container}>
      <PanelHeader title={t('pdfWorkspace.tools.shape')} onClose={onClose} />

      <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        {SHAPE_TYPES.map((shapeType) => {
          const isActive = shapeType === shape.shapeType;
          return (
            <PressableScale
              key={shapeType}
              onPress={() => setShapeStyle({ shapeType })}
              accessibilityLabel={t(`pdfWorkspace.shapeTypes.${shapeType}`)}
              accessibilityState={{ selected: isActive }}
              style={[
                styles.shapeSlot,
                { backgroundColor: isActive ? colors.primaryMuted : colors.surface },
              ]}
            >
              <Icon
                name={SHAPE_ICONS[shapeType]}
                size={iconSize.md}
                color={isActive ? colors.primary : colors.textSecondary}
              />
            </PressableScale>
          );
        })}
        <IconButton
          name={isCurrentShapeFavorite ? 'star-filled' : 'star'}
          variant="ghost"
          size={32}
          iconSize={16}
          accessibilityLabel={t('pdfWorkspace.toggleFavoriteShape')}
          onPress={() => toggleFavoriteShape(shape.shapeType)}
        />
      </View>

      <PressableScale
        onPress={() => setShapeStyle({ freehandRecognition: !shape.freehandRecognition })}
        accessibilityLabel={t('pdfWorkspace.freehandRecognition')}
        accessibilityState={{ selected: shape.freehandRecognition }}
        style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr', alignItems: 'center', gap: spacing.sm }]}
      >
        <View
          style={[
            styles.checkbox,
            {
              backgroundColor: shape.freehandRecognition ? colors.primary : 'transparent',
              borderColor: shape.freehandRecognition ? colors.primary : colors.border,
            },
          ]}
        >
          {shape.freehandRecognition ? <Icon name="check" size={12} color={colors.surface} /> : null}
        </View>
        <Text style={{ color: colors.textPrimary, fontSize: 13, flex: 1 }}>
          {t('pdfWorkspace.freehandRecognition')}
        </Text>
      </PressableScale>

      <ColorPickerSection
        presetColors={STROKE_COLOR_VALUES}
        favoriteColors={favoriteColors}
        recentColors={recentColors}
        selectedColor={shape.strokeColor}
        onSelectColor={handleSelectStrokeColor}
        onToggleFavorite={toggleFavoriteColor}
        getPresetLabel={(color) => {
          const token = STROKE_COLOR_BY_VALUE.get(color);
          return token ? t(`pdfWorkspace.colors.${token}`) : color;
        }}
      />

      <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        {STROKE_WIDTH_PRESETS.map((width) => {
          const isSelected = width === shape.strokeWidth;
          const dotSize = width + 4;
          return (
            <PressableScale
              key={width}
              onPress={() => setShapeStyle({ strokeWidth: width })}
              accessibilityLabel={t('pdfWorkspace.thickness', { value: width })}
              accessibilityState={{ selected: isSelected }}
              style={[
                styles.thicknessSlot,
                { backgroundColor: isSelected ? colors.primaryMuted : colors.surface },
              ]}
            >
              <View
                style={{
                  width: dotSize,
                  height: dotSize,
                  borderRadius: dotSize / 2,
                  backgroundColor: isSelected ? colors.primary : colors.textSecondary,
                }}
              />
            </PressableScale>
          );
        })}
      </View>

      <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        <PressableScale
          onPress={() => setShapeStyle({ fillColor: null })}
          accessibilityLabel={t('pdfWorkspace.noFill')}
          accessibilityState={{ selected: shape.fillColor === null }}
          style={[
            styles.fillSwatch,
            {
              borderColor: shape.fillColor === null ? colors.primary : colors.border,
              backgroundColor: colors.surface,
            },
          ]}
        >
          <Icon name="close" size={14} color={colors.textSecondary} />
        </PressableScale>
        {STROKE_COLOR_VALUES.map((color) => {
          const isSelected = shape.fillColor === color;
          return (
            <PressableScale
              key={color}
              onPress={() => setShapeStyle({ fillColor: color })}
              accessibilityLabel={t('pdfWorkspace.fillColor', {
                color: STROKE_COLOR_BY_VALUE.get(color) ? t(`pdfWorkspace.colors.${STROKE_COLOR_BY_VALUE.get(color)}`) : color,
              })}
              accessibilityState={{ selected: isSelected }}
              style={[
                styles.fillSwatch,
                { backgroundColor: color, borderColor: isSelected ? colors.primary : 'transparent' },
              ]}
            >
              {null}
            </PressableScale>
          );
        })}
      </View>

      {shape.fillColor !== null ? (
        <View style={[styles.row, { direction: isRTL ? 'rtl' : 'ltr' }]}>
          {FILL_OPACITY_PRESETS.map((opacityValue) => {
            const isSelected = opacityValue === shape.fillOpacity;
            return (
              <PressableScale
                key={opacityValue}
                onPress={() => setShapeStyle({ fillOpacity: opacityValue })}
                accessibilityLabel={t('pdfWorkspace.opacity', { value: Math.round(opacityValue * 100) })}
                accessibilityState={{ selected: isSelected }}
                style={[
                  styles.opacitySwatch,
                  {
                    backgroundColor: shape.fillColor ?? colors.surface,
                    opacity: opacityValue,
                    borderColor: isSelected ? colors.primary : 'transparent',
                  },
                ]}
              >
                {null}
              </PressableScale>
            );
          })}
        </View>
      ) : null}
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
  shapeSlot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thicknessSlot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fillSwatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  opacitySwatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
  },
});
