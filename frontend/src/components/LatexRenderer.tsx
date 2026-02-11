import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';
import React, { useState, useMemo, Component, type ReactNode } from 'react';

// Utility to render text with line breaks
const renderTextWithLineBreaks = (text: string): ReactNode => {
  const lines = text.split('\n');
  return lines.map((line, i) => (
    <span key={i}>
      {line}
      {i < lines.length - 1 && <br />}
    </span>
  ));
};

interface LatexRendererProps {
  tex: string;
  className?: string;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

const latexWarningCache = new Set<string>();

function reportLatexWarning(kind: string, expression: string, detail?: string | null) {
  const key = `${kind}:${expression}:${detail ?? ''}`;
  if (latexWarningCache.has(key)) return;
  latexWarningCache.add(key);
  console.warn('[latex-warning]', { kind, expression, detail });
}

/**
 * Error boundary to catch KaTeX rendering errors
 */
class LatexErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    reportLatexWarning('error-boundary', error.message, errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Preprocess LaTeX to fix common calculus notation issues
 */
const preprocessLatex = (tex: string): string => {
  let processed = tex;
  try {

  // Fix common function names (ensure they have backslashes)
  const mathFunctions = [
    'sin', 'cos', 'tan', 'sec', 'csc', 'cot',
    'ln', 'log', 'exp', 'sinh', 'cosh', 'tanh',
    'arcsin', 'arccos', 'arctan', 'sin^{-1}', 'cos^{-1}', 'tan^{-1}'
  ];

  // Replace unescaped function names with escaped versions
  // But don't double-escape already escaped ones
  mathFunctions.forEach(func => {
    // Match function name not preceded by backslash
    const regex = new RegExp(`(?<!\\\\)\\b${func}\\b`, 'g');
    processed = processed.replace(regex, `\\${func}`);
  });

  // Fix spacing before differentials (ensure \, before dx, dy, du, dt, d\theta)
  // But don't add if already has proper spacing
  processed = processed.replace(/(?<!\\[,; ])(?<![\\\s])(dx|dy|du|dt|d\\theta|d\\phi|d\\alpha)\b/g, '\\,$1');

  // Fix multiple spaces in math mode
  processed = processed.replace(/\$\s+/g, '$');
  processed = processed.replace(/\s+\$/g, '$');

  // Fix common typos
  processed = processed.replace(/\\implies\b/g, '\\Rightarrow');
  processed = processed.replace(/\\therefore\b/g, '\\mathrm{therefore}');
  processed = processed.replace(/\\because\b/g, '\\mathrm{because}');

  // Ensure limits have braces
  processed = processed.replace(/\\lim_(?!\{)([^\s{}]+)/g, '\\lim_{$1}');

  // Fix improper fraction formatting with / instead of \frac
  // Only fix simple cases like 1/2, x/y (not complex expressions)
  // processed = processed.replace(/(?<!\\frac\{[^}]*)\b(\d+|\w)\/(\d+|\w)\b(?!\})/g, '\\frac{$1}{$2}');

    return processed;
  } catch (error) {
    reportLatexWarning('preprocess-failed', tex, error instanceof Error ? error.message : 'unknown');
    return tex;
  }
};

/**
 * Validate LaTeX has balanced braces and brackets
 */
const hasBalancedDelimiters = (tex: string): boolean => {
  const stack: string[] = [];
  const pairs: Record<string, string> = {
    '}': '{',
    ']': '[',
    ')': '(',
  };

  // Skip escaped characters
  for (let i = 0; i < tex.length; i++) {
    const char = tex[i];
    const prevChar = i > 0 ? tex[i - 1] : '';

    if (prevChar === '\\') continue;

    if (['{', '[', '('].includes(char)) {
      stack.push(char);
    } else if (['}', ']', ')'].includes(char)) {
      if (stack.length === 0 || stack[stack.length - 1] !== pairs[char]) {
        return false;
      }
      stack.pop();
    }
  }

  return stack.length === 0;
};

/**
 * Check if text is a standalone price/amount (not LaTeX)
 */
const isPrice = (text: string): boolean => {
  // Patterns like $5, $10.50, $1,000
  return /^\$\d{1,3}(,\d{3})*(\.\d{2})?$/.test(text) || /^\$\d+\.?\d*$/.test(text);
};

/**
 * Wrap bare sqrt/frac commands with inline math delimiters when users/content
 * forget the surrounding $...$.
 */
const autoWrapBareLatexCommands = (text: string): string => {
  const bareCommand = /\\?(sqrt|frac)\s*(\{[^{}]+\}|\([^()]+\))(\s*\{[^{}]+\})?/g;
  const segments = text.split(/((?<!\\)\$[^$]*(?<!\\)\$)/g);

  const isLikelyMathToken = (token: string): boolean => {
    const core = token
      .replace(/^[([{]+/, '')
      .replace(/[)\]},.;:!?]+$/, '');

    if (!core) return false;
    if (/^[A-Za-z]+$/.test(core)) return false;
    if (/\\[a-zA-Z]+/.test(core)) return true;
    if (/^(d[xytuv]|x|y|z|t|u|v|w|n|C)$/i.test(core)) return true;
    if (/^(=|<=|>=|<|>|->|\+\/-)$/.test(core)) return true;
    if (/[\\^_=]/.test(core)) return true;
    if (/\d/.test(core) && /[A-Za-z]/.test(core)) return true;
    if (/\//.test(core) && /[A-Za-z0-9]/.test(core)) return true;
    if (/[()+\-*|]/.test(core) && /[A-Za-z0-9]/.test(core)) return true;
    return false;
  };

  const wrapCommandSequences = (segment: string): string => {
    const pieces = segment.split(/(\s+)/);
    const output: string[] = [];
    let i = 0;

    while (i < pieces.length) {
      const piece = pieces[i];
      if (!piece || /^\s+$/.test(piece)) {
        output.push(piece);
        i += 1;
        continue;
      }

      if (!/\\[a-zA-Z]+/.test(piece)) {
        output.push(piece);
        i += 1;
        continue;
      }

      let sequence = piece;
      let j = i + 1;
      while (j < pieces.length) {
        const next = pieces[j];
        if (/^\s+$/.test(next)) {
          sequence += next;
          j += 1;
          continue;
        }
        if (!isLikelyMathToken(next)) break;
        sequence += next;
        j += 1;
      }

      output.push(`$${sequence.trim()}$`);
      i = j;
    }

    return output.join('');
  };

  return segments
    .map((segment) => {
      // Keep already-delimited math segments intact.
      if (segment.startsWith('$') && segment.endsWith('$')) return segment;

      const wrappedBareCommands = segment.replace(bareCommand, (_full, cmd, partA, partB = '') => {
        const normalized = `\\${cmd}${partA}${partB}`;
        return `$${normalized}$`;
      });

      return wrapCommandSequences(wrappedBareCommands);
    })
    .join('');
};

/**
 * Safe LaTeX component that handles errors
 */
function SafeInlineMath({ math }: { math: string }) {
  const [error, setError] = useState(false);

  // Preprocess the math
  const processedMath = useMemo(() => {
    const preprocessed = preprocessLatex(math);
    return preprocessed;
  }, [math]);

  // Check for balanced delimiters
  const isValid = useMemo(() => hasBalancedDelimiters(processedMath), [processedMath]);

  if (error || !isValid) {
    if (!isValid) {
      reportLatexWarning('unbalanced-inline', math);
    }
    return (
      <span
        className="font-mono text-sm text-stamp-red/70 bg-stamp-red/5 px-1.5 py-0.5 rounded"
        title={!isValid ? 'Unbalanced delimiters' : 'Invalid LaTeX'}
      >
        ${math}$
      </span>
    );
  }

  return (
    <LatexErrorBoundary
      fallback={
        <span
          className="font-mono text-sm text-stamp-red/70 bg-stamp-red/5 px-1.5 py-0.5 rounded"
          title="Invalid LaTeX"
        >
          ${math}$
        </span>
      }
    >
      <InlineMath
        math={processedMath}
        renderError={(err) => {
          reportLatexWarning('render-inline', processedMath, err.message);
          setError(true);
          return (
            <span
              className="font-mono text-sm text-stamp-red/70 bg-stamp-red/5 px-1.5 py-0.5 rounded"
              title="Invalid LaTeX"
            >
              ${math}$
            </span>
          );
        }}
      />
    </LatexErrorBoundary>
  );
}

/**
 * Safe BlockMath component that handles errors
 */
function SafeBlockMath({ math }: { math: string }) {
  const [error, setError] = useState(false);

  // Preprocess the math
  const processedMath = useMemo(() => {
    const preprocessed = preprocessLatex(math);
    return preprocessed;
  }, [math]);

  // Check for balanced delimiters
  const isValid = useMemo(() => hasBalancedDelimiters(processedMath), [processedMath]);

  if (error || !isValid) {
    if (!isValid) {
      reportLatexWarning('unbalanced-block', math);
    }
    return (
      <div
        className="font-mono text-sm text-stamp-red/70 bg-stamp-red/5 px-2 py-1 rounded my-2"
        title={!isValid ? 'Unbalanced delimiters' : 'Invalid LaTeX'}
      >
        $${math}$$
      </div>
    );
  }

  return (
    <LatexErrorBoundary
      fallback={
        <div
          className="font-mono text-sm text-stamp-red/70 bg-stamp-red/5 px-2 py-1 rounded my-2"
          title="Invalid LaTeX"
        >
          $${math}$$
        </div>
      }
    >
      <BlockMath
        math={processedMath}
        renderError={(err) => {
          reportLatexWarning('render-block', processedMath, err.message);
          setError(true);
          return (
            <div
              className="font-mono text-sm text-stamp-red/70 bg-stamp-red/5 px-2 py-1 rounded my-2"
              title="Invalid LaTeX"
            >
              $${math}$$
            </div>
          );
        }}
      />
    </LatexErrorBoundary>
  );
}

/**
 * Split text into parts, separating LaTeX expressions
 * FIXED: Properly handles $...$ with whitespace inside
 */
const parseLatexText = (text: string): Array<{ type: 'text' | 'latex' | 'display'; content: string }> => {
  const parts: Array<{ type: 'text' | 'latex' | 'display'; content: string }> = [];
  let currentIndex = 0;

  // Match $$...$$ (display math) first, then $...$ (inline math)
  // FIXED: Allow whitespace after opening $ and before closing $
  // FIXED: Use negative lookbehind to avoid escaped dollars \$
  const regex = /\$\$\s*([\s\S]*?)\s*\$\$|(?<!\\)\$\s*([^$]+?)\s*(?<!\\)\$/g;

  let match;
  while ((match = regex.exec(text)) !== null) {
    // Add text before the match
    if (match.index > currentIndex) {
      parts.push({
        type: 'text',
        content: text.slice(currentIndex, match.index),
      });
    }

    const fullMatch = match[0];
    const displayContent = match[1];
    const inlineContent = match[2];

    // Skip if it looks like a price (e.g., $5, $10.50)
    if (isPrice(fullMatch)) {
      parts.push({
        type: 'text',
        content: fullMatch,
      });
    } else if (displayContent !== undefined) {
      parts.push({
        type: 'display',
        content: displayContent.trim(),
      });
    } else if (inlineContent !== undefined) {
      // Additional check for price-like patterns
      const trimmed = inlineContent.trim();
      if (/^\d+\.?\d*$/.test(trimmed)) {
        // It's likely a price, treat as text
        parts.push({
          type: 'text',
          content: fullMatch,
        });
      } else {
        parts.push({
          type: 'latex',
          content: inlineContent.trim(),
        });
      }
    }

    currentIndex = match.index + fullMatch.length;
  }

  // Add remaining text
  if (currentIndex < text.length) {
    parts.push({
      type: 'text',
      content: text.slice(currentIndex),
    });
  }

  return parts;
};


const LatexRenderer = React.memo(function LatexRenderer({ tex, className = '' }: LatexRendererProps) {
  if (!tex) return null;

  // Normalize literal \n to actual newlines for processing
  const normalizedTex = autoWrapBareLatexCommands(tex.replace(/\\n/g, '\n'));
  const hasLatexDelimiters = normalizedTex.includes('$');
  const parts = useMemo(
    () => (hasLatexDelimiters ? parseLatexText(normalizedTex) : []),
    [hasLatexDelimiters, normalizedTex]
  );

  // Check if the text contains LaTeX delimiters
  if (!hasLatexDelimiters) {
    return <span className={className}>{renderTextWithLineBreaks(normalizedTex)}</span>;
  }

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (part.type === 'latex') {
          return <SafeInlineMath key={index} math={part.content} />;
        }
        if (part.type === 'display') {
          // For inline renderer, display math still renders inline but with block styling
          return (
            <span key={index} className="inline-block my-2">
              <SafeBlockMath math={part.content} />
            </span>
          );
        }
        // Handle text parts with line breaks
        return <span key={index}>{renderTextWithLineBreaks(part.content)}</span>;
      })}
    </span>
  );
});

