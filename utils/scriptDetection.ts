/**
 * Arabic-script Unicode ranges used by Sorani Kurdish: Arabic (U+0600-06FF),
 * Arabic Supplement (U+0750-077F), Arabic Extended-A (U+08A0-08FF), and
 * Arabic Presentation Forms A/B (U+FB50-FDFF, U+FE70-FEFF).
 */
const KURDISH_SCRIPT_PATTERN = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;

/** True if `text` contains at least one Kurdish/Arabic-script character. */
export function containsKurdishScript(text: string): boolean {
  return KURDISH_SCRIPT_PATTERN.test(text);
}
