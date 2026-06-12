import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  service: string;
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[${this.props.service}] unhandled error`, error, info);
  }

  override render() {
    if (this.state.error) {
      return (
        <div className="m-6 rounded-lg border border-red-100 bg-red-50 p-6">
          <h2 className="mb-1 text-base font-semibold text-red-800">
            {this.props.service} unavailable
          </h2>
          <p className="text-sm text-red-600">{this.state.error.message}</p>
          <button
            className="mt-3 text-sm text-red-700 underline"
            onClick={() => this.setState({ error: null })}
          >
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
