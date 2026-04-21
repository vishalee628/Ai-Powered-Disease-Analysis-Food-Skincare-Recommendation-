import { useState, useContext, useEffect, useRef } from 'react';
import { AppContext } from '../AppContext.jsx';

const COUNTRY_DATA = {
  "India": ["Maharashtra", "Delhi", "Karnataka", "Tamil Nadu", "Gujarat", "Uttar Pradesh"],
  "USA": ["California", "New York", "Texas", "Florida", "Illinois"],
  "UK": ["England", "Scotland", "Wales", "Northern Ireland"],
  "Canada": ["Ontario", "Quebec", "British Columbia", "Alberta"]
};

export default function Onboarding() {
  const { userData, setUserData, setSkinReport } = useContext(AppContext);
  const [data, setData] = useState({
    name: userData.name || '',
    age: userData.age || '',
    gender: userData.gender || 'Male',
    weight: userData.weight || '',
    country: userData.country || 'India',
    state: userData.state || '',
    goal: userData.goal || 'Weight Loss',
    disease: userData.disease || 'Diabetes',
    level: userData.level || 'Moderate',
    skinConcern: userData.skinConcern || 'Acne'
  });

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detections, setDetections] = useState([]);
  const canvasRef = useRef(null);
  const imageRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData(prev => {
      const newData = { ...prev, [name]: value };
      if (name === 'country') newData.state = COUNTRY_DATA[value][0];
      return newData;
    });
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
      analyzeSkin(file);
    }
  };

  const analyzeSkin = async (file) => {
    setIsAnalyzing(true);
    const formData = new FormData();
    formData.append('image', file);
    formData.append('gender', data.gender);
    formData.append('age', data.age);
    formData.append('skincareGoals', data.skinConcern);

    try {
      const resp = await fetch('http://localhost:5000/api/skin/analyze', {
        method: 'POST',
        body: formData
      });
      const result = await resp.json();
      if (result.detected_regions) {
        setDetections(result.detected_regions);
        setSkinReport(result);
      }
    } catch (err) {
      console.error("Skin Analysis Error:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (detections.length > 0 && imageRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const img = imageRef.current;
      
      canvas.width = img.clientWidth;
      canvas.height = img.clientHeight;
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      detections.forEach(det => {
        const x = (det.x / 100) * canvas.width;
        const y = (det.y / 100) * canvas.height;
        
        ctx.beginPath();
        ctx.arc(x, y, 15, 0, 2 * Math.PI);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
        ctx.fill();
        
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 12px Inter';
        ctx.fillText(det.label, x + 20, y + 5);
      });
    }
  }, [detections, imagePreview]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setUserData(prev => ({ ...prev, ...data }));
    // Navigation usually happens after setting userData in the real app
    // window.location.href = '/dashboard'; 
  };

  const states = COUNTRY_DATA[data.country] || [];

  return (
    <div className="auth-container">
      <div className="card" style={{ maxWidth: '650px', width: '100%', animation: 'fadeIn 0.5s ease-out' }}>
        <h2 style={{ marginBottom: '0.5rem', color: 'var(--primary)', textAlign: 'center' }}>🌟 AI Health Profile</h2>
        <p className="text-muted" style={{ marginBottom: '2rem', textAlign: 'center' }}>Tailor the AI to your lifestyle and health goals.</p>
        
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div style={{ marginBottom: '1rem' }}>
              <label>Full Name</label>
              <input type="text" name="name" required value={data.name} onChange={handleChange} placeholder="John Doe" />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label>Age</label>
              <input type="number" name="age" required value={data.age} onChange={handleChange} />
            </div>
          </div>

          <div className="grid-2">
            <div style={{ marginBottom: '1rem' }}>
              <label>Gender</label>
              <select name="gender" value={data.gender} onChange={handleChange}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label>Weight (kg)</label>
              <input type="number" name="weight" required value={data.weight} onChange={handleChange} />
            </div>
          </div>

          <div className="grid-2">
            <div style={{ marginBottom: '1rem' }}>
              <label>Country</label>
              <select name="country" value={data.country} onChange={handleChange}>
                {Object.keys(COUNTRY_DATA).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label>State</label>
              <select name="state" value={data.state} onChange={handleChange}>
                <option value="">Select State</option>
                {states.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <label>Your Primary Goal</label>
          <select name="goal" value={data.goal} onChange={handleChange} style={{ border: '2px solid var(--primary)', background: '#f0fdf4', marginBottom: '1.5rem' }}>
            <option value="Weight Loss">Weight Loss</option>
            <option value="Muscle Gain">Muscle Gain</option>
            <option value="Medical / Disease Management">Medical / Disease Management</option>
            <option value="Skincare">Skincare</option>
          </select>
          
          {data.goal === 'Skincare' && (
            <div className="section-card" style={{ animation: 'slideDown 0.3s ease-out' }}>
              <h4 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>📸 Face Analysis (AI Detection)</h4>
              
              <label>Skin Concern</label>
              <select name="skinConcern" value={data.skinConcern} onChange={handleChange}>
                <option value="Acne">Acne & Pimples</option>
                <option value="Dark Spots">Dark Spots & Pigmentation</option>
                <option value="Aging">Wrinkles & Aging</option>
                <option value="Dullness">Dullness & Glow</option>
              </select>

              <div style={{ marginTop: '1rem' }}>
                <label className="file-upload">
                  <input type="file" accept="image/*" onChange={handleImage} style={{ display: 'none' }} />
                  <div className="upload-btn">
                    {image ? 'Change Photo' : 'Upload Face Selfie 🤳'}
                  </div>
                </label>
              </div>

              {imagePreview && (
                <div className="preview-container" style={{ position: 'relative', marginTop: '1.5rem', borderRadius: '12px', overflow: 'hidden', border: '2px solid var(--primary)' }}>
                   <img 
                    ref={imageRef}
                    src={imagePreview} 
                    alt="Skin preview" 
                    style={{ width: '100%', display: 'block' }} 
                    onLoad={() => setDetections([...detections])} // Trigger redraw
                  />
                  <canvas 
                    ref={canvasRef}
                    style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
                  />
                  {isAnalyzing && (
                    <div className="analyzing-overlay">
                      <div className="loader"></div>
                      <p>AI analyzing skin conditions...</p>
                    </div>
                  )}
                </div>
              )}
              {detections.length > 0 && <p style={{ color: 'var(--primary)', fontWeight: 'bold', marginTop: '1rem' }}>✅ {detections.length} Issues detected and marked in red.</p>}
            </div>
          )}

          {data.goal === 'Medical / Disease Management' && (
            <div className="section-card" style={{ animation: 'slideDown 0.3s ease-out' }}>
              <h4 style={{ color: 'var(--secondary)', marginBottom: '1rem' }}>🏥 Medical Profile</h4>
              
              <label>Condition</label>
              <select name="disease" value={data.disease} onChange={handleChange}>
                <option value="Diabetes">Diabetes</option>
                <option value="Hypertension">Hypertension (High BP)</option>
                <option value="Thyroid">Thyroid</option>
                <option value="PCOS">PCOS / Hormonal</option>
                <option value="Kidney Disease">Kidney Disease</option>
              </select>
              
              <label>Severity Level</label>
              <select name="level" value={data.level} onChange={handleChange}>
                <option value="Mild">Mild</option>
                <option value="Moderate">Moderate</option>
                <option value="Severe">Severe</option>
              </select>
            </div>
          )}
          
          <button type="submit" disabled={isAnalyzing} style={{ marginTop: '2rem', width: '100%' }}>
            {isAnalyzing ? 'Processing AI...' : 'Generate My 7-Day AI Plan 🚀'}
          </button>
        </form>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .section-card {
          padding: 1.5rem;
          background: #f8fafc;
          border-radius: 16px;
          border: 1px solid var(--border);
          margin-bottom: 1.5rem;
        }
        .file-upload .upload-btn {
          cursor: pointer;
          background: white;
          border: 2px dashed var(--primary);
          padding: 1.5rem;
          text-align: center;
          border-radius: 12px;
          color: var(--primary);
          font-weight: bold;
          transition: 0.2s;
        }
        .file-upload .upload-btn:hover {
          background: #f0fdf4;
        }
        .analyzing-overlay {
          position: absolute;
          inset: 0;
          background: rgba(255,255,255,0.7);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: var(--primary);
          font-weight: bold;
        }
        .loader {
          border: 4px solid #f3f3f3;
          border-top: 4px solid var(--primary);
          border-radius: 50%;
          width: 30px;
          height: 30px;
          animation: spin 1s linear infinite;
          margin-bottom: 0.5rem;
        }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @keyframes slideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
      `}} />
    </div>
  );
}
