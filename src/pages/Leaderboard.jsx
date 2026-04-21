export default function Leaderboard() {
  const users = [
    { rank: 1, name: 'Alex Johnson', score: 1450, streak: 12 },
    { rank: 2, name: 'Vishal (You)', score: 120, streak: 3 },
    { rank: 3, name: 'Sarah Connor', score: 950, streak: 7 },
    { rank: 4, name: 'Mike Ross', score: 820, streak: 5 },
    { rank: 5, name: 'Emily Davis', score: 410, streak: 2 },
  ].sort((a,b) => b.score - a.score);

  return (
    <>
      <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>🏆 Leaderboard</h2>
      
      {users.map((u, i) => (
        <div className="card flex-between" key={i} style={{ 
          border: u.name.includes('You') ? '2px solid var(--primary)' : '1px solid var(--border)' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <h2 style={{ color: 'var(--text-muted)', margin: 0 }}>#{i + 1}</h2>
            <div>
              <h3 style={{ margin: 0 }}>{u.name}</h3>
              <span className="text-muted">🔥 {u.streak} day streak</span>
            </div>
          </div>
          <div className="score" style={{ fontSize: '1.5rem', margin: 0 }}>{u.score}</div>
        </div>
      ))}
    </>
  );
}
