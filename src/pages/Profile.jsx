import { useContext, useState } from 'react';
import { AppContext } from '../AppContext';

export default function Profile() {
  const { userData, setUserData, setScore } = useContext(AppContext);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);

  const handleChange = (e) => {
    setUserData({ ...userData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsScanning(true);
    setScanResult(null);

    const formData = new FormData();
    formData.append('image', file);
    formData.append('email', userData.email || 'user@example.com');
    formData.append('disease', userData.disease);
    formData.append('level', userData.level);

    try {
      const response = await fetch('http://localhost:5000/api/profile/score', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      
      if (data.error) throw new Error(data.error);

      setScanResult(data);
      setScore(data.new_total_score);
    } catch (err) {
      console.error(err);
      alert("Analysis failed. Please check your internet or API key.");
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="progress-container">
      <div className="flex-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h2 style={{ color: 'var(--secondary)' }}>👤 Your Health Profile</h2>
          <p className="text-muted">Manage your health data and AI score</p>
        </div>
        <div className="stat-card" style={{ padding: '1rem 2rem', minWidth: '150px' }}>
          <span className="text-muted" style={{ fontSize: '0.8rem' }}>Total AI Score</span>
          <span className="stat-value" style={{ fontSize: '2rem', color: 'var(--primary)' }}>
            {userData.score}
          </span>
        </div>
      </div>

      <div className="profile-grid">
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Personal Health Goals</h3>
          
          <label>Target Disease</label>
          <select name="disease" value={userData.disease} onChange={handleChange}>
            <option value="Diabetes">Diabetes</option>
            <option value="Heart Disease">Heart Disease</option>
            <option value="Kidney Disease">Kidney Disease</option>
          </select>
          
          <label>Severity Level</label>
          <select name="level" value={userData.level} onChange={handleChange}>
            <option value="Low">Low</option>
            <option value="Moderate">Moderate</option>
            <option value="High">High</option>
          </select>

          <label>Weight (kg)</label>
          <input name="weight" type="number" value={userData.weight} onChange={handleChange} placeholder="e.g. 70" />
        </div>

        <div className="card scanner-container">
          <h3 style={{ marginBottom: '1rem' }}>🛡️ AI Profile Scanner</h3>
          <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Upload a photo of your **Food** or **Water** to get AI-verified health points.
          </p>

          <label htmlFor="file-upload" className={`scanner-box ${isScanning ? 'scanning' : ''}`}>
            <span className="scan-line"></span>
            {isScanning ? (
              <div>
                <p style={{ fontWeight: 600 }}>Analyzing Quality...</p>
                <p className="text-muted" style={{ fontSize: '0.8rem' }}>Scanning nutrients and hydration level</p>
              </div>
            ) : scanResult ? (
              <div>
                <div style={{ fontSize: '2.5rem' }}>{scanResult.category === 'Food' ? '🥗' : '💧'}</div>
                <h4 style={{ margin: '0.5rem 0' }}>{scanResult.item_detected}</h4>
                <div className="score-badge">+{scanResult.score_gain} Points</div>
                <p style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem', marginTop: '0.5rem' }}>
                  {scanResult.insight}
                </p>
                <button 
                  onClick={(e) => { e.preventDefault(); setScanResult(null); }} 
                  style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem', marginTop: '1rem', background: '#f1f5f9', color: 'var(--text-muted)' }}
                >
                  Scan Another
                </button>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📸</div>
                <p style={{ fontWeight: 600 }}>Click to Scan Image</p>
                <p className="text-muted" style={{ fontSize: '0.8rem' }}>Supports Food, Water, or Health Stats</p>
              </div>
            )}
          </label>
          <input id="file-upload" type="file" onChange={handleImageUpload} style={{ display: 'none' }} accept="image/*" />
        </div>
      </div>

      <div className="card" style={{ background: 'var(--bg-main)', border: 'none' }}>
        <h3>Achievements</h3>
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <div className="badge">🍎 Healthy Eater</div>
          <div className="badge" style={{ background: '#dbeafe', color: 'var(--secondary)' }}>💧 Hydration Pro</div>
          <div className="badge">🔥 7 Day Streak</div>
        </div>
      </div>
    </div>
  );
}
