import type { PropsWithChildren, ReactElement } from 'react';
import Animated from 'react-native-reanimated';
import { useFadeInUp } from '@/animations/useFadeInUp';
import { useResponsiveTokens } from '@/hooks/useResponsiveTokens';

interface ScrollRevealCardProps extends PropsWithChildren {
  /** Position in the list — drives a staggered entrance delay. */
  index: number;
}

/** Fades/slides a card in shortly after the screen mounts, staggered by index. */
export function ScrollRevealCard({ index, children }: ScrollRevealCardProps): ReactElement {
  const tokens = useResponsiveTokens();
  const animatedStyle = useFadeInUp(16, 150 + index * 120);

  return (
    <Animated.View style={[{ marginBottom: tokens.spacing('md') }, animatedStyle]}>
      {children}
    </Animated.View>
  );
}
