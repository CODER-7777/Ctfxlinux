import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let errorMessage = "An unexpected error occurred.";
      let isFirebaseError = false;

      try {
        if (this.state.error?.message) {
          const parsed = JSON.parse(this.state.error.message);
          if (parsed.error && parsed.operationType) {
            errorMessage = `System Error: ${parsed.error} during ${parsed.operationType} at ${parsed.path || 'unknown path'}`;
            isFirebaseError = true;
          }
        }
      } catch {
        errorMessage = this.state.error?.message || errorMessage;
      }

      return (
        <div className="min-h-screen bg-[#0d0221] flex items-center justify-center p-4 font-mono">
          <div className="max-w-md w-full bg-black/80 border border-[#ff0033]/50 p-8 rounded-lg shadow-[0_0_30px_rgba(255,0,51,0.2)] text-center">
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-[#ff0033]/10 rounded-full border border-[#ff0033]/30">
                <AlertCircle size={48} className="text-[#ff0033]" />
              </div>
            </div>
            <h2 className="text-2xl font-black text-[#ff0033] mb-4 uppercase tracking-tighter italic">System Failure</h2>
            <div className="bg-black/40 border border-[#ff0033]/20 p-4 mb-6 rounded text-left overflow-auto max-h-48 custom-scrollbar">
              <p className="text-[#ff0033]/80 text-sm leading-relaxed">
                {errorMessage}
              </p>
            </div>
            <button
              onClick={this.handleReset}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-transparent border border-[#00ffff] text-[#00ffff] uppercase tracking-widest font-bold transition-all duration-300 hover:bg-[#00ffff] hover:text-[#0d0221] hover:shadow-[0_0_20px_rgba(0,255,255,0.5)] active:scale-95"
            >
              <RefreshCw size={18} />
              <span>Reboot System</span>
            </button>
            {isFirebaseError && (
              <p className="mt-4 text-[10px] text-gray-500 uppercase tracking-widest">
                Check Firebase permissions and security rules.
              </p>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
