const ISO_DURATION_RE =
  /^P(?:(\d+)Y)?(?:(\d+)M)?(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/;

/** Converts an ISO 8601 duration (e.g. "PT1H15M") to readable text (e.g. "1 hr 15 min"). Non-ISO input passes through unchanged. */
export function formatDuration(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (!trimmed.startsWith("P")) return trimmed;

  const match = ISO_DURATION_RE.exec(trimmed);
  if (!match) return trimmed;

  const [, years, months, weeks, days, hours, minutes] = match;
  const parts: string[] = [];
  if (years) parts.push(`${years} yr`);
  if (months) parts.push(`${months} mo`);
  if (weeks) parts.push(`${weeks} wk`);
  if (days) parts.push(`${days} d`);
  if (hours) parts.push(`${hours} hr`);
  if (minutes) parts.push(`${minutes} min`);

  return parts.length ? parts.join(" ") : undefined;
}
