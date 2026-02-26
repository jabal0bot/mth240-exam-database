import LatexRenderer from '../LatexRenderer';

interface WorkbenchTextBlockProps {
  text?: string;
  className?: string;
}

interface WorkbenchListProps {
  items?: string[];
  className?: string;
  emptyLabel?: string;
}

const PLAIN_FALLBACK = 'Not available';

/**
 * Enhanced math delimiter normalization with better edge case handling
 */
function normalizeMathDelimiters(text: string): string {
  let normalized = text;

  // Convert escaped LaTeX delimiters: \[...\] -> $$...$$ and \(...\) -> $...$
  normalized = normalized
    .replace(/\\\[/g, '$$')
    .replace(/\\\]/g, '$$')
    .replace(/\\\(/g, '$')
    .replace(/\\\)/g, '$');

  // Fix raw math delimiter recovery: when literal "$...$" is showing (escaped dollars)
  normalized = normalized.replace(/\\\$([^$]+?)\\\$/g, (_match, inner: string) => `$${inner}$`);

  // Fix display math with escaped dollars
  normalized = normalized.replace(/\\\$\\\$([\s\S]*?)\\\$\\\$/g, (_match, inner: string) => `$$${inner}$$`);

  return normalized;
}

function escapeUnderscoresInTextBlocks(text: string): string {
  return text.replace(/\\text\{([^{}]*)\}/g, (_match, inner: string) => {
    const escaped = inner.replace(/(?<!\\)_/g, '\\_');
    return `\\text{${escaped}}`;
  });
}

function normalizeDanglingDollarDelimiters(text: string): string {
  const unescapedDollarPattern = /(?<!\\)\$/g;
  const totalDelimiters = (text.match(unescapedDollarPattern) ?? []).length;
  if (totalDelimiters === 0) return text;

  const hasMathSignal =
    /\\[A-Za-z]+|[{}^_]|∫|\b[dD][a-zA-Z]\s*\/\s*d[a-zA-Z]\b/.test(text);
  if (!hasMathSignal) return text;
  if (totalDelimiters % 2 === 0) return text;

  let normalized = text;
  normalized = normalized.replace(/^\s*\$(?=\S)/, '');
  if (((normalized.match(unescapedDollarPattern) ?? []).length % 2) !== 0) {
    normalized = normalized.replace(/(?<=\S)\$\s*$/, '');
  }
  if (((normalized.match(unescapedDollarPattern) ?? []).length % 2) !== 0) {
    normalized = normalized.replace(unescapedDollarPattern, '');
  }
  return normalized;
}

/**
 * Preprocess text to fix common LaTeX malformations before parsing
 */
