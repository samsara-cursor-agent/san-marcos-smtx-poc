/** Samsara limits: name ≤ 80, note ≤ 280. */

/**
 * List title — SMTX prefix + citizen issue type only.
 * Example: "SMTX | Litter Pickup"
 */
export function formatWatchpointName(input: { type: string }): string {
  return clip(`SMTX | ${input.type}`.trim(), 80);
}

/**
 * Note body for Ground Intelligence.
 * Example: "Lights are blinking… | 100 Hunter Rd | 8062"
 */
export function formatWatchpointNote(input: {
  details: string;
  address?: string;
  ticketId: string;
}): string {
  const parts = [input.details.trim()];

  if (input.address?.trim()) {
    parts.push(input.address.trim());
  }

  parts.push(input.ticketId);

  return clip(parts.join(" | "), 280);
}

/** SMTX-style ticket numbers live in the 8000s (e.g. 8708, 8915). */
export function nextSmtxTicketNumber(): string {
  // PoC: 4-digit ids in 8000–9999. Collisions are unlikely for demos.
  const n = 8000 + (Date.now() % 2000);
  return String(n);
}

function clip(value: string, max: number): string {
  if (value.length <= max) return value;
  if (max <= 1) return value.slice(0, max);
  return `${value.slice(0, max - 1).trimEnd()}…`;
}
