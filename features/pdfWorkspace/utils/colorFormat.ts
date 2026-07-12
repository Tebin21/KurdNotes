const HEX_PATTERN = /^#?([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

/** Accepts "#RGB", "RGB", "#RRGGBB", or "RRGGBB"; returns a normalized
 *  "#RRGGBB" (uppercase) or null if the input isn't a valid hex color. */
export function normalizeHexColor(input: string): string | null {
  const match = input.trim().match(HEX_PATTERN);
  if (!match) return null;
  let hex = match[1];
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((digit) => digit + digit)
      .join('');
  }
  return `#${hex.toUpperCase()}`;
}
