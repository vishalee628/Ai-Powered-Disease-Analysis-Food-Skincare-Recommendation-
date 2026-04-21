import { useState, useContext, useRef, useEffect } from 'react';
import { AppContext } from '../AppContext';

export default function SkinCare() {
  const { userData, skinReport, setSkinReport, skinHistory, setSkinHistory, setScoreFromBackend } = useContext(AppContext);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState(null);
  const [pointsMsg, setPointsMsg] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [detectedRegions, setDetectedRegions] = useState([]);
  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);

  // Draw detection markers on canvas after image loads
  useEffect(() => {
    if (!imagePreview || !canvasRef.current || detectedRegions.length === 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = imagePreview;
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      detectedRegions.forEach(region => {
        const x = region.x * img.width;
        const y = region.y * img.height;
        const r = (region.radius || 0.05) * Math.min(img.width, img.height);
        // Draw red circle
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 2 * Math.PI);
        ctx.strokeStyle = region.type === 'Dark Spot' ? '#a855f7' : '#ef4444';
        ctx.lineWidth = 3;
        ctx.stroke();
        // Draw label background
        ctx.fillStyle = region.type === 'Dark Spot' ? 'rgba(168,85,247,0.8)' : 'rgba(239,68,68,0.85)';
        const label = region.type || 'Issue';
        ctx.font = 'bold 14px sans-serif';
        const tw = ctx.measureText(label).width;
        ctx.fillRect(x - tw / 2 - 6, y - r - 26, tw + 12, 22);
        // Draw label text
        ctx.fillStyle = 'white';
        ctx.fillText(label, x - tw / 2, y - r - 9);
      });
    };
  }, [imagePreview, detectedRegions]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    // RULE: No image = No analysis = No points
    if (!file) {
      alert('Upload an image to get analysis and points');
      return;
    }

    setIsScanning(true);
    setError(null);
    setPointsMsg(null);
    setImagePreview(URL.createObjectURL(file));
    setDetectedRegions([]);

    const formData = new FormData();
    formData.append('image', file);
    formData.append('email', userData.email || 'anonymous');
    formData.append('gender', userData.gender);
    formData.append('age', userData.age);
    formData.append('skincareGoals', userData.skinConcern || 'Glow & Health');

    try {
      const response = await fetch('http://localhost:5000/api/skin/analyze', {
        method: 'POST',
        body: formData
      });
      const data = await response.json();

      if (data.error) {
        setError(data.error);
        setPointsMsg(data.points_awarded === 0 ? '❌ No points awarded.' : null);
        return;
      }

      setSkinReport(data);
      setSkinHistory(prev => [data, ...prev]);

      // Draw canvas markers
      if (data.detected_regions?.length > 0) {
        setDetectedRegions(data.detected_regions);
      }

      // Points feedback (backend-controlled)
      if (data.points_message) setPointsMsg(data.points_message);
      if (data.new_total_score !== undefined) {
        setScoreFromBackend(data.new_total_score);
      }
    } catch (err) {
      setError('Skin analysis failed. Please check the backend is running.');
    } finally {
      setIsScanning(false);
    }
  };

  const getSeverityColor = (sev) => {
    if (sev === 'Severe') return '#ef4444';
    if (sev === 'Moderate') return '#f59e0b';
    return 'var(--primary)';
  };

  return (
    <div className="skincare-container" style={{ animation: 'fadeIn 0.5s ease' }}>
      <div className="flex-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h2 style={{ color: 'var(--secondary)' }}>✨ AI Skin Analysis</h2>
          <p className="text-muted">Upload a face photo → AI analyzes → Earn points</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="badge" style={{ background: '#fef9c3', color: '#92400e', fontSize: '1rem', padding: '8px 16px' }}>
            🪙 {userData.score} Points
          </div>
        </div>
      </div>

      {/* Points System Info */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {[
          { icon: '📸', text: '+10 Upload image' },
          { icon: '✅', text: '+20 Face detected' },
          { icon: '🌟', text: '+5 Daily bonus' },
        ].map((item, i) => (
          <div key={i} className="badge" style={{ background: '#f0fdf4', color: '#166534', padding: '8px 14px', fontSize: '0.85rem' }}>
            {item.icon} {item.text}
          </div>
        ))}
        <div className="badge" style={{ background: '#fef2f2', color: '#991b1b', padding: '8px 14px', fontSize: '0.85rem' }}>
          🚫 No duplicate images
        </div>
        <div className="badge" style={{ background: '#fef2f2', color: '#991b1b', padding: '8px 14px', fontSize: '0.85rem' }}>
          ⏱️ 6-hour cooldown
        </div>
      </div>

      {!skinReport ? (
        <div className="card scanner-container" style={{ padding: '3rem 2rem' }}>
          <div
            className={`scanner-box ${isScanning ? 'scanning' : ''}`}
            onClick={() => fileInputRef.current.click()}
            style={{ cursor: 'pointer' }}
          >
            <div className="scan-line"></div>
            {isScanning ? (
              <div>
                <span style={{ fontSize: '3rem' }}>🔍</span>
                <h3 style={{ marginTop: '1rem' }}>Analyzing skin texture...</h3>
                <p className="text-muted">AI is detecting conditions and calculating points</p>
              </div>
            ) : imagePreview ? (
              <div>
                <span style={{ fontSize: '2rem' }}>✅</span>
                <h3 style={{ marginTop: '0.5rem' }}>Image ready — analyzing...</h3>
              </div>
            ) : (
              <div>
                <span style={{ fontSize: '3.5rem' }}>🤳</span>
                <h3 style={{ marginTop: '1.5rem' }}>Upload Face Photo</h3>
                <p className="text-muted">High-quality front-facing image works best</p>
                <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.5rem', color: '#ef4444' }}>
                  ⚠️ No upload = No analysis = No points
                </p>
              </div>
            )}
          </div>
          <input type="file" ref={fileInputRef} hidden onChange={handleFileUpload} accept="image/*" />

          {/* Image preview with canvas overlay */}
          {imagePreview && (
            <div style={{ marginTop: '1.5rem', position: 'relative', display: 'inline-block', width: '100%', textAlign: 'center' }}>
              <canvas
                ref={canvasRef}
                style={{ maxWidth: '100%', borderRadius: '12px', border: '2px solid var(--border)' }}
              />
              <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
                Red circles = detected skin issues. Purple = dark spots.
              </p>
            </div>
          )}

          {error && (
            <div style={{ marginTop: '1rem', padding: '1rem', background: '#fef2f2', borderRadius: '12px', border: '1px solid #ef4444' }}>
              <p style={{ color: '#ef4444', margin: 0 }}>⚠️ {error}</p>
            </div>
          )}
          {pointsMsg && (
            <div style={{ marginTop: '1rem', padding: '1rem', background: '#f0fdf4', borderRadius: '12px', border: '1px solid #10b981', textAlign: 'center' }}>
              <p style={{ color: '#166534', fontWeight: 700, margin: 0, fontSize: '1.1rem' }}>🪙 {pointsMsg}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="report-area">
          {/* Points Banner */}
          {pointsMsg && (
            <div style={{ marginBottom: '1.5rem', padding: '1rem 1.5rem', background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', borderRadius: '16px', border: '2px solid #10b981', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '2rem' }}>🏆</span>
              <div>
                <p style={{ color: '#166534', fontWeight: 800, margin: 0, fontSize: '1.2rem' }}>{pointsMsg}</p>
                <p style={{ color: '#166534', margin: 0, fontSize: '0.85rem' }}>Points are awarded by backend AI — no cheating possible!</p>
              </div>
            </div>
          )}

          {/* Image with canvas markers */}
          {imagePreview && (
            <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
              <canvas
                ref={canvasRef}
                style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '16px', border: '3px solid var(--primary)' }}
              />
              {detectedRegions.length > 0 && (
                <p className="text-muted" style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  🔴 {detectedRegions.length} issue(s) detected and marked
                </p>
              )}
            </div>
          )}

          {/* Hero Results */}
          <div className="card" style={{ background: 'linear-gradient(135deg, white, #f0fdf4)', borderLeft: '10px solid var(--primary)' }}>
            <div className="flex-between">
              <div>
                <span className="badge">AI Diagnosis</span>
                <h2 style={{ marginTop: '0.5rem' }}>Analysis Results</h2>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className="text-muted">Overall Severity</span>
                <h3 style={{ color: getSeverityColor(skinReport.overall_severity) }}>{skinReport.overall_severity}</h3>
              </div>
            </div>
            <div className="grid-2" style={{ marginTop: '2rem' }}>
              {(skinReport.detected_conditions || []).map((c, i) => (
                <div key={i} className="stat-card" style={{ padding: '1rem', textAlign: 'left', borderLeft: `4px solid ${getSeverityColor(c.severity)}` }}>
                  <div className="flex-between">
                    <strong>{c.name}</strong>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: getSeverityColor(c.severity) }}>{c.severity}</span>
                  </div>
                  <p className="text-muted" style={{ fontSize: '0.8rem', margin: '5px 0 0 0' }}>{c.insight}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <h3 style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>🌞 Morning Routine</h3>
              {(skinReport.routines?.morning || []).map((r, i) => (
                <div key={i} style={{ marginBottom: '1.2rem', padding: '10px', background: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem' }}>Step {i+1}: {r.step}</div>
                  <div style={{ fontSize: '1rem' }}>{r.recommendation}</div>
                </div>
              ))}
            </div>
            <div className="card">
              <h3 style={{ borderBottom: '2px solid var(--secondary)', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>🌙 Night Routine</h3>
              {(skinReport.routines?.night || []).map((r, i) => (
                <div key={i} style={{ marginBottom: '1.2rem', padding: '10px', background: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ fontWeight: 700, color: 'var(--secondary)', fontSize: '0.9rem' }}>Step {i+1}: {r.step}</div>
                  <div style={{ fontSize: '1rem' }}>{r.recommendation}</div>
                </div>
              ))}
            </div>
          </div>

          {skinReport.diet && (
            <div className="card grid-2" style={{ background: '#f0f9ff' }}>
              <div>
                <h4 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>✅ Skin-Friendly Foods (Include)</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {(skinReport.diet.include || []).map(f => <span key={f} className="badge" style={{ background: 'white' }}>{f}</span>)}
                </div>
              </div>
              <div>
                <h4 style={{ color: 'var(--danger)', marginBottom: '1rem' }}>🚫 Foods to Avoid</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {(skinReport.diet.avoid || []).map(f => <span key={f} className="badge" style={{ background: 'white', color: 'var(--danger)' }}>{f}</span>)}
                </div>
              </div>
            </div>
          )}

          {skinReport.progress_chart && (
            <div className="chart-container-wrapper">
              <div className="flex-between">
                <h3>📊 7-Day Improvement Tracker</h3>
                <div className="badge">{skinReport.improvement_percentage} Projected Clearing</div>
              </div>
              <p className="text-muted" style={{ fontSize: '0.85rem' }}>Predicted severity reduction by following the AI routine strictly.</p>
              <div className="chart-container" style={{ marginTop: '3rem' }}>
                {skinReport.progress_chart.map((d, i) => (
                  <div className="chart-bar-wrapper" key={i}>
                    <div
                      className="chart-bar"
                      style={{ height: `${d.value}%`, background: i === 0 ? '#ef4444' : 'linear-gradient(to top, var(--secondary), #60a5fa)', opacity: 1 - (i * 0.05) }}
                    >
                      <span className="bar-value">{d.value}</span>
                    </div>
                    <span className="chart-label">Day {d.day}</span>
                  </div>
                ))}
              </div>
              <p className="text-muted" style={{ textAlign: 'center', marginTop: '2rem', fontStyle: 'italic' }}>
                "{skinReport.summary_insight}"
              </p>
            </div>
          )}

          <button className="secondary" style={{ marginTop: '2rem' }} onClick={() => { setSkinReport(null); setImagePreview(null); setDetectedRegions([]); setPointsMsg(null); }}>
            🔄 New Skin Scan
          </button>
        </div>
      )}
    </div>
  );
}
