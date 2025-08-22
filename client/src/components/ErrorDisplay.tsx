import React from 'react';
import './ErrorDisplay.css';

interface ErrorInfo {
  type: 'ai_error' | 'upload_error' | 'network_error' | 'unknown_error';
  message: string;
  details?: string;
  provider?: string;
}

interface ErrorDisplayProps {
  error: ErrorInfo;
  onRetry: () => void;
  onNewAnalysis: () => void;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error, onRetry, onNewAnalysis }) => {
  const getErrorIcon = (type: string) => {
    switch (type) {
      case 'ai_error': return '🤖';
      case 'upload_error': return '📁';
      case 'network_error': return '🌐';
      default: return '⚠️';
    }
  };

  const getErrorTitle = (type: string) => {
    switch (type) {
      case 'ai_error': return 'AI Analysis Error';
      case 'upload_error': return 'File Upload Error';
      case 'network_error': return 'Connection Error';
      default: return 'Analysis Error';
    }
  };

  const getErrorSuggestions = (type: string, provider?: string) => {
    switch (type) {
      case 'ai_error':
        if (provider === 'ollama') {
          return [
            'Ensure Ollama is running (ollama serve)',
            'Check if your model is installed (ollama list)',
            'Try pulling the model again (ollama pull gemma3:4b)',
            'Verify Ollama is accessible at http://localhost:11434'
          ];
        } else if (provider === 'lmstudio') {
          return [
            'Ensure LM Studio is running with a loaded model',
            'Check if the local server is started in LM Studio',
            'Verify the server is accessible at http://localhost:1234',
            'Make sure you have a compatible model loaded'
          ];
        } else if (provider === 'openai') {
          return [
            'Check your OpenAI API key is valid',
            'Verify you have sufficient credits/quota',
            'Ensure you have access to the specified model',
            'Check your network connection'
          ];
        }
        return ['Check your AI provider configuration'];
        
      case 'network_error':
        return [
          'Check your internet connection',
          'Ensure the server is running (npm run dev)',
          'Verify the backend is accessible at localhost:5000'
        ];
        
      case 'upload_error':
        return [
          'Ensure your file is a valid CSV',
          'Check that the CSV contains player data',
          'Try reducing the file size if it\'s very large',
          'Verify the file is not corrupted'
        ];
        
      default:
        return [
          'Try the analysis again',
          'Check your configuration',
          'Restart the application if needed'
        ];
    }
  };

  return (
    <div className="error-display">
      <div className="error-card">
        <div className="error-header">
          <div className="error-icon">{getErrorIcon(error.type)}</div>
          <h2>{getErrorTitle(error.type)}</h2>
        </div>
        
        <div className="error-content">
          <div className="error-message">
            <p><strong>Error:</strong> {error.message}</p>
            {error.details && (
              <details className="error-details">
                <summary>Technical Details</summary>
                <pre>{error.details}</pre>
              </details>
            )}
          </div>

          {error.provider && (
            <div className="error-provider">
              <span className="provider-label">AI Provider:</span>
              <span className="provider-name">
                {error.provider === 'ollama' && '🏠 Ollama (Local)'}
                {error.provider === 'lmstudio' && '🖥️ LM Studio (Local)'}
                {error.provider === 'openai' && '🌐 OpenAI'}
              </span>
            </div>
          )}

          <div className="error-suggestions">
            <h3>💡 Troubleshooting Steps:</h3>
            <ul>
              {getErrorSuggestions(error.type, error.provider).map((suggestion, index) => (
                <li key={index}>{suggestion}</li>
              ))}
            </ul>
          </div>

          <div className="error-actions">
            <button className="retry-btn" onClick={onRetry}>
              🔄 Try Again
            </button>
            <button className="new-analysis-btn" onClick={onNewAnalysis}>
              📊 New Analysis
            </button>
          </div>

          <div className="error-help">
            <p>
              <strong>Still having issues?</strong> Check the browser console (F12) for additional error details, 
              or verify your AI provider is properly configured and running.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErrorDisplay;