import { Component, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

/**
 * Error Boundary component to catch JavaScript errors in child components
 * and display a fallback UI instead of crashing the entire app.
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-[200px] flex items-center justify-center p-8 bg-paper-cream border border-stamp-red/30">
          <div className="text-center">
            <div className="w-12 h-12 bg-stamp-red/10 border border-stamp-red/30 flex items-center justify-center mx-auto mb-4">
              <span className="font-mono text-stamp-red text-lg">!</span>
            </div>
            <h3 className="font-serif font-semibold text-ink-black mb-2">
              Something went wrong
            </h3>
            <p className="font-sans text-pencil-gray text-sm mb-4">
              This section encountered an error. Try refreshing the page.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="font-condensed text-xs uppercase tracking-widest px-4 py-2 bg-blueprint-navy text-paper-cream hover:bg-blueprint-navy/90 transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
