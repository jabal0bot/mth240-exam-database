import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';
import React, { useMemo, Component, type ReactNode } from 'react';
import ErrorReportButton from './ErrorReportButton';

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

const normalizeLegacyMathDelimiters = (text: string): string => {
  return text
    .replace(/(?<!\\)\\\[/g, '$$')
    .replace(/(?<!\\)\\\]/g, '$$')
    .replace(/(?<!\\)\\\(/g, '$')
    .replace(/(?<!\\)\\\)/g, '$');
};

const normalizeEscapedLineBreaks = (text: string): string => {
  // Convert escaped CRLF and LF without corrupting LaTeX commands like \neq, \nu, \nabla.
  // We preserve common n-prefixed commands and convert everything else.
  const preservedNCommands =
    '(?:eq|e|u|abla|ot(?:in)?|leq|geq|leftarrow|rightarrow|subseteq|supseteq|sim|approx|mid|parallel|vdash|infty|exists|forall|ewline)\\b';
  return text
    .replace(/\\r\\n/g, '\n')
    .replace(new RegExp(`\\\\n(?!${preservedNCommands})`, 'g'), '\n');
};

/**
 * Comprehensive fix for malformed LaTeX from database
 * Handles common corruption patterns in stored content
 */
const fixMalformedLatex = (text: string): string => {
  let fixed = text;

  // ============================================
  // FIX GROUP 1: Missing backslash on common commands
  // ============================================

  // Fix 1.1: Recover \frac that became "rac" (missing backslash)
  // Pattern: "rac{" at word boundary or after space, not preceded by backslash
  fixed = fixed.replace(/(?<!\\)\brac\s*\{/g, '\\frac{');

  // Fix 1.2: Fix " rac{" with leading space
  fixed = fixed.replace(/\srac\s*\{/g, ' \\frac{');

  // Fix 1.3: Fix broken sqrt commands
  fixed = fixed.replace(/(?<!\\)\bsqrt\s*\{/g, '\\sqrt{');

  // Fix 1.4: Fix broken sqrt without brace (e.g., "sqrt x" -> "\sqrt{x}")
  fixed = fixed.replace(/(?<!\\)\bsqrt\s+([a-zA-Z0-9])/g, '\\sqrt{$1');

  // Fix 1.5: Fix broken int commands
  fixed = fixed.replace(/(?<!\\)\bint\s+([a-zA-Z])/g, '\\int $1');

  // Fix 1.6: Fix lim without backslash
  fixed = fixed.replace(/(?<!\\)\blim_/g, '\\lim_');
  fixed = fixed.replace(/(?<!\\)\blim\s*\{/g, '\\lim{');

  // Fix 1.7: Fix sum and prod without backslash
  fixed = fixed.replace(/(?<!\\)\bsum_/g, '\\sum_');
  fixed = fixed.replace(/(?<!\\)\bprod_/g, '\\prod_');

  // ============================================
  // FIX GROUP 2: Trig and log functions without backslash
  // ============================================

  // Fix 2.1: Fix sin, cos, tan, etc. without backslash
  const trigFuncs = ['sin', 'cos', 'tan', 'sec', 'csc', 'cot'];
  trigFuncs.forEach(func => {
    // Match if not preceded by backslash and followed by ( or space then (
    const regex = new RegExp(`(?<!\\\\)\\b${func}(?=\\s*\\()`, 'g');
    fixed = fixed.replace(regex, `\\${func}`);
  });

  // Fix 2.2: Fix ln and log without backslash
  const logFuncs = ['ln', 'log', 'exp'];
  logFuncs.forEach(func => {
    const regex = new RegExp(`(?<!\\\\)\\b${func}(?=\\s*\\()`, 'g');
    fixed = fixed.replace(regex, `\\${func}`);
  });

  // Fix 2.3: Fix inverse trig functions
  const inverseTrig = ['arcsin', 'arccos', 'arctan'];
  inverseTrig.forEach(func => {
    const regex = new RegExp(`(?<!\\\\)\\b${func}(?=\\s*\\()`, 'g');
    fixed = fixed.replace(regex, `\\${func}`);
  });

  // ============================================
  // FIX GROUP 3: Double-escaped backslashes from JSON serialization
  // ============================================

  // Fix 3.1: \\frac -> \frac, \\sqrt -> \sqrt, etc.
  // But preserve \\\\ which should become \
  fixed = fixed.replace(/\\\\([a-zA-Z]+)/g, '\\$1');

  // Fix 3.2: Handle triple backslash cases
  fixed = fixed.replace(/\\\\\\([a-zA-Z]+)/g, '\\\\$1');

  // ============================================
  // FIX GROUP 4: Text-math concatenation issues
  // ============================================

  // Fix 4.1: Handle concatenated text-math like "dx—Useu−sub" or "dx—Directintegration"
  // Split these with proper spacing and math delimiters
  fixed = fixed.replace(/(dx|dy|du|dt|d\\theta)\s*[—\-]\s*(Use|Direct|Apply|Try)/g, '$1` — $2');

  // Fix 4.2: Fix "dxUse" -> "dx Use" (missing space after differential)
  fixed = fixed.replace(/\b(dx|dy|du|dt|d\\theta)([A-Z])/g, '$1 $2');

  // Fix 4.3: Handle "—" (em-dash) used as separator in explanations
  fixed = fixed.replace(/\s*—\s*/g, ' — ');

  // Fix 4.4: Fix concatenated words like "Useusubstitution" -> "Use u-substitution"
  fixed = fixed.replace(/Useu\-?sub/gi, 'Use u-sub');
  fixed = fixed.replace(/u\-?substitution/gi, 'u-substitution');

  // Fix 4.5: Fix "letu" -> "let u", "forx" -> "for x"
  fixed = fixed.replace(/\blet([a-z])\b/gi, 'let $1');
  fixed = fixed.replace(/\bfor([a-z])\b/gi, 'for $1');
  fixed = fixed.replace(/\bwhere([a-z])\b/gi, 'where $1');

  // ============================================
  // FIX GROUP 5: Missing closing braces in \text{...} blocks
  // ============================================

  // Fix 5.1: Find \text{...} blocks and ensure they have closing braces
  // Count opening and closing braces within the text block
  fixed = fixed.replace(/\\text\{([^{}]*)$/g, (match, content) => {
    // Count braces in the content
    const openCount = (content.match(/\{/g) || []).length;
    const closeCount = (content.match(/\}/g) || []).length;
    const neededCloses = openCount - closeCount + 1; // +1 for the opening brace of \text{
    return `\\text{${content}${'}'.repeat(Math.max(1, neededCloses))}`;
  });

  // Fix 5.2: Handle nested braces in \text blocks that are unbalanced
  fixed = fixed.replace(/\\text\{([^{}]*)\}([^}]*?)(?=\\|$|\s\$)/g, (match, content, after) => {
    // If there's an extra closing brace that should be inside
    const openCount = (content.match(/\{/g) || []).length;
    const closeCount = (content.match(/\}/g) || []).length;
    if (openCount > closeCount) {
      return `\\text{${content}${'}'.repeat(openCount - closeCount)}}${after}`;
    }
    return match;
  });

  // ============================================
  // FIX GROUP 6: Raw math delimiter recovery
  // ============================================

  // Fix 6.1: When literal "$...$" is showing (escaped dollars)
  // Pattern: text contains "\$...\$" which should be active math delimiters
  fixed = fixed.replace(/\\\$([^$]+?)\\\$/g, '$$$1$$');

  // Fix 6.2: When display math "$$...$$" is escaped
  fixed = fixed.replace(/\\\$\\\$([\s\S]*?)\\\$\\\$/g, '$$$$$1$$$$');

  // Fix 6.3: Wrap bare math fragments that lost their delimiters
  // Common integral fragments like "int x^2 dx"
  fixed = fixed.replace(/\b(int\s+\w+\s*dx)\b/g, '$$$1$$');

  // Fix 6.4: Detect standalone LaTeX commands without delimiters and wrap them
  // e.g., "frac{1}{2}" at start of string or after space
  fixed = fixed.replace(/(?:^|\s)(frac\{[^{}]+\}\{[^{}]+\})/g, ' $\\$1$$');

  // ============================================
  // FIX GROUP 7: Common spacing and formatting issues
  // ============================================

  // Fix 7.1: Multiple consecutive spaces in math context
  fixed = fixed.replace(/\$\s+/g, '$');
  fixed = fixed.replace(/\s+\$/g, '$');

  // Fix 7.2: Missing space after comma in math
  fixed = fixed.replace(/\$,([^\s])/g, ', $1');

  // Fix 7.3: Fix "\ " (backslash space) that should be just space outside math
  fixed = fixed.replace(/(?<!\$)\s*\\\s+(?!\$)/g, ' ');

  // ============================================
  // FIX GROUP 8: Greek letters without backslash
  // ============================================

  const greekLetters = ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta', 'eta',
    'theta', 'iota', 'kappa', 'lambda', 'mu', 'nu', 'xi', 'pi', 'rho', 'sigma',
    'tau', 'upsilon', 'phi', 'chi', 'psi', 'omega', 'Gamma', 'Delta', 'Theta',
    'Lambda', 'Xi', 'Pi', 'Sigma', 'Upsilon', 'Phi', 'Psi', 'Omega'];

  greekLetters.forEach(letter => {
    // Only match if not preceded by backslash and followed by word boundary
    const regex = new RegExp(`(?<!\\\\)\\b${letter}\\b`, 'g');
    fixed = fixed.replace(regex, `\\${letter}`);
  });

  // ============================================
  // FIX GROUP 9: Common derivative and prime notation
  // ============================================

  // Fix 9.1: f'(x) without proper formatting
  fixed = fixed.replace(/([a-zA-Z])'\(([a-zA-Z])\)/g, '$1\\'($2)');

  // Fix 9.2: Multiple primes
  fixed = fixed.replace(/([a-zA-Z])''+/g, (match, letter) => {
    const primes = match.slice(1);
    return `${letter}^{${primes}}`;
  });

  return fixed;
};

interface LatexRendererProps {
  tex?: string;
  latex?: string;
  mode?: 'inline' | 'display';
  className?: string;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

/**
 * Error boundary to catch KaTeX rendering errors
 */
class LatexErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.warn('[LaTeX Error Boundary] KaTeX rendering error:', error.message, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const TEXT_PLACEHOLDER_PREFIX = '__LATEX_TEXT_';
const TEXT_PLACEHOLDER_SUFFIX = '__';

function findMatchingBrace(tex: string, start: number): number | null {
  if (tex[start] !== '{') return null;
  let depth = 0;
  for (let i = start; i < tex.length; i++) {
    const c = tex[i];
    const prev = i > 0 ? tex[i - 1] : '';
    if (c === '{' && prev !== '\\') depth += 1;
    if (c === '}' && prev !== '\\') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return null;
}

function maskTextBlocks(tex: string): { masked: string; placeholders: string[] } {
  const placeholders: string[] = [];
  let masked = '';
  let i = 0;
  while (i < tex.length) {
    const rest = tex.slice(i);
    const textMatch = rest.match(/^\\text\s*\{/);
    if (textMatch) {
      const openIdx = i + textMatch[0].length - 1;
      const closeIdx = findMatchingBrace(tex, openIdx);
      if (closeIdx === null) {
        masked += rest.slice(0, textMatch[0].length);
        i += textMatch[0].length;
        continue;
      }
      const fullBlock = tex.slice(i, closeIdx + 1);
      placeholders.push(fullBlock);
      masked += TEXT_PLACEHOLDER_PREFIX + (placeholders.length - 1) + TEXT_PLACEHOLDER_SUFFIX;
      i = closeIdx + 1;
      continue;
    }
    masked += tex[i];
    i += 1;
  }
  return { masked, placeholders };
}

function restoreTextBlocks(masked: string, placeholders: string[]): string {
  let out = masked;
  placeholders.forEach((p, idx) => {
    out = out.replace(TEXT_PLACEHOLDER_PREFIX + idx + TEXT_PLACEHOLDER_SUFFIX, p);
  });
  return out;
}

/**
 * Preprocess LaTeX to fix common calculus notation issues
 */
const preprocessLatex = (tex: string): string => {
  let processed = tex;
  try {
  // Step 1: Fix malformed LaTeX from database (missing backslashes, etc.)
  processed = fixMalformedLatex(processed);

  // Step 2: Recover common malformed JSON escapes:
  // - `\\command` persisted into content where `\command` was intended
  // - single-escaped command fragments that became control chars (\f, \t, ...)
  processed = processed
    .replace(/\f/g, '\\f')
    .replace(/\t/g, '\\t')
    .replace(/\r/g, '\\r')
    .replace(/\v/g, '\\v')
    .replace(/\\\\([A-Za-z]+)/g, '\\$1');

  const { masked, placeholders } = maskTextBlocks(processed);
  processed = masked;

  const mathFunctions = [
    'sin', 'cos', 'tan', 'sec', 'csc', 'cot',
    'ln', 'log', 'exp', 'sinh', 'cosh', 'tanh',
    'arcsin', 'arccos', 'arctan', 'sin^{-1}', 'cos^{-1}', 'tan^{-1}',
    'int', 'frac', 'lim', 'sum', 'prod', 'sqrt'
  ];

  mathFunctions.forEach(func => {
    const regex = new RegExp(`(?<!\\\\)\\b${func}\\b`, 'g');
    processed = processed.replace(regex, `\\${func}`);
  });

  processed = restoreTextBlocks(processed, placeholders);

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
    console.warn('[LaTeX Preprocess] LaTeX preprocessing failed, using raw expression:', error);
    return tex;
  }
};

const coerceLatexInput = (value: unknown): string => {
  if (typeof value === 'string') return value;
  if (value === null || value === undefined) return '';
  try {
    return String(value);
  } catch {
    return '';
  }
};

/**
 * Validate LaTeX has balanced braces.
 * Parentheses/brackets are intentionally ignored because interval notation
 * like [1, \infty) is valid math and should not be rejected early.
 */
const hasBalancedDelimiters = (tex: string): boolean => {
  let braceDepth = 0;

  // Skip escaped characters (only single backslash escapes; \\ does not escape next char)
  for (let i = 0; i < tex.length; i++) {
    const char = tex[i];
    const prevChar = i > 0 ? tex[i - 1] : '';
    const prevPrevChar = i > 1 ? tex[i - 2] : '';

    if (prevChar === '\\' && prevPrevChar !== '\\') continue;

    if (char === '{') {
      braceDepth += 1;
    } else if (char === '}') {
      if (braceDepth === 0) return false;
      braceDepth -= 1;
    }
  }

  return braceDepth === 0;
};

/**
 * Check if text is a standalone price/amount (not LaTeX)
 */
const isPrice = (text: string): boolean => {
  // Patterns like $5, $10.50, $1,000
  return /^\$\d{1,3}(,\d{3})*(\.\d{2})?$/.test(text) || /^\$\d+\.?\d*$/.test(text);
};

/**
 * Wrap bare LaTeX commands with inline math delimiters when users/content
 * forget the surrounding $...$.
 * Uses a command-aware parser so nested braces don't get split into invalid fragments.
 */
const autoWrapBareLatexCommands = (text: string): string => {
  const wrapCommands = new Set([
    'sqrt', 'frac', 'int', 'lim', 'sum', 'prod', 'partial',
    'alpha', 'beta', 'theta', 'pi', 'gamma', 'delta', 'epsilon', 'zeta', 'eta',
    'iota', 'kappa', 'lambda', 'mu', 'nu', 'xi', 'omicron', 'rho', 'sigma',
    'tau', 'upsilon', 'phi', 'chi', 'psi', 'omega', 'infty', 'pm', 'cdot',
    'times', 'div', 'leq', 'geq', 'neq', 'approx', 'sim', 'propto', 'big',
    'Big', 'bigg', 'Bigg',
  ]);

  // Preserve both display ($$...$$) and inline ($...$) regions so we only auto-wrap
  // truly bare command fragments outside explicit math delimiters.
  const segments = text.split(/((?<!\\)\$\$[\s\S]*?(?<!\\)\$\$|(?<!\\)\$[^$]*(?<!\\)\$)/g);

  const consumeWhitespace = (segment: string, start: number): number => {
    let cursor = start;
    while (cursor < segment.length && /\s/.test(segment[cursor])) cursor += 1;
    return cursor;
  };

  const consumeBalancedGroup = (
    segment: string,
    start: number,
    openChar: string,
    closeChar: string
  ): number | null => {
    if (segment[start] !== openChar) return null;
    let depth = 0;

    for (let i = start; i < segment.length; i += 1) {
      const char = segment[i];
      const prev = i > start ? segment[i - 1] : '';

      if (char === openChar && prev !== '\\') depth += 1;
      if (char === closeChar && prev !== '\\') {
        depth -= 1;
        if (depth === 0) return i + 1;
      }
    }

    return null;
  };

  const consumeScript = (segment: string, start: number): number | null => {
    if (segment[start] !== '_' && segment[start] !== '^') return null;

    let cursor = consumeWhitespace(segment, start + 1);
    if (cursor >= segment.length) return null;

    const next = segment[cursor];
    if (next === '{') return consumeBalancedGroup(segment, cursor, '{', '}');
    if (next === '[') return consumeBalancedGroup(segment, cursor, '[', ']');
    if (next === '(') return consumeBalancedGroup(segment, cursor, '(', ')');

    if (next === '\\') {
      if (segment[cursor + 1] === ',') return cursor + 2;
      cursor += 1;
      while (cursor < segment.length && /[A-Za-z]/.test(segment[cursor])) cursor += 1;
      return cursor;
    }

    if (/[A-Za-z0-9]/.test(next)) return cursor + 1;
    return null;
  };

  const consumeCommandExpression = (segment: string, commandName: string, commandEnd: number): number | null => {
    let cursor = commandEnd;

    if (commandName === 'frac') {
      cursor = consumeWhitespace(segment, cursor);
      const firstArgEnd = consumeBalancedGroup(segment, cursor, '{', '}');
      if (firstArgEnd === null) return null;

      cursor = consumeWhitespace(segment, firstArgEnd);
      const secondArgEnd = consumeBalancedGroup(segment, cursor, '{', '}');
      if (secondArgEnd === null) return null;
      cursor = secondArgEnd;
    } else if (commandName === 'sqrt') {
      cursor = consumeWhitespace(segment, cursor);
      if (segment[cursor] === '[') {
        const optionEnd = consumeBalancedGroup(segment, cursor, '[', ']');
        if (optionEnd === null) return null;
        cursor = consumeWhitespace(segment, optionEnd);
      }

      const radicandEnd = consumeBalancedGroup(segment, cursor, '{', '}');
      if (radicandEnd === null) return null;
      cursor = radicandEnd;
    }

    while (cursor < segment.length) {
      const nextCursor = consumeWhitespace(segment, cursor);
      const scriptEnd = consumeScript(segment, nextCursor);
      if (scriptEnd !== null) {
        cursor = scriptEnd;
        continue;
      }

      if (segment[nextCursor] === '{') {
        const groupEnd = consumeBalancedGroup(segment, nextCursor, '{', '}');
        if (groupEnd !== null) {
          cursor = groupEnd;
          continue;
        }
      }

      break;
    }

    return cursor;
  };

  const wrapCommandsInSegment = (segment: string): string => {
    let cursor = 0;
    let output = '';

    while (cursor < segment.length) {
      if (segment[cursor] !== '\\') {
        output += segment[cursor];
        cursor += 1;
        continue;
      }

      const commandStart = cursor;
      let nameCursor = cursor + 1;

      while (nameCursor < segment.length && /[A-Za-z]/.test(segment[nameCursor])) {
        nameCursor += 1;
      }

      if (nameCursor === cursor + 1) {
        output += segment[cursor];
        cursor += 1;
        continue;
      }

      const commandName = segment.slice(cursor + 1, nameCursor);
      if (!wrapCommands.has(commandName)) {
        output += segment.slice(commandStart, nameCursor);
        cursor = nameCursor;
        continue;
      }

      const commandExpressionEnd = consumeCommandExpression(segment, commandName, nameCursor);
      if (commandExpressionEnd === null) {
        output += segment.slice(commandStart, nameCursor);
        cursor = nameCursor;
        continue;
      }

      const commandExpression = segment.slice(commandStart, commandExpressionEnd).trim();
      output += commandExpression ? `$${commandExpression}$` : segment.slice(commandStart, commandExpressionEnd);
      cursor = commandExpressionEnd;
    }

    return output;
  };

  return segments
    .map((segment) => {
      // Keep already-delimited math segments intact.
      if (segment.startsWith('$') && segment.endsWith('$')) return segment;
      return wrapCommandsInSegment(segment);
    })
    .join('');
};

/**
 * Styled fallback component for LaTeX render errors
 */
interface LatexErrorFallbackProps {
  math: string;
  displayMode?: boolean;
  errorMessage?: string;
  errorType?: 'delimiter' | 'render' | 'unknown';
}

function LatexErrorFallback({ math, displayMode = false, errorMessage = 'Invalid LaTeX', errorType = 'unknown' }: LatexErrorFallbackProps) {
  const baseClasses = displayMode
    ? 'font-mono text-sm text-stamp-red/80 bg-stamp-red/5 px-3 py-2 rounded my-2 border border-stamp-red/20'
    : 'font-mono text-sm text-stamp-red/80 bg-stamp-red/5 px-1.5 py-0.5 rounded border border-stamp-red/20';

  const displayMath = displayMode ? `$$${math}$$` : `$${math}$`;

  return (
    <span className={`inline-flex items-center gap-1.5 group ${displayMode ? 'block w-full' : ''}`}>
      <span
        className="font-mono text-[10px] uppercase tracking-widest text-stamp-red/80"
        data-testid="math-render-fallback"
      >
        Render issue
      </span>
      <code
        className={baseClasses}
        title={`${errorType === 'delimiter' ? 'Unbalanced delimiters' : errorMessage}`}
      >
        {displayMath}
      </code>
      <ErrorReportButton
        content={math}
        error={errorMessage}
        context={`LatexRenderer${displayMode ? ' (Display)' : ' (Inline)'}`}
      />
    </span>
  );
}

/**
 * Safe LaTeX component that handles errors with graceful degradation
 */
function SafeInlineMath({ math }: { math: string }) {
  // Preprocess the math
  const processedMath = useMemo(() => {
    const preprocessed = preprocessLatex(math);
    return preprocessed;
  }, [math]);

  // Check for balanced delimiters
  const isValid = useMemo(() => hasBalancedDelimiters(processedMath), [processedMath]);

  if (!isValid) {
    return (
      <LatexErrorFallback
        math={math}
        displayMode={false}
        errorMessage="Unbalanced delimiters in LaTeX expression"
        errorType="delimiter"
      />
    );
  }

  return (
    <LatexErrorBoundary
      fallback={
        <LatexErrorFallback
          math={math}
          displayMode={false}
          errorMessage="KaTeX rendering failed"
          errorType="render"
        />
      }
    >
      <InlineMath
        math={processedMath}
        settings={{ strict: false, trust: false }}
        renderError={(err: Error) => {
          const errorMsg = err instanceof Error ? err.message : String(err);
          console.warn('[KaTeX Inline] Render error:', errorMsg, 'for:', processedMath);
          return (
            <LatexErrorFallback
              math={math}
              displayMode={false}
              errorMessage={errorMsg}
              errorType="render"
            />
          );
        }}
      />
    </LatexErrorBoundary>
  );
}

/**
 * Safe BlockMath component that handles errors with graceful degradation
 */
function SafeBlockMath({ math }: { math: string }) {
  // Preprocess the math
  const processedMath = useMemo(() => {
    const preprocessed = preprocessLatex(math);
    return preprocessed;
  }, [math]);

  // Check for balanced delimiters
  const isValid = useMemo(() => hasBalancedDelimiters(processedMath), [processedMath]);

  if (!isValid) {
    return (
      <LatexErrorFallback
        math={math}
        displayMode={true}
        errorMessage="Unbalanced delimiters in LaTeX expression"
        errorType="delimiter"
      />
    );
  }

  return (
    <LatexErrorBoundary
      fallback={
        <LatexErrorFallback
          math={math}
          displayMode={true}
          errorMessage="KaTeX rendering failed"
          errorType="render"
        />
      }
    >
      <BlockMath
        math={processedMath}
        settings={{ strict: false, trust: false }}
        renderError={(err: Error) => {
          const errorMsg = err instanceof Error ? err.message : String(err);
          console.warn('[KaTeX Block] Render error:', errorMsg, 'for:', processedMath);
          return (
            <LatexErrorFallback
              math={math}
              displayMode={true}
              errorMessage={errorMsg}
              errorType="render"
            />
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

const safeParseLatexText = (text: string): Array<{ type: 'text' | 'latex' | 'display'; content: string }> => {
  try {
    return parseLatexText(text);
  } catch (error) {
    console.warn('[LaTeX Parser] Failed to parse content, falling back to raw text:', error);
    return [{ type: 'text', content: text }];
  }
};

const looksLikeStandaloneLatex = (text: string): boolean => {
  const trimmed = text.trim();
  if (!trimmed.startsWith('\\')) return false;

  // Ignore plain prose inside \text{...} when deciding if this is math-first content.
  const withoutTextBlocks = trimmed.replace(/\\text\{[^{}]*\}/g, '');
  return !/(?<!\\)\b[a-zA-Z]{3,}\b/.test(withoutTextBlocks);
};

const countUnescapedDollars = (text: string): number => {
  let count = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] !== '$') continue;
    const prev = i > 0 ? text[i - 1] : '';
    const prevPrev = i > 1 ? text[i - 2] : '';
    if (prev === '\\' && prevPrev !== '\\') continue;
    count += 1;
  }
  return count;
};

const repairMalformedStandaloneMath = (text: string, mode: 'inline' | 'display'): string => {
  const trimmed = text.trim();
  if (!trimmed.includes('$')) return text;

  const dollarCount = countUnescapedDollars(trimmed);
  if (dollarCount % 2 === 0) return text;

  const cleaned = trimmed.replace(/(?<!\\)\$/g, '').trim();
  if (!cleaned || !looksLikeStandaloneLatex(cleaned)) return text;
  return mode === 'display' ? `$$${cleaned}$$` : `$${cleaned}$`;
};


const LatexRenderer = React.memo(function LatexRenderer({ tex, latex, mode = 'inline', className = '' }: LatexRendererProps) {
  const sourceTex = coerceLatexInput(latex ?? tex ?? '');
  const preparedTex = normalizeLegacyMathDelimiters(normalizeEscapedLineBreaks(sourceTex));
  const preNormalizedTex = preparedTex.includes('$')
    ? autoWrapBareLatexCommands(preparedTex)
    : looksLikeStandaloneLatex(preparedTex)
      ? `$${preparedTex.trim()}$`
      : autoWrapBareLatexCommands(preparedTex);
  const normalizedTex = repairMalformedStandaloneMath(preNormalizedTex, 'inline');
  const { renderableTex, parts } = useMemo(() => {
    let nextTex = normalizedTex;
    let parsed = safeParseLatexText(nextTex);
    const hasMathParts = parsed.some((part) => part.type !== 'text');

    if (nextTex.includes('$') && !hasMathParts) {
      const cleaned = nextTex.replace(/(?<!\\)\$/g, '').trim();
      if (looksLikeStandaloneLatex(cleaned)) {
        nextTex = `$${cleaned}$`;
        parsed = safeParseLatexText(nextTex);
      }
    }

    return { renderableTex: nextTex, parts: parsed };
  }, [normalizedTex]);
  const hasLatexDelimiters = renderableTex.includes('$');
  if (!sourceTex) return null;
  if (mode === 'display') {
    return <LatexDisplay tex={sourceTex} className={className} />;
  }

  // Check if the text contains LaTeX delimiters
  if (!hasLatexDelimiters) {
    return <span className={className}>{renderTextWithLineBreaks(normalizedTex)}</span>;
  }

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (part.type === 'latex') {
          // Each LaTeX segment is wrapped in its own error boundary
          // so one failure doesn't break the entire content
          return (
            <LatexErrorBoundary
              key={index}
              fallback={
                <LatexErrorFallback
                  math={part.content}
                  displayMode={false}
                  errorMessage="Segment render failed"
                />
              }
            >
              <SafeInlineMath math={part.content} />
            </LatexErrorBoundary>
          );
        }
        if (part.type === 'display') {
          // For inline renderer, display math still renders inline but with block styling
          return (
            <span key={index} className="inline-block my-2">
              <LatexErrorBoundary
                key={index}
                fallback={
                  <LatexErrorFallback
                    math={part.content}
                    displayMode={true}
                    errorMessage="Display math render failed"
                  />
                }
              >
                <SafeBlockMath math={part.content} />
              </LatexErrorBoundary>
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
export { hasBalancedDelimiters, parseLatexText };

// For display math (centered, larger)
export function LatexDisplay({ tex, latex, className = '' }: LatexRendererProps) {
  const sourceTex = coerceLatexInput(latex ?? tex ?? '');
  const preparedTex = normalizeLegacyMathDelimiters(normalizeEscapedLineBreaks(sourceTex));
  const preNormalizedTex = preparedTex.includes('$')
    ? autoWrapBareLatexCommands(preparedTex)
    : looksLikeStandaloneLatex(preparedTex)
      ? `$$${preparedTex.trim()}$$`
      : autoWrapBareLatexCommands(preparedTex);
  const normalizedTex = repairMalformedStandaloneMath(preNormalizedTex, 'display');
  const { renderableTex, parts } = useMemo(() => {
    let nextTex = normalizedTex;
    let parsed = safeParseLatexText(nextTex);
    const hasMathParts = parsed.some((part) => part.type !== 'text');

    if (nextTex.includes('$') && !hasMathParts) {
      const cleaned = nextTex.replace(/(?<!\\)\$/g, '').trim();
      if (looksLikeStandaloneLatex(cleaned)) {
        nextTex = `$$${cleaned}$$`;
        parsed = safeParseLatexText(nextTex);
      }
    }

    return { renderableTex: nextTex, parts: parsed };
  }, [normalizedTex]);
  const hasLatexDelimiters = renderableTex.includes('$');
  if (!sourceTex) return null;

  // Check if it's a block equation (wrapped in $$)
  const isBlock = renderableTex.trim().startsWith('$$') && renderableTex.trim().endsWith('$$');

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
        <LatexErrorBoundary
          fallback={
            <LatexErrorFallback
              math={parts[0].content}
              displayMode={true}
              errorMessage="Block render failed"
            />
          }
        >
          <SafeBlockMath math={parts[0].content} />
        </LatexErrorBoundary>
      </div>
    );
  }

  // Mixed content - render each part appropriately with individual error boundaries
  return (
    <div className={className}>
      {parts.map((part, index) => {
        if (part.type === 'latex') {
          return (
            <LatexErrorBoundary
              key={index}
              fallback={
                <LatexErrorFallback
                  math={part.content}
                  displayMode={false}
                  errorMessage="Inline segment render failed"
                />
              }
            >
              <SafeInlineMath math={part.content} />
            </LatexErrorBoundary>
          );
        }
        if (part.type === 'display') {
          return (
            <div key={index} className="my-4">
              <LatexErrorBoundary
                key={index}
                fallback={
                  <LatexErrorFallback
                    math={part.content}
                    displayMode={true}
                    errorMessage="Display segment render failed"
                  />
                }
              >
                <SafeBlockMath math={part.content} />
              </LatexErrorBoundary>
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
