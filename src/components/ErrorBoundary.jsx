import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center p-6 bg-dark">
          <div className="glass-panel w-full max-w-md p-10 text-center animate-fade-in">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10 text-red-500">
              <AlertCircle size={40} />
            </div>
            <h1 className="mb-4 text-3xl font-bold">Something went wrong</h1>
            <p className="mb-8 text-text-muted leading-relaxed">
              An unexpected error occurred. We've been notified and are looking into it.
            </p>
            
            {process.env.NODE_ENV === 'development' && (
              <div className="mb-8 overflow-auto rounded-lg bg-black/40 p-4 text-left font-mono text-xs text-red-400 border border-white/5">
                {this.state.error?.toString()}
              </div>
            )}

            <button 
              onClick={this.handleReset}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              <RotateCcw size={18} />
              <span>Reset Application</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
