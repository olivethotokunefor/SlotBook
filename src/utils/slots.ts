const SLOT_REGEX = /\{\{([^{}]+)\}\}/g;

export interface ParsedSlot {
  /** Normalized lookup key (safe for Firestore document IDs too). */
  key: string;
  /** Trimmed display label from the first occurrence. */
  label: string;
}

export type PromptSegment =
  | { kind: 'text'; value: string }
  | { kind: 'slot'; raw: string; key: string; label: string };

/** Normalize a slot name into a safe, stable lookup key. */
export function normalizeSlotKey(rawLabel: string): string {
  return rawLabel
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'slot';
}

/** Extract deduplicated slots in the order they first appear in `text`. */
export function extractSlots(text: string): ParsedSlot[] {
  const seen = new Set<string>();
  const slots: ParsedSlot[] = [];

  for (const match of text.matchAll(SLOT_REGEX)) {
    const label = match[1].trim();
    if (!label) continue;
    const key = normalizeSlotKey(label);
    if (!seen.has(key)) {
      seen.add(key);
      slots.push({ key, label });
    }
  }

  return slots;
}

/** Split prompt text into plain-text and `{{slot}}` segments. */
export function parsePromptSegments(text: string): PromptSegment[] {
  const segments: PromptSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(SLOT_REGEX)) {
    const start = match.index ?? 0;
    const label = match[1].trim();
    if (!label) continue;

    if (start > lastIndex) {
      segments.push({ kind: 'text', value: text.slice(lastIndex, start) });
    }

    segments.push({
      kind: 'slot',
      raw: match[0],
      key: normalizeSlotKey(label),
      label,
    });
    lastIndex = start + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ kind: 'text', value: text.slice(lastIndex) });
  }

  return segments;
}

/** Fill all `{{slot}}` placeholders using values keyed by normalized slot key. */
export function fillPromptSlots(
  text: string,
  values: Record<string, string>,
): string {
  return text.replace(SLOT_REGEX, (fullMatch, inner: string) => {
    const label = inner.trim();
    if (!label) return fullMatch;
    const key = normalizeSlotKey(label);
    const replacement = values[key]?.trim();
    return replacement ? replacement : fullMatch;
  });
}

/** Deterministic tilt between -1deg and +1deg seeded by an ID. */
export function deterministicTilt(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) % 1000;
  }
  const normalized = hash / 999; // 0..1
  const tilt = normalized * 2 - 1; // -1..1
  return Math.round(tilt * 100) / 100;
}

/** Human-friendly short relative time. */
export function formatRelativeTime(timestamp: number | null): string {
  if (!timestamp) return 'Not used yet';
  const diffMs = Date.now() - timestamp;
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  const date = new Date(timestamp);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/** Generate a lightweight unique ID for client-side state. */
export function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}
