import React from 'react';
import './ReportView.css';

interface RecommendationObject {
  category?: string;
  recommendation?: string;
  text?: string;
  rationale?: string;
}

interface InsightObject {
  category?: string;
  insight?: string;
  text?: string;
  details?: string;
}

interface AnalysisResult {
  success: boolean;
  dataCount: number;
  analysis: {
    summary: string;
    recommendations: (string | RecommendationObject)[];
    keyInsights: (string | InsightObject)[];
  };
}

interface ReportViewProps {
  analysis: AnalysisResult;
  onNewAnalysis: () => void;
}

const ReportView: React.FC<ReportViewProps> = ({ analysis, onNewAnalysis }) => {
  return (
    <div className="report-view">
      <div className="report-header">
        <h2>🎯 GM Analysis Report</h2>
        <button className="new-analysis-btn" onClick={onNewAnalysis}>
          📊 New Analysis
        </button>
      </div>

      <div className="report-content">
        <div className="summary-section">
          <h3>📋 Executive Summary</h3>
          <p>{analysis.analysis.summary}</p>
          <div className="data-info">
            <span>Records Analyzed: {analysis.dataCount}</span>
          </div>
        </div>

        <div className="recommendations-section">
          <h3>💡 GM Recommendations</h3>
          <div className="recommendations-grid">
            {analysis.analysis.recommendations.map((rec, index) => (
              <div key={index} className="recommendation-card">
                <div className="rec-number">{index + 1}</div>
                <div className="rec-content">
                  {typeof rec === 'object' && rec !== null ? (
                    <>
                      {(rec as RecommendationObject).category && <div className="rec-category">{(rec as RecommendationObject).category}</div>}
                      <p className="rec-text">{(rec as RecommendationObject).recommendation || (rec as RecommendationObject).text || JSON.stringify(rec)}</p>
                      {(rec as RecommendationObject).rationale && <div className="rec-rationale">{(rec as RecommendationObject).rationale}</div>}
                    </>
                  ) : (
                    <p className="rec-text">{rec as string}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="insights-section">
          <h3>🔍 Key Insights</h3>
          <ul className="insights-list">
            {analysis.analysis.keyInsights.map((insight, index) => (
              <li key={index} className="insight-item">
                <span className="insight-bullet">▶</span>
                <div className="insight-content">
                  {typeof insight === 'object' && insight !== null ? (
                    <>
                      {(insight as InsightObject).category && <div className="insight-category">{(insight as InsightObject).category}</div>}
                      <span>{(insight as InsightObject).insight || (insight as InsightObject).text || JSON.stringify(insight)}</span>
                      {(insight as InsightObject).details && <div className="insight-details">{(insight as InsightObject).details}</div>}
                    </>
                  ) : (
                    <span>{insight as string}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="action-items">
          <h3>📝 Suggested Actions</h3>
          <div className="action-grid">
            <div className="action-card immediate">
              <h4>🚨 Immediate</h4>
              <p>Review player contracts expiring this season</p>
            </div>
            <div className="action-card short-term">
              <h4>📅 Short-term</h4>
              <p>Scout potential trade targets and free agents</p>
            </div>
            <div className="action-card long-term">
              <h4>🎯 Long-term</h4>
              <p>Develop farm system and youth development strategy</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportView;