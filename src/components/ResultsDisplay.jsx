import React from 'react';

export default function ResultsDisplay({ results }) {
  const { 
    safe, 
    message, 
    recommendations, 
    nutrition, 
    predicted_food,
    user_name,
    foods_to_eat,
    foods_to_avoid
  } = results;

  const isUnknown = nutrition.calories === 0;

  return (
    <div className={`glass-panel animated result-card ${!safe ? 'danger' : ''}`}>
      <h2 style={{ marginBottom: '0.5rem' }}>
        Hi {user_name ? user_name.split(' ')[0] : 'there'},
      </h2>
      
      <p style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
        We detected: <strong style={{ color: 'var(--primary)', textTransform: 'capitalize' }}>{predicted_food}</strong>
      </p>

      {isUnknown && !foods_to_eat ? (
        <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px' }}>
          <p>Sorry, we don't have nutrition data for this food yet.</p>
        </div>
      ) : (
        <>
          <div className={safe ? 'safe-badge' : 'unsafe-badge'}>
            {safe ? '✅ Safe to Eat' : '❌ Use Caution'}
          </div>

          <p style={{ marginTop: '1.5rem', fontWeight: 600 }}>{message}</p>
          
          <div className="nutrition-grid">
            <div className="nutrition-item">
              <div className="nutrition-value">{nutrition.calories}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Calories</div>
            </div>
            <div className="nutrition-item">
              <div className="nutrition-value">{nutrition.carbs}g</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Carbs</div>
            </div>
            <div className="nutrition-item">
              <div className="nutrition-value">{nutrition.protein}g</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Protein</div>
            </div>
            <div className="nutrition-item">
              <div className="nutrition-value">{nutrition.fat}g</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Fat</div>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
             <h3 style={{ fontSize: '1.1rem', color: 'var(--accent)' }}>✅ Recommended Foods to Eat</h3>
             <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-main)' }}>
               {foods_to_eat?.map((food, idx) => (
                 <li key={idx} style={{ marginBottom: '0.3rem' }}>{food}</li>
               ))}
             </ul>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
             <h3 style={{ fontSize: '1.1rem', color: 'var(--danger)' }}>❌ Foods to Avoid</h3>
             <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-main)' }}>
               {foods_to_avoid?.map((food, idx) => (
                 <li key={idx} style={{ marginBottom: '0.3rem' }}>{food}</li>
               ))}
             </ul>
          </div>

          <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>Scan Tips</h3>
            <ul style={{ paddingLeft: '1.5rem', margin: 0, color: 'var(--text-main)' }}>
              {recommendations.map((rec, idx) => (
                <li key={idx} style={{ marginBottom: '0.5rem' }}>{rec}</li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
