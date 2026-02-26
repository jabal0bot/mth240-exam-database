type UnknownRecord = Record<string, unknown>;

const PRESERVED_N_COMMANDS =
  /^(?:eq|e|u|abla|ot(?:in)?|leq|geq|leftarrow|rightarrow|subseteq|supseteq|sim|approx|mid|parallel|vdash|infty|exists|forall|ewline)\b/;

function collapseDoubleEscapesForDelimiters(text: string): string {
  // Imported JSON and DB payloads can arrive with doubled escape slashes
  // before math delimiters, so collapse those first.
  return text.replace(/\\\\(?=\\[|\\]|\\(|\\)|\\$)/g, '\\');
}

function normalizeMalformedLatexCommands(text: string): string {
  return text
    .replace(/(^|[\s([{=:+\-])\/(left|right|frac|sqrt|int|sum|prod|lim|ln|sin|cos|tan|sec|csc|cot|cdot|times|leq|geq|neq)\b/g, '$1\\\\$2')
    .replace(/\bRightarrow\b/g, '\\Rightarrow')
    .replace(/\bLeftrightarrow\b/g, '\\Leftrightarrow')
    .replace(/\bge\b/g, '\\ge')
    .replace(/\ble\b/g, '\\le');
}

function normalizeDanglingDollarDelimiters(text: string): string {
  const unescapedDollars = (text.match(/(?<!\\)\$/g) ?? []).length;
  if (unescapedDollars === 0 || unescapedDollars % 2 === 0) return text;
  const hasMathSignal = /\\[A-Za-z]+|[{}^_]|∫|\b[dD][a-zA-Z]\s*\/\s*d[a-zA-Z]\b/.test(text);
  return hasMathSignal ? text.replace(/(?<!\\)\$/g, '') : text;
}

export function normalizeEscapedNewlines(text: string): string {
  return text
    .replace(/\\{1,2}r\\{1,2}n/g, '\n')
    .replace(/\\{1,2}n/g, (match: string, offset: number, source: string) => {
      const remainder = source.slice(offset + match.length);
      return PRESERVED_N_COMMANDS.test(remainder) ? match : '\n';
    });
}

export function normalizeEscapedMathDelimiters(text: string): string {
  const normalizedText = collapseDoubleEscapesForDelimiters(text);
  return normalizedText
    .replace(/\\\[/g, () => '$$')
    .replace(/\\\]/g, () => '$$')
    .replace(/\\\(/g, () => '$')
    .replace(/\\\)/g, () => '$')
    .replace(/\\\$\\\$([\s\S]*?)\\\$\\\$/g, (_match, inner: string) => `$$${inner}$$`)
    .replace(/\\\$([^$]+?)\\\$/g, (_match, inner: string) => `$${inner}$`);
}

export function normalizeQuestionText(value: unknown): string {
  if (typeof value !== 'string') return '';
  const normalized = normalizeEscapedMathDelimiters(normalizeEscapedNewlines(value));
  return normalizeDanglingDollarDelimiters(normalizeMalformedLatexCommands(normalized)).trim();
}

function normalizeSubpartsJson(input: unknown): string | null {
  let parsed: unknown = input;

  if (typeof input === 'string') {
    try {
      parsed = JSON.parse(input);
    } catch {
      return input;
    }
  }

  if (!Array.isArray(parsed)) {
    return null;
  }

  const normalized = parsed.map((entry) => {
    if (!entry || typeof entry !== 'object') return entry;
    const part = entry as UnknownRecord;
    const rawNumber = part.number ?? part.num;
    return {
      ...part,
      number: rawNumber ? String(rawNumber) : '',
      text: normalizeQuestionText(part.text),
      solution: normalizeQuestionText(part.solution),
    };
  });

  return JSON.stringify(normalized);
}

export type NormalizedQuestionRecord = UnknownRecord & {
  question_text: string;
  solution_steps: string;
  answer: string;
  question_number: string;
  topic_id: string;
  topic_name: string;
  subparts_json: string | null;
};

export function normalizeQuestionRecord<T extends UnknownRecord>(raw: T): NormalizedQuestionRecord {
  const questionText = normalizeQuestionText(raw.question_text ?? raw.text);
  const solutionSteps = normalizeQuestionText(raw.solution_steps ?? raw.solution);
  const answer = normalizeQuestionText(raw.answer);

  const questionNumberSource = raw.question_number ?? raw.question_num;
  const topicIdSource = raw.topic_id ?? raw.topic ?? raw.source_topic_label;
  const topicNameSource = raw.topic_name ?? raw.topic ?? raw.source_topic_label;

  return {
    ...raw,
    question_text: questionText,
    solution_steps: solutionSteps,
    answer,
    question_number: questionNumberSource ? String(questionNumberSource) : '',
    topic_id: topicIdSource ? String(topicIdSource) : '',
    topic_name: topicNameSource ? String(topicNameSource) : 'Unknown Topic',
    subparts_json: normalizeSubpartsJson(raw.subparts_json ?? raw.subparts),
  };
}

export function normalizeQuestionRecords<T extends UnknownRecord>(rows: T[]): NormalizedQuestionRecord[] {
  return rows.map((row) => normalizeQuestionRecord(row));
}
