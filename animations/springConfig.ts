import type { WithSpringConfig, WithTimingConfig } from 'react-native-reanimated';

export const pressSpring: WithSpringConfig = { damping: 16, stiffness: 220 };

export const selectSpring: WithSpringConfig = { damping: 14, stiffness: 180 };

export const fadeTiming: WithTimingConfig = { duration: 500 };

export const quickFadeTiming: WithTimingConfig = { duration: 250 };

export const glowLoopTiming: WithTimingConfig = { duration: 1400 };

export const driftLoopTiming: WithTimingConfig = { duration: 6000 };
