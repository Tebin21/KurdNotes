import { useEffect, useState } from 'react';
import type { ReactElement, ReactNode, RefObject } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useTheme } from '@/providers/ThemeProvider';
import { radius } from '@/theme/radius';
import { shadows } from '@/theme/shadows';

export interface FloatingPanelAnchorPoint {
  x: number;
  y: number;
}

interface FloatingPanelProps {
  visible: boolean;
  onClose: () => void;
  anchor: FloatingPanelAnchorPoint | RefObject<View | null>;
  placement?: 'above' | 'below' | 'auto';
  children: ReactNode;
}

/** Matches the app's motion language: entrance is a touch slower than the
 *  snappy exit — the same convention Arc/Linear use. */
const OPEN_DURATION = 180;
const CLOSE_DURATION = 120;
const SCREEN_MARGIN = 12;
const ANCHOR_GAP = 10;

function isAnchorPoint(anchor: FloatingPanelAnchorPoint | RefObject<View | null>): anchor is FloatingPanelAnchorPoint {
  return 'x' in anchor;
}

/**
 * The floating-panel primitive every contextual tool panel (pen/highlighter
 * options, color picker, layer actions, and any future ruler/voice/AI panel)
 * opens through. Deliberately NOT built on RN's Modal, unlike CenteredModal —
 * the canvas underneath must stay visibly live and touchable, and a
 * transparent Modal risks capturing full-screen touches on some platform
 * combinations. Instead this is a plain absolute-positioned sibling within
 * the screen's own tree (safe here since every panel opens from within one
 * screen, never from an arbitrary deep list item the way CenteredModal's
 * dialogs are), so — unlike CenteredModal, which manually tracks a `mounted`
 * flag to outlive a native Modal's hard unmount boundary — this can lean on
 * Reanimated's own entering/exiting layout animations to defer unmount until
 * the close animation finishes. No dimming scrim — an invisible outside-tap
 * Pressable closes it, closer to how iOS/macOS popovers behave.
 */
export function FloatingPanel({
  visible,
  onClose,
  anchor,
  placement = 'auto',
  children,
}: FloatingPanelProps): ReactElement | null {
  const { mode } = useTheme();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [measuredAnchor, setMeasuredAnchor] = useState<FloatingPanelAnchorPoint | null>(null);
  const [panelSize, setPanelSize] = useState<{ width: number; height: number } | null>(null);

  // Plain points need no measurement — only a ref anchor requires the native
  // round-trip below, and that setState happens inside measureInWindow's own
  // callback (an external-system update), not synchronously in the effect body.
  const resolvedAnchor = isAnchorPoint(anchor) ? anchor : measuredAnchor;

  useEffect(() => {
    if (isAnchorPoint(anchor) || !visible) return;
    anchor.current?.measureInWindow((x, y, width, height) => {
      setMeasuredAnchor({ x: x + width / 2, y });
    });
  }, [anchor, visible]);

  if (!visible || !resolvedAnchor) return null;

  const handlePanelLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setPanelSize((prev) => (prev && prev.width === width && prev.height === height ? prev : { width, height }));
  };

  const width = panelSize?.width ?? 0;
  const height = panelSize?.height ?? 0;
  const left = Math.max(SCREEN_MARGIN, Math.min(resolvedAnchor.x - width / 2, windowWidth - width - SCREEN_MARGIN));
  const showAbove = placement === 'above' || (placement === 'auto' && resolvedAnchor.y > windowHeight / 2);
  const rawTop = showAbove ? resolvedAnchor.y - height - ANCHOR_GAP : resolvedAnchor.y + ANCHOR_GAP;
  const top = Math.max(SCREEN_MARGIN, Math.min(rawTop, windowHeight - height - SCREEN_MARGIN));
  const pillStyle = mode === 'dark' ? styles.pillDark : styles.pillLight;

  return (
    <>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={onClose}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
      <Animated.View
        entering={FadeIn.duration(OPEN_DURATION)}
        exiting={FadeOut.duration(CLOSE_DURATION)}
        onLayout={handlePanelLayout}
        style={[styles.panel, pillStyle, { left, top, borderRadius: radius.lg }]}
      >
        {children}
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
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
