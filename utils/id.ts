/** Generates a locally-unique id (timestamp + random suffix) without pulling in a uuid dependency. */
export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
