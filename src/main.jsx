import React from 'react';
import ReactDOM from 'react-dom/client';
import { SimulationProvider } from './context/SimulationContext';
import { RemoveLoadingScreen } from './AppLoader';
import App from './App';
import './styles/index.css';

function ErrorFallback({ error }) {
  React.useEffect(() => {
    document.getElementById('root-loading')?.remove();
  }, []);
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0d1117',
        color: '#e6edf3',
        padding: '2rem',
        fontFamily: 'system-ui, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
      }}
    >
      <h1 style={{ color: '#f85149', margin: 0 }}>Something went wrong</h1>
      <pre
        style={{
          background: '#161b22',
          padding: '1rem',
          borderRadius: 8,
          maxWidth: '90%',
          overflow: 'auto',
          fontSize: '0.85rem',
          color: '#8b949e',
        }}
      >
        {error?.message || String(error)}
      </pre>
    </div>
  );
}

class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return <ErrorFallback error={this.state.error} />;
    }
    return this.props.children;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <RemoveLoadingScreen />
      <SimulationProvider>
        <App />
      </SimulationProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
