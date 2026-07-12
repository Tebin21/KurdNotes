import { useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { FloatingPanel } from '@/components/ui/FloatingPanel';
import { ToolbarButton } from '@/features/pdfWorkspace/components/toolbar/ToolbarButton';
import { TOOL_REGISTRY, SHIPPED_TOOLS } from '@/features/pdfWorkspace/toolRegistry';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useRTL } from '@/hooks/useRTL';
import { useTheme } from '@/providers/ThemeProvider';
import { useAnnotationStore } from '@/store/annotationStore';
import { shadows } from '@/theme/shadows';
import type { ToolId } from '@/types/annotation';

interface AnnotationToolbarProps {
  activeTool: ToolId;
  onSelectTool: (tool: ToolId) => void;
}

/**
 * Renders whatever SHIPPED_TOOLS + TOOL_REGISTRY contain — never a hardcoded
 * JSX list of buttons (see toolRegistry.ts). Phone always gets the horizontal
 * bottom-floating pill; tablet/desktop honors the toolbarPlacement preference
 * (defaults to the same horizontal layout, scaled up via responsive tokens,
 * since "optionally dock vertically" implies horizontal stays a valid default).
 * Tapping an inactive tool just selects it — switching tools shouldn't also
 * force a panel open. Tapping the already-active tool toggles its contextual
 * FloatingPanel, for tools that register one.
 */
export function AnnotationToolbar({ activeTool, onSelectTool }: AnnotationToolbarProps): ReactElement {
  const { t } = useTranslation();
  const tokens = useResponsiveTokens();
  const breakpoint = useBreakpoint();
  const isRTL = useRTL();
  const { mode } = useTheme();
  const toolbarPlacement = useAnnotationStore((state) => state.toolPreferences.toolbarPlacement);
  const insets = useSafeAreaInsets();
  const pillRef = useRef<View>(null);
  const [panelOpen, setPanelOpen] = useState(false);

  const isTablet = breakpoint === 'tablet' || breakpoint === 'tabletLg' || breakpoint === 'desktop';
  const isVertical = isTablet && toolbarPlacement === 'sideVertical';

  const controlSize = Math.round(52 * tokens.scale);
  const iconSize = Math.round(22 * tokens.scale);
  const pillStyle = mode === 'dark' ? styles.pillDark : styles.pillLight;
  const sideOffset = isRTL ? { right: tokens.spacing('md') } : { left: tokens.spacing('md') };

  const activeToolDefinition = TOOL_REGISTRY[activeTool];
  const ActivePanel = activeToolDefinition?.panel;

  const handlePress = (toolId: ToolId) => {
    if (toolId === activeTool) {
      if (TOOL_REGISTRY[toolId]?.panel) {
        setPanelOpen((prev) => !prev);
      }
      return;
    }
    onSelectTool(toolId);
    setPanelOpen(false);
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        isVertical ? styles.verticalWrap : styles.horizontalWrap,
        isVertical ? sideOffset : { bottom: insets.bottom + tokens.spacing('md') },
      ]}
    >
      <View
        ref={pillRef}
        style={[
          isVertical ? styles.pillVertical : styles.pillHorizontal,
          pillStyle,
          {
            direction: isRTL ? 'rtl' : 'ltr',
            borderRadius: controlSize / 2,
            padding: tokens.spacing('xs'),
            gap: tokens.spacing('xs'),
          },
        ]}
      >
        {SHIPPED_TOOLS.map((toolId) => {
          const tool = TOOL_REGISTRY[toolId];
          if (!tool) return null;
          return (
            <ToolbarButton
              key={toolId}
              icon={tool.icon}
              accessibilityLabel={t(tool.labelKey)}
              isActive={activeTool === toolId}
              onPress={() => handlePress(toolId)}
              size={controlSize}
              iconSize={iconSize}
            />
          );
        })}
      </View>

      {ActivePanel ? (
        <FloatingPanel
          visible={panelOpen}
          onClose={() => setPanelOpen(false)}
          anchor={pillRef}
          placement={isVertical ? 'auto' : 'above'}
        >
          <ActivePanel onClose={() => setPanelOpen(false)} />
        </FloatingPanel>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  horizontalWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  verticalWrap: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  pillHorizontal: {
    flexDirection: 'row',
  },
  pillVertical: {
    flexDirection: 'column',
  },
  pillLight: {
    backgroundColor: '#FFFFFF',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#F1F1F3',
    ...shadows.elevated,
  },
  pillDark: {
    backgroundColor: '#242426',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#2C2C2E',
    ...shadows.elevated,
  },
});
