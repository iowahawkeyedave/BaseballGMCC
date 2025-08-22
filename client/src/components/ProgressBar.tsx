import React from 'react';
import './ProgressBar.css';

interface ProgressBarProps {
  progress: number;
  status: string;
  isComplete?: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress, status, isComplete = false }) => {
  return (
    <div className="progress-container">
      <div className="progress-header">
        <h2>🤔 Analyzing your organization...</h2>
        <span className="progress-percentage">{Math.round(progress)}%</span>
      </div>
      
      <div className="progress-bar-wrapper">
        <div 
          className={`progress-bar ${isComplete ? 'complete' : ''}`}
          style={{ width: `${progress}%` }}
        >
          <div className="progress-bar-shine"></div>
        </div>
        <div className="progress-track"></div>
      </div>
      
      <div className="progress-status">
        <span className="status-text">{status}</span>
        {!isComplete && <div className="loading-dots">
          <span>.</span>
          <span>.</span>
          <span>.</span>
        </div>}
      </div>
      
      <div className="analysis-steps">
        <div className="step-grid">
          <div className={`step ${progress >= 5 ? 'complete' : progress >= 0 ? 'active' : ''}`}>
            📊 Parsing CSV Data
          </div>
          <div className={`step ${progress >= 15 ? 'complete' : progress >= 10 ? 'active' : ''}`}>
            ⚾ Analyzing Players
          </div>
          <div className={`step ${progress >= 30 ? 'complete' : progress >= 20 ? 'active' : ''}`}>
            🎯 Evaluating Prospects
          </div>
          <div className={`step ${progress >= 45 ? 'complete' : progress >= 35 ? 'active' : ''}`}>
            💰 Cost Analysis
          </div>
          <div className={`step ${progress >= 60 ? 'complete' : progress >= 50 ? 'active' : ''}`}>
            🏟️ Lineup Optimization
          </div>
          <div className={`step ${progress >= 75 ? 'complete' : progress >= 65 ? 'active' : ''}`}>
            🥎 Pitching Strategy
          </div>
          <div className={`step ${progress >= 90 ? 'complete' : progress >= 80 ? 'active' : ''}`}>
            📈 Season Projections
          </div>
          <div className={`step ${progress >= 100 ? 'complete' : progress >= 95 ? 'active' : ''}`}>
            📋 Final Report
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressBar;