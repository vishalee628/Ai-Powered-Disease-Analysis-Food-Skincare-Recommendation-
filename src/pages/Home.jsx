import { useContext } from 'react';
import { AppContext } from '../AppContext';

export default function Home() {
  const { userData, schedule, waterGoal } = useContext(AppContext);

  return (
    <>
      <div className="flex-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h2>Welcome back, {userData.name}!</h2>
          <p className="text-muted">Here is your daily health dashboard.</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="badge">{userData.disease} ({userData.level})</div>
          <h3 style={{ marginTop: '0.5rem', color: 'var(--secondary)' }}>{userData.score} Points</h3>
        </div>
      </div>

      <div className="grid-2">
        <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
          <h3>Today's Diet Summary</h3>
          {schedule ? (
            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="flex-between">
                <strong>Breakfast</strong> <span className="text-muted">{schedule.schedule.breakfast.time}</span>
              </div>
              <div className="flex-between">
                <strong>Lunch</strong> <span className="text-muted">{schedule.schedule.lunch.time}</span>
              </div>
              <div className="flex-between">
                <strong>Snack</strong> <span className="text-muted">{schedule.schedule.evening_snack.time}</span>
              </div>
              <div className="flex-between">
                <strong>Dinner</strong> <span className="text-muted">{schedule.schedule.dinner.time}</span>
              </div>
            </div>
          ) : (
            <p>Loading schedule...</p>
          )}
        </div>

        <div className="card" style={{ borderLeft: '4px solid var(--secondary)' }}>
          <h3>Water Intake Goal</h3>
          <div className="water-graphic">💧 {waterGoal} ml</div>
          <p className="text-muted" style={{ textAlign: 'center' }}>Drink water to stay hydrated!</p>
          
          <div style={{ marginTop: '1rem' }}>
            <div className="flex-between" style={{ marginBottom: '0.5rem' }}>
              <span>Morning</span> <span>{Math.round(waterGoal * 0.4)} ml</span>
            </div>
            <div className="flex-between" style={{ marginBottom: '0.5rem' }}>
              <span>Afternoon</span> <span>{Math.round(waterGoal * 0.4)} ml</span>
            </div>
            <div className="flex-between">
              <span>Evening</span> <span>{Math.round(waterGoal * 0.2)} ml</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