export default LatexRenderer;

// For display math (centered, larger)
export function LatexDisplay({ tex, className = '' }: LatexRendererProps) {
  if (!tex) return null;

  // Normalize literal \n to actual newlines
  const normalizedTex = autoWrapBareLatexCommands(tex.replace(/\\n/g, '\n'));
  const hasLatexDelimiters = normalizedTex.includes('$');
  const parts = useMemo(
    () => (hasLatexDelimiters ? parseLatexText(normalizedTex) : []),
    [hasLatexDelimiters, normalizedTex]
  );

  // Check if it's a block equation (wrapped in $$)
  const isBlock = normalizedTex.trim().startsWith('$$') && normalizedTex.trim().endsWith('$$');

  if (!hasLatexDelimiters) {
    // No LaTeX - just render with line breaks
    return (
      <div className={className}>
        {renderTextWithLineBreaks(normalizedTex)}
      </div>
    );
  }

  // If it's a single display math block, render with BlockMath
  if (isBlock && parts.length === 1 && parts[0].type === 'display') {
    return (
      <div className={className}>
        <SafeBlockMath math={parts[0].content} />
      </div>
    );
  }

  // Mixed content - render each part appropriately
  return (
    <div className={className}>
      {parts.map((part, index) => {
        if (part.type === 'latex') {
          return <SafeInlineMath key={index} math={part.content} />;
        }
        if (part.type === 'display') {
          return (
            <div key={index} className="my-4">
              <SafeBlockMath math={part.content} />
            </div>
          );
        }
        // Handle text parts with line breaks
        return (
          <span key={index}>
            {renderTextWithLineBreaks(part.content)}
          </span>
        );
      })}
    </div>
  );
}
