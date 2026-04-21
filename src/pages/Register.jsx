import { useState, useContext } from 'react';
import { AppContext } from '../AppContext.jsx';

export default function Register() {
  const { loginUser, navigateTo } = useContext(AppContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:5000/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password: pass })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      // Automatically log in after successful signup (mocking the login for now as per current AppContext)
      loginUser(email, pass);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="card" style={{ maxWidth: '400px', width: '100%', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '1rem', color: 'var(--primary)' }}>Create Account</h2>
        <p className="text-muted" style={{ marginBottom: '2rem' }}>Start your AI health journey today</p>
        
        <form onSubmit={handleRegister}>
          {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', fontSize: '0.85rem' }}>{error}</div>}
          
          <input type="text" placeholder="Full Name" required value={name} onChange={e => setName(e.target.value)} disabled={loading} />
          <input type="email" placeholder="Email Address" required value={email} onChange={e => setEmail(e.target.value)} disabled={loading} />
          <input type="password" placeholder="Password" required value={pass} onChange={e => setPass(e.target.value)} disabled={loading} />
          
          <button type="submit" disabled={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
        
        <p style={{ marginTop: '1.5rem', fontSize: '0.9rem' }}>
          Already have an account? <span onClick={() => navigateTo('login')} style={{ color: 'var(--secondary)', cursor: 'pointer', fontWeight: 600 }}>Sign in</span>
        </p>
      </div>
    </div>
  );
}
