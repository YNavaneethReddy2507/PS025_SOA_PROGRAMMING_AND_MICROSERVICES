import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-cream text-black flex items-center justify-center px-6 py-16">
          <div className="max-w-md w-full bg-white border border-cream-border rounded-sm p-8 text-center space-y-4 shadow-sm">
            <h1 className="font-serif text-2xl font-bold text-black">Unexpected Display Error</h1>
            <p className="text-xs text-neutral-700 leading-relaxed">
              Something went wrong while rendering this view. Refreshing the page restores your session safely.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-wider font-bold rounded-sm transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
