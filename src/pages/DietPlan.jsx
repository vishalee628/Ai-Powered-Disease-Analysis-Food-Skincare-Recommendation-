import { useContext, useState, useRef } from 'react';
import { AppContext } from '../AppContext';

export default function DietPlan() {
  const { schedule, scheduleError, increaseScore, userData } = useContext(AppContext);
  const [completedMeals, setCompletedMeals] = useState({});

  // Scanner States
  const [scanMode, setScanMode] = useState('image');
  const [foodText, setFoodText] = useState('');
  const [mealClaim, setMealClaim] = useState(''); // "Honesty check" input
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const fileInputRef = useRef(null);

  const handleComplete = (meal) => {
    if (!completedMeals[meal]) {
      setCompletedMeals({ ...completedMeals, [meal]: true });
      increaseScore(10);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setAnalysis(null);
    }
  };

  const runAnalysis = async () => {
    setIsScanning(true);
    setAnalysis(null);

    try {
      let endpoint = 'http://localhost:5000/api/analyze_text';
      let payload = {};

      if (scanMode === 'text') {
        if (!foodText) { setIsScanning(false); return; }
        payload = {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ food_name: foodText, disease: userData.disease, level: userData.level })
        };
      } else {
        if (!imageFile) { setIsScanning(false); return; }
        endpoint = 'http://localhost:5000/api/advanced_analyze';
        const formData = new FormData();
        formData.append('image', imageFile);
        formData.append('disease', userData.disease);
        formData.append('level', userData.level);
        formData.append('age', userData.age);
        formData.append('weight', userData.weight);
        formData.append('meal_claim', mealClaim); // pass honesty check
        payload = { method: 'POST', body: formData };
      }

      const response = await fetch(endpoint, payload);
      const data = await response.json();
      setAnalysis(data);
    } catch (e) {
      console.error(e);
      setAnalysis({ error: "Failed to connect to AI server. Please ensure the backend is running on port 5000." });
    }

    setIsScanning(false);
  };

  // Helper: map risk string to CSS class
  const getRiskClass = (level) => {
    if (!level) return 'low';
    const l = level.toLowerCase();
    if (l.includes('high')) return 'high';
    if (l.includes('medium')) return 'medium';
    return 'low';
  };

  // Helper: map rating to CSS class
  const getRatingClass = (rating) => {
    if (!rating) return 'moderate';
    const r = rating.toLowerCase();
    if (r === 'good' || r === 'safe') return 'good';
    if (r === 'bad' || r === 'avoid') return 'bad';
    return 'moderate';
  };

  const [activeDay, setActiveDay] = useState(1);

  if (!schedule) return (
    <div style={{ textAlign: 'center', padding: '4rem', background: '#fff', borderRadius: '20px', border: '1px solid var(--border)' }}>
      <span style={{ fontSize: '3rem' }}>{scheduleError ? '⚠️' : '🍽️'}</span>
      <h3 style={{ marginTop: '1rem' }}>{scheduleError ? 'Connection Error' : 'Loading your diet plan...'}</h3>
      <p className={scheduleError ? 'text-danger' : 'text-muted'}>
        {scheduleError || "Make sure the backend is running: python app.py"}
      </p>
      {scheduleError && (
        <button onClick={() => window.location.reload()} style={{ marginTop: '1rem', width: 'auto' }}>
          Retry Connection
        </button>
      )}
    </div>
  );

  const currentDayData = schedule.days?.find(d => d.day === activeDay) || { meals: {} };
  const meals = ['breakfast', 'lunch', 'evening_snack', 'dinner'];

  return (
    <>
      <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ color: 'var(--primary)', margin: 0 }}>7-Day AI Diet Plan</h2>
        <span className="badge" style={{ background: '#f0f9ff', color: 'var(--primary)' }}>Goal: {userData.goal}</span>
      </div>

      <div style={{ marginBottom: '2rem', padding: '1rem', background: '#f8fafc', borderRadius: '16px', border: '1px solid var(--border)' }}>
        <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>💡 Plan Insight</h4>
        <p className="text-muted" style={{ margin: 0 }}>{schedule.plan_insight}</p>
      </div>

      {/* Day Selector */}
      <div className="flex-between" style={{ gap: '0.5rem', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
        {[1, 2, 3, 4, 5, 6, 7].map(day => (
          <button 
            key={day} 
            className={activeDay === day ? '' : 'secondary'} 
            onClick={() => setActiveDay(day)}
            style={{ minWidth: '80px', padding: '10px' }}
          >
            Day {day}
          </button>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: '3rem' }}>
        {meals.map(mealKey => {
          const item = currentDayData.meals[mealKey];
          if (!item) return null;
          const mealId = `${activeDay}-${mealKey}`;
          const isCompleted = completedMeals[mealId];
          return (
            <div className="card" key={mealKey} style={{ opacity: isCompleted ? 0.7 : 1, margin: 0, position: 'relative' }}>
              <div className="flex-between">
                <h3 style={{ textTransform: 'capitalize' }}>{mealKey.replace('_', ' ')}</h3>
                <span className="badge" style={{ background: 'var(--primary)', color: 'white' }}>{item.time || 'Scheduled'}</span>
              </div>
              <ul style={{ paddingLeft: '1.2rem', marginBottom: '0.8rem', marginTop: '1rem' }}>
                {item.items.map((food, idx) => <li key={idx}><strong>{food}</strong></li>)}
              </ul>
              <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '1.5rem', fontStyle: 'italic' }}>
                Reason: {item.reason}
              </p>
              <button 
                className={isCompleted ? 'secondary' : ''} 
                onClick={() => handleComplete(mealId)} 
                disabled={isCompleted}
                style={{ marginTop: 'auto' }}
              >
                {isCompleted ? '✓ Completed (+10 pts)' : 'Mark as Completed'}
              </button>
            </div>
          );
        })}
      </div>

      {currentDayData.lifestyle_tip && (
        <div style={{ marginBottom: '3rem', padding: '1.5rem', background: '#fffbeb', borderRadius: '16px', border: '1px solid #fcd34d' }}>
          <h4 style={{ color: '#92400e', marginBottom: '0.5rem' }}>✨ Daily Lifestyle Tip (Day {activeDay})</h4>
          <p style={{ color: '#92400e', margin: 0 }}>{currentDayData.lifestyle_tip}</p>
        </div>
      )}

      <hr style={{ border: '1px solid var(--border)', marginBottom: '3rem' }} />

      {/* AI Food Verification Scanner */}
      <div style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <h2 style={{ color: 'var(--secondary)', margin: 0 }}>AI Food Verification</h2>
        <span style={{ background: '#eff6ff', color: 'var(--secondary)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700 }}>
          7-STEP ANALYSIS
        </span>
      </div>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
        Upload a meal photo to get calorie estimates, health ratings, and diet verification for <strong>{userData.disease}</strong>.
      </p>

      <div className="card">
        {/* Mode Toggle */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <button className={scanMode === 'image' ? '' : 'secondary'} onClick={() => { setScanMode('image'); setAnalysis(null); }}>
            📸 AI Photo Scan
          </button>
          <button className={scanMode === 'text' ? '' : 'secondary'} onClick={() => { setScanMode('text'); setAnalysis(null); }}>
            ⌨️ Log by Name
          </button>
        </div>

        {/* Image Upload */}
        {scanMode === 'text' ? (
          <div>
            <label>Food Name</label>
            <input type="text" placeholder="e.g. Rice + Dal + Fried Fish..." value={foodText} onChange={e => setFoodText(e.target.value)} />
          </div>
        ) : (
          <div style={{ marginBottom: '1.5rem' }}>
            <label>Upload Meal Image</label>
            <input type="file" accept="image/*" onChange={handleImageChange} ref={fileInputRef} style={{ display: 'none' }} />
            <div
              style={{ padding: '2rem', border: '3px dashed #cbd5e1', borderRadius: '16px', textAlign: 'center', cursor: 'pointer', background: '#f8fafc', transition: '0.3s' }}
              onClick={() => fileInputRef.current.click()}
              onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
              onMouseOut={(e) => e.currentTarget.style.borderColor = '#cbd5e1'}
            >
              {imagePreview ? (
                <img src={imagePreview} style={{ maxHeight: '250px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} alt="meal" />
              ) : (
                <div>
                  <span style={{ fontSize: '3rem' }}>🥗</span>
                  <p style={{ marginTop: '0.5rem', fontWeight: 600 }}>Click to upload meal photo</p>
                  <p className="text-muted" style={{ fontSize: '0.8rem' }}>AI will verify if it matches your diet plan</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Optional Honesty Check */}
        {scanMode === 'image' && (
          <div style={{ marginBottom: '1.5rem' }}>
            <label>What do you claim to have eaten? <span className="text-muted" style={{ fontWeight: 400 }}>(Optional — AI will verify)</span></label>
            <input
              type="text"
              placeholder="e.g. Grilled chicken and salad..."
              value={mealClaim}
              onChange={e => setMealClaim(e.target.value)}
              style={{ marginBottom: 0 }}
            />
          </div>
        )}

        <button onClick={runAnalysis} disabled={isScanning} style={{ padding: '1rem', fontSize: '1.1rem' }}>
          {isScanning ? '🔬 Verifying with AI...' : '🔍 Verify & Analyze Food'}
        </button>

        {isScanning && (
          <div style={{ marginTop: '1rem', textAlign: 'center' }}>
            <p className="text-muted">Running 7-step verification for <strong>{userData.disease}</strong>...</p>
          </div>
        )}

        {/* ===== FULL AI VERIFICATION REPORT ===== */}
        {analysis && !analysis.error && analysis.detected_foods && (
          <div className="ai-report">
            <hr style={{ border: 'none', height: '1px', background: 'var(--border)', margin: '2rem 0' }} />

            {/* STEP 4: Diet Verification Banner — shown prominently at top */}
            {analysis.diet_verification && (
              <div className={`verification-banner ${analysis.diet_verification.followed ? 'followed' : 'not-followed'}`}>
                <span style={{ fontSize: '2rem' }}>{analysis.diet_verification.followed ? '✅' : '❌'}</span>
                <div>
                  <div style={{ fontSize: '1.2rem' }}>Diet {analysis.diet_verification.followed ? 'Followed' : 'Not Followed'}</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 400, marginTop: '0.2rem' }}>{analysis.diet_verification.explanation}</div>
                </div>
              </div>
            )}

            {/* STEP 6: Risk Level */}
            {analysis.risk_level && (
              <div className="report-section" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                <span className="section-title" style={{ margin: 0 }}>⚠️ Overall Meal Risk:</span>
                <span className={`risk-badge ${getRiskClass(analysis.risk_level)}`}>
                  {analysis.risk_level}
                </span>
              </div>
            )}

            {/* STEP 1: Detected Foods */}
            <div className="report-section">
              <h3 className="section-title">🔍 Detected Foods</h3>
              <div>
                {analysis.detected_foods.map((food, i) => (
                  <span key={i} className="food-tag">{food}</span>
                ))}
              </div>
            </div>

            {/* STEP 2: Calorie Estimates */}
            {analysis.calorie_estimate && (
              <div className="report-section">
                <h3 className="section-title">🔥 Calorie Estimate</h3>
                <div className="calorie-grid">
                  {analysis.calorie_estimate.map((c, i) => (
                    <div key={i} className="calorie-item">
                      <div className="food-name">{c.item}</div>
                      <div className="cal-value">{c.calories}</div>
                    </div>
                  ))}
                </div>
                {analysis.total_calories && (
                  <div className="total-calories-banner">
                    <span style={{ fontWeight: 600, fontSize: '1rem' }}>Total Estimated Calories</span>
                    <span style={{ fontSize: '1.8rem', fontWeight: 800 }}>{analysis.total_calories}</span>
                  </div>
                )}
                <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
                  * Calorie values are approximate estimates only, not exact medical measurements.
                </p>
              </div>
            )}

            {/* STEP 3: Health Classification */}
            <div className="report-section">
              <h3 className="section-title">⚖️ Health Rating per Item</h3>
              <div className="analysis-grid">
                {analysis.food_analysis.map((item, i) => {
                  const ratingKey = item.rating || item.status || 'Moderate';
                  return (
                    <div key={i} className={`analysis-card ${getRatingClass(ratingKey)}`}>
                      <span className="status-badge">{ratingKey}</span>
                      <h4 style={{ margin: '0.5rem 0' }}>{item.item}</h4>
                      <p style={{ fontSize: '0.9rem', margin: 0 }}>{item.reason}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* STEP 5: Health Impact */}
            {analysis.health_impact && (
              <div className="report-section">
                <h3 className="section-title">🫀 Health Impact on {userData.disease}</h3>
                <div className="health-impact-box">
                  <p style={{ margin: 0 }}>{analysis.health_impact}</p>
                </div>
              </div>
            )}

            {/* STEP 7: Suggestions */}
            {analysis.suggestions && (
              <div className="grid-2 report-section">
                <div className="recommendation-card">
                  <h4 style={{ color: 'var(--primary)', marginBottom: '0.8rem' }}>✅ Better Alternatives</h4>
                  <ul style={{ paddingLeft: '1.2rem', margin: 0 }}>
                    {analysis.suggestions.alternatives?.map((a, i) => <li key={i}>{a}</li>)}
                  </ul>
                  {analysis.suggestions.portion_tips?.length > 0 && (
                    <>
                      <h5 style={{ margin: '1rem 0 0.5rem' }}>Portion Tips</h5>
                      <ul style={{ paddingLeft: '1.2rem', margin: 0 }}>
                        {analysis.suggestions.portion_tips.map((t, i) => <li key={i}>{t}</li>)}
                      </ul>
                    </>
                  )}
                </div>
                <div className="recommendation-card" style={{ borderLeft: '4px solid var(--secondary)' }}>
                  <h4 style={{ color: 'var(--secondary)', marginBottom: '0.8rem' }}>🍳 Cooking Tips</h4>
                  <ul style={{ paddingLeft: '1.2rem', margin: 0 }}>
                    {analysis.suggestions.cooking_tips?.map((t, i) => <li key={i}>{t}</li>)}
                  </ul>
                </div>
              </div>
            )}

            {/* Meal Plan */}
            {analysis.meal_plan && (
              <div className="report-section">
                <h3 className="section-title">📅 AI Suggested Meal Plan</h3>
                <div className="plan-grid">
                  <div className="plan-item">
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Breakfast</div>
                    <strong>{analysis.meal_plan.breakfast}</strong>
                  </div>
                  <div className="plan-item">
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Lunch</div>
                    <strong>{analysis.meal_plan.lunch}</strong>
                  </div>
                  <div className="plan-item">
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Dinner</div>
                    <strong>{analysis.meal_plan.dinner}</strong>
                  </div>
                </div>
              </div>
            )}

            {/* Health Tips */}
            {analysis.health_tips?.length > 0 && (
              <div className="report-section">
                <div className="tips-list">
                  <h4 style={{ margin: '0 0 1rem 0' }}>💡 Health Tips</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    {analysis.health_tips.map((tip, i) => <li key={i} style={{ fontSize: '0.9rem' }}>{tip}</li>)}
                  </div>
                </div>
              </div>
            )}

            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <button className="secondary" onClick={() => window.print()} style={{ width: 'auto', padding: '0.5rem 1.5rem', fontSize: '0.9rem' }}>
                🖨️ Save Report as PDF
              </button>
            </div>

            <p className="text-muted" style={{ fontSize: '0.75rem', textAlign: 'center', marginTop: '1rem' }}>
              ⚕️ This is an AI-estimated wellness analysis and does NOT constitute a medical diagnosis. Consult your doctor for clinical advice.
            </p>
          </div>
        )}

        {/* Legacy text-mode result */}
        {analysis && !analysis.error && !analysis.detected_foods && (
          <div style={{ marginTop: '2rem', padding: '1.5rem', background: '#ecfdf5', borderRadius: '12px', border: '1px solid var(--primary)' }}>
            <h3 style={{ color: 'var(--primary)' }}>{analysis.food_name}</h3>
            <p>{analysis.health_benefits}</p>
            <p className="text-muted">Try using image mode for the full 7-step verification report.</p>
          </div>
        )}

        {/* Error */}
        {analysis && analysis.error && (
          <div style={{ marginTop: '2rem', padding: '1.5rem', background: '#fef2f2', borderRadius: '12px', border: '1px solid var(--danger)', color: 'var(--danger)' }}>
            <strong>Analysis Error:</strong> {analysis.error}
            <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
              Check that the backend is running: <code>cd backend && python app.py</code>
            </p>
          </div>
        )}
      </div>
    </>
  );
}
