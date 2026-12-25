import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'An unexpected error occurred.';
    if (readable.startsWith('{') && readable.includes('"operationType"')) {
      try {
        const parsed = JSON.parse(readable) as { error?: string; operationType?: string };
        readable =
          parsed.error && parsed.error.toLowerCase().includes('insufficient permissions')
            ? 'Your account does not have permission for that action. Please sign in with the right account.'
            : parsed.error || readable;
      } catch {
        // Keep default readable string
      }
    }
    return { hasError: true, message: readable };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F9FB] px-6 text-center text-[#0B192C]">
          <div className="max-w-md rounded-xl border border-[#E2E7EF] bg-white p-8 shadow-sm">
            <AlertTriangle className="mx-auto h-9 w-9 text-[#C89B3C]" aria-hidden="true" />
            <h1 className="mt-4 font-display text-2xl font-medium tracking-tight">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#0B192C] px-5 text-sm font-medium text-white hover:bg-[#142B47]"
            >
              <RotateCw className="h-4 w-4 text-[#E5C158]" aria-hidden="true" />
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
