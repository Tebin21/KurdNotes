/**
 * Resolves a name that doesn't collide with `existingNames`, auto-suffixing
 * " (1)", " (2)", ... on collision. Comparison is case-insensitive and
 * trims whitespace, matching how folder/file siblings are deduplicated.
 * Never throws or signals an error — collisions are always resolved silently.
 */
export function resolveUniqueName(rawName: string, existingNames: string[]): string {
  const base = rawName.trim();
  const taken = new Set(existingNames.map((name) => name.trim().toLowerCase()));

  if (!taken.has(base.toLowerCase())) {
    return base;
  }

  let attempt = 1;
  let candidate = `${base} (${attempt})`;
  while (taken.has(candidate.toLowerCase())) {
    attempt += 1;
    candidate = `${base} (${attempt})`;
  }
  return candidate;
}
