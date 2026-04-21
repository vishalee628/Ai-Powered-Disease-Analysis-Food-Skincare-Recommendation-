import { useState, useContext, useEffect } from 'react';
import { AppContext } from '../AppContext';

export default function Progress() {
  const { userData } = useContext(AppContext);
  const [isCalculating, setIsCalculating] = useState(false);
  const [report, setReport] = useState(null);

  // Mock initial data as per user request
  const [startingLevel, setStartingLevel] = useState(40);
  const [weeklyData, setWeeklyData] = useState([
    { day: 'Mon', food: 'Healthy', exercise: 30, water: 2.5, activity: 'Medium' },
    { day: 'Tue', food: 'Healthy', exercise: 45, water: 3.0, activity: 'High' },
    { day: 'Wed', food: 'Moderate', exercise: 20, water: 2.0, activity: 'Low' },
    { day: 'Thu', food: 'Healthy', exercise: 60, water: 3.0, activity: 'High' },
    { day: 'Fri', food: 'Healthy', exercise: 40, water: 2.5, activity: 'Medium' },
    { day: 'Sat', food: 'Moderate', exercise: 30, water: 2.0, activity: 'Medium' },
    { day: 'Sun', food: 'Healthy', exercise: 50, water: 3.0, activity: 'High' }
  ]);

  const runWeeklyAnalysis = async () => {
    setIsCalculating(true);
    setReport(null);
    try {
      const response = await fetch('http://localhost:5000/api/weekly_progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          starting_level: startingLevel,
          weekly_data: weeklyData
        })
      });
      const data = await response.json();
      setReport(data);
    } catch (e) {
      console.error(e);
      setReport({ error: "Could not connect to the AI server. Please ensure the backend is running on port 5000." });
    }
    setIsCalculating(false);
  };

  return (
    <div className="progress-container">
      <div className="flex-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h2 style={{ color: 'var(--secondary)' }}>Weekly Health Progress</h2>
          <p className="text-muted">Tracking your journey to a healthier lifestyle</p>
        </div>
        <button onClick={runWeeklyAnalysis} disabled={isCalculating} style={{ width: 'auto' }}>
          {isCalculating ? 'Calculating...' : '🔄 Sync & Generate Report'}
        </button>
      </div>

      {report && report.error && (
        <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#fef2f2', borderRadius: '12px', border: '1px solid var(--danger)', color: 'var(--danger)' }}>
          <strong>Analysis Error:</strong> {report.error}
          <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
            Check that your <code>GOOGLE_API_KEY</code> is set in the backend <code>.env</code> file.
          </p>
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Weekly Habits Summary</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '0.8rem 0' }}>Day</th>
                <th>Food</th>
                <th>Exercise</th>
                <th>Water</th>
              </tr>
            </thead>
            <tbody>
              {weeklyData.map((d, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '0.8rem 0', fontWeight: 600 }}>{d.day}</td>
                  <td><span style={{ color: d.food === 'Healthy' ? 'var(--primary)' : '#f59e0b' }}>{d.food}</span></td>
                  <td>{d.exercise}m</td>
                  <td>{d.water}L</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: '1rem' }}>
            * Habits are tracked daily via your exercise and diet logs.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="stat-card">
            <span className="text-muted" style={{ fontSize: '0.9rem' }}>Starting Level</span>
            <span className="stat-value">{startingLevel}</span>
            <span className="badge" style={{ background: '#fef2f2', color: 'var(--danger)' }}>Day 1 Baseline</span>
          </div>
          {report && !report.error && report.summary && (
            <div className="stat-card" style={{ animation: 'pulse 2s infinite' }}>
              <span className="text-muted" style={{ fontSize: '0.9rem' }}>Current Level</span>
              <span className="stat-value trend-down">{report.summary.end}</span>
              <span className="badge">-{report.summary.reduction} Points Reduced!</span>
            </div>
          )}
        </div>
      </div>

      {report && !report.error && report.chart_data && (
        <div className="chart-container-wrapper">
          <h3 className="section-title">📊 Weekly Trends: Day 1 - Day 7</h3>
          <div className="chart-container">
            {report.chart_data.map((d, i) => (
              <div className="chart-bar-wrapper" key={i}>
                <div 
                  className="chart-bar" 
                  style={{ 
                    height: `${(d.value / 45) * 100}%`,
                    opacity: 0.7 + (i * 0.05) 
                  }}
                >
                  <span className="bar-value">{d.value}</span>
                </div>
                <span className="chart-label">{d.day}</span>
              </div>
            ))}
          </div>
          
          <div style={{ marginTop: '3rem', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
            <div className="tips-list">
              <h4 style={{ margin: '0 0 1rem 0' }}>🧠 AI Calculation Insight</h4>
              <p style={{ lineHeight: 1.6 }}>{report.explanation}</p>
              <div style={{ marginTop: '1.5rem', background: 'white', padding: '1rem', borderRadius: '12px' }}>
                <strong style={{ color: 'var(--secondary)' }}>💡 Motivation:</strong>
                <p style={{ fontStyle: 'italic', margin: '0.5rem 0' }}>"{report.motivation}"</p>
              </div>
            </div>

            <div className="stat-card" style={{ background: 'var(--bg-main)', border: '2px dashed var(--primary)' }}>
              <h4 style={{ marginBottom: '1rem' }}>Next Week's Goal</h4>
              <p style={{ fontWeight: 600, fontSize: '1.1rem', color: 'var(--primary-hover)' }}>{report.next_week_goal}</p>
              <hr style={{ margin: '1.5rem 0', border: 'none', height: '1px', background: 'var(--border)' }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <span>Status:</span>
                <span className="badge" style={{ background: report.insight === 'Improving' ? '#dcfce7' : '#fef3c7' }}>
                   {report.insight}
                </span>
              </div>
          </div>
        </div>

        <p className="text-muted" style={{ fontSize: '0.8rem', textAlign: 'center', marginTop: '2rem' }}>
          ⚠️ This is an estimated wellness score based on your lifestyle habits and does not constitute a medical diagnosis.
        </p>
      </div>
    )}
  </div>
);
}
