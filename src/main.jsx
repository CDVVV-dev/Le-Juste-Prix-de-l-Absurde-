import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-[#1A1918] text-white p-6 flex items-center justify-center">
          <div className="max-w-xl w-full bg-[#262422] border border-red-500/60 rounded-xl p-5 space-y-3">
            <h1 className="text-lg font-bold text-red-400">Erreur d&apos;affichage détectée</h1>
            <pre className="text-xs bg-black/40 p-3 rounded overflow-auto">
              {String(this.state.error?.message || this.state.error)}
            </pre>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-[#EC5A13] text-white text-sm font-semibold"
            >
              Recharger
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
