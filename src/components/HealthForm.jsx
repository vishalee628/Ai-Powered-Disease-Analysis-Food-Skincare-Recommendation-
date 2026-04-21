import React from 'react';

export default function HealthForm({ userData, setUserData }) {
  const handleChange = (e) => {
    setUserData({ ...userData, [e.target.name]: e.target.value });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <div>
        <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Name</label>
        <input 
          type="text" 
          name="name" 
          placeholder="e.g. John Doe" 
          value={userData.name} 
          onChange={handleChange} 
        />
      </div>
      
      <div>
        <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Age</label>
        <input 
          type="number" 
          name="age" 
          placeholder="e.g. 35" 
          value={userData.age} 
          onChange={handleChange} 
        />
      </div>

      <div>
        <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Disease</label>
        <select 
          name="Disease" 
          value={userData.diabetesStatus} 
          onChange={handleChange}
        >
          <option value="None">None</option>
          <option value="Diabetes">Diabetes</option>
          <option value="Heart Disease">Heart Disease</option>
          <option value="Kidney Disease">Kidney Disease</option>
        </select>
      </div>

 <div>
        <label style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Disease Level</label>
        <select 
          name="Disease" 
          value={userData.diabetesStatus} 
          onChange={handleChange}
        >
          <option value="None">Low</option>
          <option value="Diabetes">Normal</option>
          <option value="Heart Disease">High</option>
          <option value="Kidney Disease">Starting Stage</option>
        </select>
      </div>


    </div>
  );
}
