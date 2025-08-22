import React, { useState, useEffect } from 'react';
import './FileUpload.css';

interface FileUploadProps {
  onUploadStart: (file?: File, dataType?: string) => void;
  onAnalysisComplete: (result: any) => void;
  onAnalysisError: (error: any, file?: File, dataType?: string) => void;
}

interface AIModels {
  [provider: string]: string[];
}

const FileUpload: React.FC<FileUploadProps> = ({ onUploadStart, onAnalysisComplete, onAnalysisError }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dataType, setDataType] = useState('players');
  const [error, setError] = useState<string | null>(null);
  const [selectedProvider, setSelectedProvider] = useState('openai');
  const [selectedModel, setSelectedModel] = useState('gpt-3.5-turbo');
  const [availableModels, setAvailableModels] = useState<AIModels>({});

  useEffect(() => {
    fetchAIStatus();
    fetchAvailableModels();
  }, []);

  useEffect(() => {
    // Update selected model when provider changes
    if (availableModels[selectedProvider]) {
      setSelectedModel(availableModels[selectedProvider][0]);
    }
  }, [selectedProvider, availableModels]);

  const fetchAIStatus = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/ai-status');
      if (response.ok) {
        const status = await response.json();
        setSelectedProvider(status.provider); // Set initial provider from backend
      }
    } catch (error) {
      console.error('Failed to fetch AI status:', error);
    }
  };

  const fetchAvailableModels = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/ai-models');
      if (response.ok) {
        const models = await response.json();
        setAvailableModels(models);
      }
    } catch (error) {
      console.error('Failed to fetch available models:', error);
    }
  };


  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.name.endsWith('.csv')) {
        setSelectedFile(file);
        setError(null);
      } else {
        setError('Please select a CSV file');
        setSelectedFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a CSV file');
      return;
    }

    onUploadStart(selectedFile, dataType);

    const formData = new FormData();
    formData.append('csvFile', selectedFile);
    formData.append('dataType', dataType);
    formData.append('provider', selectedProvider);
    formData.append('model', selectedModel);

    try {
      const response = await fetch('http://localhost:5000/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        // Handle server-side errors with detailed information
        const errorInfo = result.errorInfo || {
          type: response.status >= 500 ? 'network_error' : 'upload_error',
          message: result.error || 'Upload failed',
          details: 'Unknown server error'
        };
        
        onAnalysisError(errorInfo, selectedFile, dataType);
        return;
      }

      onAnalysisComplete(result);
    } catch (error) {
      // Handle network/client-side errors
      console.error('Upload error:', error);
      onAnalysisError({
        type: 'network_error',
        message: 'Failed to connect to server',
        details: error instanceof Error ? error.message : 'Unknown network error'
      }, selectedFile, dataType);
    }
  };

  return (
    <div className="file-upload">
      <div className="upload-card">
        <h2>📊 Upload Your Organization Data</h2>
        <p>Upload CSV files from Out of the Park Baseball for AI analysis</p>
        
        <div className="ai-configuration">
          <div className="ai-provider-selector">
            <label>AI Provider:</label>
            <select value={selectedProvider} onChange={(e) => setSelectedProvider(e.target.value)}>
              <option value="openai">🌐 OpenAI</option>
              <option value="ollama">🏠 Ollama (Local)</option>
              <option value="lmstudio">🖥️ LM Studio (Local)</option>
            </select>
          </div>

          <div className="ai-model-selector">
            <label>Model:</label>
            <select value={selectedModel} onChange={(e) => setSelectedModel(e.target.value)}>
              {availableModels[selectedProvider]?.map((model) => (
                <option key={model} value={model}>{model}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="data-type-selector">
          <label>Data Type:</label>
          <select value={dataType} onChange={(e) => setDataType(e.target.value)}>
            <option value="players">Organization Players</option>
            <option value="staff">Staff</option>
            <option value="finances">Finances</option>
            <option value="team-stats">Team Stats</option>
          </select>
        </div>

        <div className="file-input-container">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            className="file-input"
            id="csv-file"
          />
          <label htmlFor="csv-file" className="file-input-label">
            {selectedFile ? selectedFile.name : 'Choose CSV File'}
          </label>
        </div>

        {error && <div className="error-message">{error}</div>}

        <button 
          className="upload-button"
          onClick={handleUpload}
          disabled={!selectedFile}
        >
          🤖 Analyze with AI GM
        </button>

        <div className="supported-files">
          <h3>Supported Files:</h3>
          <ul>
            <li>Organization player exports (all levels)</li>
            <li>Coaching staff data</li>
            <li>Financial reports</li>
            <li>Team statistics</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;