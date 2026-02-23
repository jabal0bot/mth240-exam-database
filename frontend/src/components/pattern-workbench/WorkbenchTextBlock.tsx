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

function normalizeMathDelimiters(text: string): string {
  return text
    .replace(/\\\[/g, '$$')
    .replace(/\\\]/g, '$$')
    .replace(/\\\(/g, '$')
    .replace(/\\\)/g, '$');
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1');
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
    return <span key={`line-empty-${lineIndex}`}>&nbsp;</span>;
  }

  const latexSafeContent = normalizeMathDelimiters(stripInlineMarkdown(normalized.content));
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

  const lines = text.split('\n');
  return (
    <div className={className}>
      {lines.map((line, index) => (
        <div key={`text-line-${index}`} className="leading-relaxed">
          {renderLine(line, index)}
        </div>
      ))}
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
