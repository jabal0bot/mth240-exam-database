export function parseUnixOrIsoTimestamp(value: string | number | null | undefined): Date | null {
  if (value === null || value === undefined) return null;

  if (typeof value === 'number' && Number.isFinite(value)) {
    const normalized = value < 1_000_000_000_000 ? value * 1000 : value;
    const date = new Date(normalized);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const trimmed = String(value).trim();
  if (!trimmed) return null;

  const numeric = Number(trimmed);
  if (Number.isFinite(numeric)) {
    const normalized = numeric < 1_000_000_000_000 ? numeric * 1000 : numeric;
    const date = new Date(normalized);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatTimestampForUi(
  value: string | number | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string {
  const date = parseUnixOrIsoTimestamp(value);
  if (!date) return 'Unknown';
  return date.toLocaleString('en-US', options);
}

export function formatDateForUi(
  value: string | number | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string {
  const date = parseUnixOrIsoTimestamp(value);
  if (!date) return 'Unknown';
  return date.toLocaleDateString('en-US', options);
}
