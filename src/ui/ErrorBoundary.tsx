import { Component, type ReactNode } from "react";

interface Props {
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

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="absolute bottom-4 left-4 right-4 z-50 pointer-events-auto
                        bg-red-900/95 border border-red-500 rounded-lg p-4 max-w-lg">
          <h3 className="font-game text-xs text-red-300 mb-2">ERROR EN UI</h3>
          <p className="text-sm text-red-200 font-mono break-all">
            {this.state.error.message}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="mt-3 px-3 py-1 bg-red-700 text-white text-xs rounded
                       hover:bg-red-600 transition-colors"
          >
            CERRAR
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
