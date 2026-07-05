import type { WithSpringConfig, WithTimingConfig } from 'react-native-reanimated';

/** Critically damped (no overshoot); perceptual `duration` settles ~1.5x, so ~180ms actual. */
export const pressSpring: WithSpringConfig = { duration: 120, dampingRatio: 1 };

/** Shared press-scale target for the app-wide `usePressScale`/`PressableScale` system. */
export const PRESS_SCALE_VALUE = 0.98;

export const selectSpring: WithSpringConfig = { damping: 14, stiffness: 180 };

export const fadeTiming: WithTimingConfig = { duration: 500 };

export const quickFadeTiming: WithTimingConfig = { duration: 250 };

/** Backdrop-only fade for centered modals/dialogs (no motion on the card itself). */
export const backdropFadeTiming: WithTimingConfig = { duration: 150 };

export const glowLoopTiming: WithTimingConfig = { duration: 1400 };

export const driftLoopTiming: WithTimingConfig = { duration: 6000 };
