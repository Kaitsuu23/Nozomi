'use client';

import { Component, type ReactNode } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="flex flex-col items-center justify-center py-20 px-4 gap-4 text-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] my-8 max-w-lg mx-auto">
            <AlertCircle size={36} className="text-[var(--accent-ink)]" />
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[var(--ink-primary)]">Unable to display this section</h2>
              <p className="text-[var(--ink-secondary)] text-sm">
                {this.state.error?.message ?? 'An unexpected error occurred while loading content.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, error: null })}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--accent-fill)] hover:bg-[var(--accent-fill-hover)] text-white rounded-lg text-sm font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw size={14} /> Try again
            </button>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
