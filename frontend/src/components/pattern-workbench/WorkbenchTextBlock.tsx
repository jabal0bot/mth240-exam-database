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
  normalized = normalized.replace(/\\\$([^$]+?)\\\$/g, '$$$1$$');

  // Fix display math with escaped dollars
  normalized = normalized.replace(/\\\$\\\$([\s\S]*?)\\\$\\\$/g, '$$$$$1$$$$');

  return normalized;
}

/**
 * Preprocess text to fix common LaTeX malformations before parsing
 */
function preprocessLatexContent(text: string): string {
  let processed = text;

  // Fix 1: Missing backslash on common commands
  processed = processed.replace(/(?<!\\)\brac\s*\{/g, '\\frac{');
  processed = processed.replace(/\srac\s*\{/g, ' \\frac{');
  processed = processed.replace(/(?<!\\)\bsqrt\s*\{/g, '\\sqrt{');
  processed = processed.replace(/(?<!\\)\bsqrt\s+([a-zA-Z0-9])/g, '\\sqrt{$1');
  processed = processed.replace(/(?<!\\)\bint\s+([a-zA-Z])/g, '\\int $1');
  processed = processed.replace(/(?<!\\)\blim_/g, '\\lim_');
  processed = processed.replace(/(?<!\\)\bsum_/g, '\\sum_');
  processed = processed.replace(/(?<!\\)\bprod_/g, '\\prod_');

  // Fix 2: Trig and log functions without backslash
  const funcs = ['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'ln', 'log', 'exp', 'lim'];
  funcs.forEach(func => {
    const regex = new RegExp(`(?<!\\\\)\\b${func}(?=\\s*\\()`, 'g');
    processed = processed.replace(regex, `\\${func}`);
  });

  // Fix 3: Double-escaped backslashes from JSON serialization
  processed = processed.replace(/\\\\([a-zA-Z]+)/g, '\\$1');

  // Fix 4: Text-math concatenation issues
  processed = processed.replace(/(dx|dy|du|dt|d\\theta)\s*[—\-]\s*(Use|Direct|Apply|Try)/g, '$1` — $2');
  processed = processed.replace(/\b(dx|dy|du|dt|d\\theta)([A-Z])/g, '$1 $2');
  processed = processed.replace(/Useu\-?sub/gi, 'Use u-sub');
  processed = processed.replace(/u\-?substitution/gi, 'u-substitution');

  // Fix 5: Missing closing braces in \text{...} blocks (simple cases)
  processed = processed.replace(/\\text\{([^{}]*)$/g, '\\text{$1}');

  // Fix 6: Greek letters without backslash (common ones)
  const greek = ['alpha', 'beta', 'gamma', 'delta', 'theta', 'lambda', 'mu', 'pi', 'sigma', 'phi', 'omega'];
  greek.forEach(letter => {
    const regex = new RegExp(`(?<!\\\\)\\b${letter}\\b`, 'g');
    processed = processed.replace(regex, `\\${letter}`);
  });

  return processed;
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1');
}

type ParsedBlock =
  | { kind: 'display'; content: string }
  | { kind: 'text'; content: string };

/**
 * Check if content looks like standalone LaTeX (should be in display mode)
 */
function looksLikeStandaloneLatex(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;

  // Check for common LaTeX commands at the start
  const latexCommands = [
    '\\int', '\\sum', '\\prod', '\\lim', '\\frac', '\\sqrt',
    '\\begin', '\\left', '\\[', '\\(',
  ];

  return latexCommands.some(cmd => trimmed.startsWith(cmd));
}

/**
 * Enhanced block parsing with better display math detection
 */
function parseBlocks(text: string): ParsedBlock[] {
  // First preprocess to fix common malformations
  const preprocessed = preprocessLatexContent(text);
  const normalized = normalizeMathDelimiters(preprocessed);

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

  const latexSafeContent = stripInlineMarkdown(normalized.content);
  if (normalized.kind === 'heading') {
    return (
      <span key={`line-heading-${lineIndex}`} className="font-condensed text-[12px] uppercase tracking-[0.14em] text-blueprint-navy">
        <LatexRenderer tex={latexSafeContent} mode="inline" />
      </span>
    );
  }

  if (normalized.kind === 'bullet') {
    return (
      <span key={`line-bullet-${lineIndex}`} className="inline-flex items-start gap-2">
        <span className="mt-1 text-pencil-gray">•</span>
        <LatexRenderer tex={latexSafeContent} mode="inline" />
      </span>
    );
  }

  return (
    <span key={`line-plain-${lineIndex}`}>
      <LatexRenderer tex={latexSafeContent} mode="inline" />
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
