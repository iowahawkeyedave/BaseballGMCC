import React, { useState } from 'react';
import './App.css';
import FileUpload from './components/FileUpload';
import ReportView from './components/ReportView';
import ProgressBar from './components/ProgressBar';
import ErrorDisplay from './components/ErrorDisplay';

interface AnalysisResult {
  success: boolean;
  dataCount: number;
  analysis: {
    summary: string;
    recommendations: string[];
    keyInsights: string[];
  };
}

interface ErrorInfo {
  type: 'ai_error' | 'upload_error' | 'network_error' | 'unknown_error';
  message: string;
  details?: string;
  provider?: string;
}

function App() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStatus, setProgressStatus] = useState('');
  const [error, setError] = useState<ErrorInfo | null>(null);
  const [retryData, setRetryData] = useState<{file: File, dataType: string} | null>(null);

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setAnalysisResult(result);
    setIsLoading(false);
    setProgress(0);
    setProgressStatus('');
    setError(null);
  };

  const handleAnalysisError = (errorInfo: ErrorInfo, file?: File, dataType?: string) => {
    setError(errorInfo);
    setIsLoading(false);
    setProgress(0);
    setProgressStatus('');
    if (file && dataType) {
      setRetryData({ file, dataType });
    }
  };

  const handleUploadStart = (file?: File, dataType?: string) => {
    setIsLoading(true);
    setAnalysisResult(null);
    setError(null);
    setProgress(0);
    setProgressStatus('Preparing analysis...');
    if (file && dataType) {
      setRetryData({ file, dataType });
    }
    startProgressSimulation();
  };

  const handleRetry = () => {
    if (retryData) {
      setError(null);
      handleUploadStart(retryData.file, retryData.dataType);
      // The FileUpload component will need to be triggered to retry with the stored data
    }
  };

  const handleNewAnalysis = () => {
    setAnalysisResult(null);
    setError(null);
    setRetryData(null);
    setIsLoading(false);
    setProgress(0);
    setProgressStatus('');
  };

  const startProgressSimulation = () => {
    const steps = [
      { progress: 5, status: 'Parsing CSV data...', delay: 500 },
      { progress: 15, status: 'Analyzing player statistics...', delay: 1000 },
      { progress: 30, status: 'Evaluating prospects and minor leaguers...', delay: 2000 },
      { progress: 45, status: 'Calculating cost effectiveness...', delay: 1500 },
      { progress: 60, status: 'Optimizing batting lineups...', delay: 2000 },
      { progress: 75, status: 'Analyzing pitching rotation strategy...', delay: 1500 },
      { progress: 90, status: 'Generating season projections...', delay: 1000 },
      { progress: 95, status: 'Finalizing comprehensive report...', delay: 500 }
    ];

    let currentStep = 0;
    
    const updateProgress = () => {
      if (currentStep < steps.length) {
        const step = steps[currentStep];
        setProgress(step.progress);
        setProgressStatus(step.status);
        
        setTimeout(() => {
          currentStep++;
          updateProgress();
        }, step.delay);
      }
    };

    updateProgress();
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>⚾ Baseball GM Assistant</h1>
        <p>AI-Powered Analysis for Out of the Park Baseball</p>
      </header>
      
      <main className="App-main">
        {!analysisResult && !isLoading && !error && (
          <FileUpload 
            onUploadStart={handleUploadStart}
            onAnalysisComplete={(result) => {
              setProgress(100);
              setProgressStatus('Analysis complete!');
              setTimeout(() => {
                handleAnalysisComplete(result);
              }, 1500);
            }}
            onAnalysisError={handleAnalysisError}
          />
        )}
        
        {isLoading && !error && (
          <ProgressBar 
            progress={progress} 
            status={progressStatus}
            isComplete={progress >= 100}
          />
        )}
        
        {error && (
          <ErrorDisplay 
            error={error}
            onRetry={handleRetry}
            onNewAnalysis={handleNewAnalysis}
          />
        )}
        
        {analysisResult && !error && (
          <ReportView 
            analysis={analysisResult}
            onNewAnalysis={handleNewAnalysis}
          />
        )}
      </main>
    </div>
  );
}

export default App;
