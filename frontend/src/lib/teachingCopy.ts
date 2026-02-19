const MATH_MARKERS = /[$\\^_{}∫]|\\(?:int|frac|sum|prod|sqrt|lim|left|right|theta|alpha|beta|gamma)\b/;

function collapseWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function normalizeLead(lead: string): string {
  const compact = collapseWhitespace(lead);
  if (!compact) return '';
  return /[:.]$/.test(compact) ? compact : `${compact}:`;
}

export function looksMathLike(value: string): boolean {
  return MATH_MARKERS.test(value);
}

export function toTeachingSentence(value: string, fallback = ''): string {
  const compact = collapseWhitespace(value);
  if (!compact) return fallback;
  if (looksMathLike(compact)) return compact;

  const trimmedBullet = compact.replace(/^[-*•]\s*/, '');
  const capped = trimmedBullet.charAt(0).toUpperCase() + trimmedBullet.slice(1);
  return /[.!?]$/.test(capped) ? capped : `${capped}.`;
}

export function toTeachingLine(
  lead: string,
  value: string | null | undefined,
  fallback: string
): string {
  const sentence = toTeachingSentence(value ?? '', fallback);
  if (!sentence) return '';
  if (!lead) return sentence;
  if (looksMathLike(sentence)) return sentence;

  const normalizedLead = normalizeLead(lead);
  const lowerFirst = sentence.charAt(0).toLowerCase() + sentence.slice(1);
  return `${normalizedLead} ${lowerFirst}`;
}

export function toTeachingStep(value: string, stepNumber: number, fallback?: string): string {
  const sentence = toTeachingSentence(value, fallback ?? `Complete step ${stepNumber}.`);
  if (!sentence || looksMathLike(sentence)) return sentence;
  if (/^step\s+\d+/i.test(sentence)) return sentence;
  return `Step ${stepNumber}: ${sentence.charAt(0).toLowerCase()}${sentence.slice(1)}`;
}

export function humanizeIdentifier(value: string): string {
  return collapseWhitespace(value.replace(/[_-]+/g, ' '));
}
