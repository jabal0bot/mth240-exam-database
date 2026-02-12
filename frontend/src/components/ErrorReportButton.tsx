import { useState } from 'react';
import { AlertCircle, X, Send, Copy, Check } from 'lucide-react';

interface ErrorReportButtonProps {
  content: string;
  error: string;
  context?: string;
}

/**
 * Error report button component for LaTeX rendering failures.
 * Opens a modal with error details that can be copied or reported.
 */
export default function ErrorReportButton({ content, error, context = 'LaTeX Renderer' }: ErrorReportButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const reportText = generateReportText();
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Failed to copy to clipboard:', err);
    }
  };

  const generateReportText = (): string => {
    return `[LaTeX Error Report]
Component: ${context}
Failed Content: ${content}
Error Message: ${error}
Page URL: ${window.location.href}
Timestamp: ${new Date().toISOString()}`;
  };

  const handleSendReport = () => {
    // In development, log to console
    if (import.meta.env.DEV) {
      console.group('LaTeX Error Report');
      console.log('Component:', context);
      console.log('Content:', content);
      console.log('Error:', error);
      console.log('URL:', window.location.href);
      console.groupEnd();
    }

    // In production, could send to analytics service
    // Example: analytics.track('latex_render_error', { content, error, context });

    // Close modal after sending
    setIsOpen(false);
  };

  return (
    <>
      {/* Warning icon button */}
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center justify-center ml-1.5 p-0.5 rounded hover:bg-stamp-red/20 transition-colors"
        title="Report LaTeX rendering issue"
        aria-label="Report LaTeX rendering issue"
      >
        <AlertCircle className="w-3.5 h-3.5 text-stamp-red" strokeWidth={2} />
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-black/50">
          <div className="bg-paper-cream rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-blueprint-navy/10">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-stamp-red" strokeWidth={2} />
                <h3 className="font-serif font-semibold text-ink-black text-base">
                  LaTeX Rendering Issue
                </h3>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded hover:bg-blueprint-navy/10 transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4 text-pencil-gray" strokeWidth={2} />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-4 overflow-y-auto max-h-[60vh]">
              <p className="font-sans text-sm text-pencil-gray">
                There was a problem rendering this mathematical expression. You can help us fix it by reporting this issue.
              </p>

              {/* Error details */}
              <div className="space-y-2">
                <label className="font-condensed text-xs uppercase tracking-wider text-blueprint-navy">
                  Failed Expression
                </label>
                <code className="block p-3 bg-paper-aged rounded font-mono text-sm text-ink-black break-all">
                  {content}
                </code>
              </div>

              <div className="space-y-2">
                <label className="font-condensed text-xs uppercase tracking-wider text-blueprint-navy">
                  Error Details
                </label>
                <code className="block p-3 bg-stamp-red/5 rounded font-mono text-sm text-stamp-red break-all">
                  {error}
                </code>
              </div>

              {import.meta.env.DEV && (
                <div className="p-3 bg-highlighter-yellow/20 rounded border border-highlighter-yellow/30">
                  <p className="font-sans text-xs text-blueprint-navy">
                    <strong>Development Mode:</strong> Error details have been logged to the console.
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-blueprint-navy/10 bg-paper-aged/30">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded font-condensed text-xs uppercase tracking-wider text-blueprint-navy hover:bg-blueprint-navy/10 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" strokeWidth={2} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" strokeWidth={2} />
                    Copy
                  </>
                )}
              </button>
              <button
                onClick={handleSendReport}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blueprint-navy text-paper-cream rounded font-condensed text-xs uppercase tracking-wider hover:bg-blueprint-navy/90 transition-colors"
              >
                <Send className="w-3.5 h-3.5" strokeWidth={2} />
                Report Issue
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
