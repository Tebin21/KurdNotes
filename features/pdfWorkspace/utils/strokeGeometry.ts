/**
 * "Delayed follow" smoothing: the recorded point trails the raw input point,
 * snapping toward it each update — the standard technique most stylus/note
 * apps use for stroke stabilization. Higher `stabilization` lags further
 * behind (smoother, less jittery) at some cost to responsiveness; 0 records
 * the raw point exactly.
 */
export function smoothPoint(
  previous: { x: number; y: number } | null,
  raw: { x: number; y: number },
  stabilization: number
): { x: number; y: number } {
  'worklet';
  if (!previous || stabilization <= 0) return raw;
  const follow = 1 - Math.min(0.85, stabilization * 0.85);
  return {
    x: previous.x + (raw.x - previous.x) * follow,
    y: previous.y + (raw.y - previous.y) * follow,
  };
}

/**
 * Velocity-simulated pressure for input with no real pressure channel (plain
 * finger touch): faster strokes render thinner, slower/deliberate strokes
 * render fuller. Real platform pressure (stylus force) should be preferred
 * over this wherever the gesture event actually reports one.
 */
export function estimatePressureFromVelocity(distance: number, dtMs: number): number {
  'worklet';
  if (dtMs <= 0) return 0.6;
  const velocity = distance / dtMs;
  const pressure = 1 - Math.min(0.6, velocity * 0.8);
  return Math.max(0.35, pressure);
}