function preprocessLatexContent(text: string): string {
  const preservedNCommands =
    '(?:eq|e|u|abla|ot(?:in)?|leq|geq|leftarrow|rightarrow|subseteq|supseteq|sim|approx|mid|parallel|vdash|infty|exists|forall|ewline)\\b';
  let processed = text
    .replace(/\\r\\n/g, '\n')
    .replace(new RegExp(`\\\\n(?!${preservedNCommands})`, 'g'), '\n');
  processed = normalizeMathDelimiters(processed);
  processed = processed
    .replace(/(^|[\s([{=:+\-])\/(left|right|frac|sqrt|int|sum|prod|lim|ln|sin|cos|tan|sec|csc|cot|cdot|times|leq|geq|neq)\b/g, '$1\\\\$2')
    .replace(/\bRightarrow\b/g, '\\Rightarrow')
    .replace(/\bLeftrightarrow\b/g, '\\Leftrightarrow')
    .replace(/\bge\b/g, '\\ge')
    .replace(/\ble\b/g, '\\le');
  processed = processed.replace(/\\\\([a-zA-Z]+)/g, '\\$1');
  processed = escapeUnderscoresInTextBlocks(processed);
  processed = normalizeDanglingDollarDelimiters(processed);
  return processed;
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*\s*([^*]+?)\s*\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1');
}

type ParsedBlock =
  | { kind: 'display'; content: string }
  | { kind: 'text'; content: string };

const LINE_MATH_SIGNAL =
  /(?<!\\)\$|\\[A-Za-z]+|∫|\\int|\\frac|\\sqrt|\\lim|\\sum|\\prod|[A-Za-z]\s*\^\s*\{?[A-Za-z0-9+\-]+\}?|\b[dD][a-zA-Z]\s*\/\s*d[a-zA-Z]\b|\b[PQRFxy]\(\s*[A-Za-z]\s*\)/;

function shouldRenderLineAsLatex(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (!LINE_MATH_SIGNAL.test(trimmed)) return false;

  const proseWords = trimmed
    .replace(/\\[A-Za-z]+/g, ' ')
    .replace(/[$^_{}()[\]=+\-/*<>|]/g, ' ')
    .split(/\s+/)
    .filter((token) => /^[A-Za-z]{3,}$/.test(token)).length;

  // If a line has long prose and no explicit delimiters/commands, prefer plain text.
  if (!trimmed.includes('$') && !/\\[A-Za-z]+|∫/.test(trimmed) && proseWords >= 6) {
    return false;
  }

  return true;
}

/**
 * Check if content looks like standalone LaTeX (should be in display mode)
 */
function looksLikeStandaloneLatex(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;

  const proseWordCount = trimmed
    .replace(/\\[A-Za-z]+/g, ' ')
    .replace(/[$^_{}()[\]=+\-/*<>|]/g, ' ')
    .split(/\s+/)
    .filter((token) => /^[A-Za-z]{3,}$/.test(token)).length;
  if (proseWordCount >= 5) return false;

  // Check for common LaTeX commands at the start
  const latexCommands = [
    '\\int', '\\sum', '\\prod', '\\lim', '\\frac', '\\sqrt',
    '\\begin', '\\left', '\\[', '\\(',
  ];

  if (latexCommands.some(cmd => trimmed.startsWith(cmd))) return true;
  if (/\b[dD][a-zA-Z]\s*\/\s*d[a-zA-Z]\b/.test(trimmed)) return true;
  if (/\b[A-Za-z](?:\([A-Za-z]\))?\s*\^\s*\{?[A-Za-z0-9+\-]+\}?/.test(trimmed)) return true;
  if (/\b[PQRFxy]\(\s*[A-Za-z]\s*\)/.test(trimmed)) return true;
  return false;
}

/**
 * Enhanced block parsing with better display math detection
 */
function parseBlocks(text: string): ParsedBlock[] {
  // Keep preprocessing conservative and avoid text mutation.
  const preprocessed = preprocessLatexContent(text);
  const normalized = preprocessed;

  // Split on display math delimiters $$...$$
  const segments = normalized.split(/(\$\$[\s\S]+?\$\$)/g).filter((segment) => segment.length > 0);

  return segments.map((segment) => {
    const trimmed = segment.trim();

    // Check for display math
    if (trimmed.startsWith('$$') && trimmed.endsWith('$$')) {
      return {
        kind: 'display',
        content: trimmed.slice(2, -2).trim(),
      };
    }

    // Check if a text segment should actually be display math (standalone LaTeX)
    if (looksLikeStandaloneLatex(trimmed) && !trimmed.includes('$')) {
      return {
        kind: 'display',
        content: trimmed,
      };
    }

    return {
      kind: 'text',
      content: segment,
    };
  });
}

function normalizeMarkdownLine(text: string): { kind: 'line' | 'heading' | 'bullet'; content: string } {
  const trimmed = text.trim();
  if (!trimmed) return { kind: 'line', content: '' };

  const headingMatch = trimmed.match(/^#{1,6}\s+(.*)$/);
  if (headingMatch) {
    return { kind: 'heading', content: headingMatch[1] ?? '' };
  }

  const boldHeadingMatch = trimmed.match(/^\*\*(.+)\*\*:?$/);
  if (boldHeadingMatch) {
    return { kind: 'heading', content: boldHeadingMatch[1] ?? '' };
  }

  const bulletMatch = trimmed.match(/^[-*]\s+(.*)$/);
  if (bulletMatch) {
    return { kind: 'bullet', content: bulletMatch[1] ?? '' };
  }

  return { kind: 'line', content: trimmed };
}

function renderLine(text: string, lineIndex: number) {
  const normalized = normalizeMarkdownLine(text);
  if (!normalized.content.trim()) {
    return <span key={`line-empty-${lineIndex}`} className="block h-3" aria-hidden="true" />;
  }

  const plainContent = stripInlineMarkdown(normalized.content);
  const renderAsLatex = shouldRenderLineAsLatex(plainContent);
  if (normalized.kind === 'heading') {
    return (
      <span key={`line-heading-${lineIndex}`} className="font-condensed text-[12px] uppercase tracking-[0.14em] text-blueprint-navy">
        {renderAsLatex ? <LatexRenderer tex={plainContent} mode="inline" /> : plainContent}
      </span>
    );
  }

  if (normalized.kind === 'bullet') {
    return (
      <span key={`line-bullet-${lineIndex}`} className="inline-flex items-start gap-2">
        <span className="mt-1 text-pencil-gray">•</span>
        {renderAsLatex ? <LatexRenderer tex={plainContent} mode="inline" /> : plainContent}
      </span>
    );
  }

  return (
    <span key={`line-plain-${lineIndex}`}>
      {renderAsLatex ? <LatexRenderer tex={plainContent} mode="inline" /> : plainContent}
    </span>
  );
}

export function NotAvailable({ className }: { className?: string }) {
  return <span className={className}>{PLAIN_FALLBACK}</span>;
}

export default function WorkbenchTextBlock({ text, className }: WorkbenchTextBlockProps) {
  if (!text || text.trim().length === 0) {
    return <NotAvailable className={className} />;
  }

  const blocks = parseBlocks(text);

  return (
    <div className={className} data-testid="workbench-text-block">
      {blocks.map((block, blockIndex) => {
        if (block.kind === 'display') {
          return (
            <div key={`text-block-display-${blockIndex}`} className="my-2">
              <LatexRenderer tex={block.content} mode="display" />
            </div>
          );
        }

        const lines = block.content.split('\n');
        return (
          <div key={`text-block-lines-${blockIndex}`} className="space-y-1">
            {lines.map((line, lineIndex) => (
              <div key={`text-line-${blockIndex}-${lineIndex}`} className="leading-relaxed">
                {renderLine(line, lineIndex)}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export function WorkbenchList({ items, className, emptyLabel = PLAIN_FALLBACK }: WorkbenchListProps) {
  if (!items || items.length === 0) {
    return <span className={className}>{emptyLabel}</span>;
  }

  return (
    <ul className={className}>
      {items.map((item, index) => (
        <li key={`list-item-${index}`} className="leading-relaxed">
          <WorkbenchTextBlock text={item} />
        </li>
      ))}
    </ul>
  );
}
