import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div data-ev-id="ev_e742b803ac" dir="rtl" className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
          <div data-ev-id="ev_7931db29f8" className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 text-center">
            <div data-ev-id="ev_fdb41ac321" className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span data-ev-id="ev_bf2bca9bde" className="text-3xl">⚠️</span>
            </div>
            <h1 data-ev-id="ev_8ade1c8ce6" className="text-xl font-bold text-red-600 mb-2">משהו השתבש</h1>
            <p data-ev-id="ev_7d28f82ed9" className="text-gray-600 mb-4">אירעה שגיאה בטעינת האפליקציה</p>
            <div data-ev-id="ev_4b214c1818" className="bg-red-50 rounded-lg p-4 text-right mb-4 overflow-auto max-h-40">
              <code data-ev-id="ev_a956640fc2" className="text-sm text-red-800 whitespace-pre-wrap break-words">
                {this.state.error?.message || 'שגיאה לא ידועה'}
              </code>
            </div>
            <button data-ev-id="ev_b1cdb41c44"
            onClick={() => window.location.reload()}
            className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors">

              רענן את הדף
            </button>
          </div>
        </div>);

    }

    return this.props.children;
  }
}