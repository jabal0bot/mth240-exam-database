import { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

/**
 * ArchiveErrorBoundary - Error boundary for CourseArchive page
 *
 * Catches JavaScript errors in child components and displays a
 * user-friendly error message with retry functionality.
 *
 * Engineering Library aesthetic:
 * - stamp-red accents for error state
 * - paper-cream background
 * - Blueprint navy for action buttons
 */

interface ArchiveErrorBoundaryProps {
  children: ReactNode;
  onRetry?: () => void;
  fallback?: ReactNode;
}

interface ArchiveErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: string;
}

export class ArchiveErrorBoundary extends Component<
  ArchiveErrorBoundaryProps,
  ArchiveErrorBoundaryState
> {
  constructor(props: ArchiveErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: '',
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ArchiveErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    // Log error details for debugging
    console.error('ArchiveErrorBoundary caught an error:', error, errorInfo);
    this.setState({
      errorInfo: errorInfo.componentStack || '',
    });

    // Could send to error reporting service here
    // reportError(error, errorInfo);
  }

  handleRetry = (): void => {
    const { onRetry } = this.props;

    // Reset error state
    this.setState({
      hasError: false,
      error: null,
      errorInfo: '',
    });

    // Call optional retry callback
    if (onRetry) {
      onRetry();
    }
  };

  render(): ReactNode {
    const { hasError, error } = this.state;
    const { children, fallback } = this.props;

    if (hasError) {
      // Custom fallback UI if provided
      if (fallback) {
        return fallback;
      }

      // Default error UI with Engineering Library aesthetic
      return (
        <div className="p-8 lg:p-12">
          <div className="index-card p-8 max-w-2xl mx-auto">
            <div className="flex flex-col items-center text-center">
              {/* Error stamp - rotated red stamp aesthetic */}
              <div className="exam-stamp-red mb-6">Error</div>

              {/* Alert icon */}
              <div className="w-16 h-16 bg-stamp-red/10 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle
                  className="w-8 h-8 text-stamp-red"
                  strokeWidth={1.5}
                />
              </div>

              {/* Error title */}
              <h3 className="font-serif font-semibold text-ink-black text-xl mb-2">
                Failed to load content
              </h3>

              {/* Error message */}
              <p className="font-sans text-pencil-gray text-sm max-w-md mb-2">
                We encountered an error while loading the archive. This might be
                a temporary issue.
              </p>

              {/* Technical error details: only in dev / for admins */}
              {error && import.meta.env.DEV && (
                <div className="w-full max-w-md mb-6 p-3 bg-paper-cream border border-pencil-gray/20 rounded">
                  <p className="font-mono text-xs text-pencil-gray/70 break-all">
                    {error.message}
                  </p>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={this.handleRetry}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest hover:bg-highlighter-yellow hover:text-blueprint-navy transition-colors"
                >
                  <RefreshCw className="w-4 h-4" strokeWidth={1.5} />
                  Try Again
                </button>

                <button
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 border border-blueprint-navy text-blueprint-navy font-condensed text-xs uppercase tracking-widest hover:bg-blueprint-navy hover:text-paper-cream transition-colors"
                >
                  Reload Page
                </button>
              </div>

              {/* Help text */}
              <p className="font-sans text-pencil-gray/60 text-xs mt-6">
                If the problem persists, please try refreshing the page or
                contact support.
              </p>
            </div>
          </div>
        </div>
      );
    }

    return children;
  }
}

/**
 * ArchiveErrorFallback - Standalone error display component
 *
 * Can be used outside of error boundaries for manual error states
 */
interface ArchiveErrorFallbackProps {
  error?: Error | string;
  onRetry?: () => void;
  title?: string;
  message?: string;
}

export function ArchiveErrorFallback({
  error,
  onRetry,
  title = 'Failed to load content',
  message = 'We encountered an error while loading the archive. This might be a temporary issue.',
}: ArchiveErrorFallbackProps): React.ReactElement {
  const errorMessage = typeof error === 'string' ? error : error?.message;
  const showTechnicalDetails = import.meta.env.DEV && errorMessage;

  return (
    <div className="index-card p-8 max-w-2xl mx-auto">
      <div className="flex flex-col items-center text-center">
        {/* Error stamp */}
        <div className="exam-stamp-red mb-6">Error</div>

        {/* Alert icon */}
        <div className="w-16 h-16 bg-stamp-red/10 rounded-full flex items-center justify-center mb-4">
          <AlertTriangle className="w-8 h-8 text-stamp-red" strokeWidth={1.5} />
        </div>

        {/* Error title */}
        <h3 className="font-serif font-semibold text-ink-black text-xl mb-2">
          {title}
        </h3>

        {/* Error message */}
        <p className="font-sans text-pencil-gray text-sm max-w-md mb-2">
          {message}
        </p>

        {/* Technical error details: only in dev */}
        {showTechnicalDetails && (
          <div className="w-full max-w-md mb-6 p-3 bg-paper-cream border border-pencil-gray/20 rounded">
            <p className="font-mono text-xs text-pencil-gray/70 break-all">
              {errorMessage}
            </p>
          </div>
        )}

        {/* Action buttons */}
        {onRetry && (
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onRetry}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest hover:bg-highlighter-yellow hover:text-blueprint-navy transition-colors"
            >
              <RefreshCw className="w-4 h-4" strokeWidth={1.5} />
              Try Again
            </button>

            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 border border-blueprint-navy text-blueprint-navy font-condensed text-xs uppercase tracking-widest hover:bg-blueprint-navy hover:text-paper-cream transition-colors"
            >
              Reload Page
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * withArchiveErrorBoundary - HOC to wrap components with error boundary
 */
export function withArchiveErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<ArchiveErrorBoundaryProps, 'children'>
): React.ComponentType<P> {
  return function WithArchiveErrorBoundary(props: P) {
    return (
      <ArchiveErrorBoundary {...errorBoundaryProps}>
        <Component {...props} />
      </ArchiveErrorBoundary>
    );
  };
}

export default ArchiveErrorBoundary;
