/**
 * JSON codec that round-trips bigint. Game state and bet stakes use bigint;
 * the session API has to carry those values without turning them into numbers.
 */

const MARK = "__bigint";

export function encodeJson(value: unknown): unknown {
  return JSON.parse(
    JSON.stringify(value, (_key, inner) =>
      typeof inner === "bigint" ? { [MARK]: inner.toString() } : inner,
    ),
  );
}

export function decodeJson<T = unknown>(value: unknown): T {
  return revive(value) as T;
}

function revive(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(revive);
  if (!value || typeof value !== "object") return value;
  const record = value as Record<string, unknown>;
  if (typeof record[MARK] === "string" && Object.keys(record).length === 1) {
    return BigInt(record[MARK]);
  }
  const out: Record<string, unknown> = {};
  for (const [key, inner] of Object.entries(record)) out[key] = revive(inner);
  return out;
}
