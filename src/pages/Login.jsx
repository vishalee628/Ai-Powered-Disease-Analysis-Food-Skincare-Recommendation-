import { useState, useContext } from 'react';
import { AppContext } from '../AppContext.jsx';

export default function Login() {
  const { loginUser, navigateTo } = useContext(AppContext);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    loginUser(email, pass);
  };

  return (
    <div className="auth-container">
      <div className="card" style={{ maxWidth: '400px', width: '100%', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '1rem', color: 'var(--secondary)' }}>Welcome Back</h2>
        <p className="text-muted" style={{ marginBottom: '2rem' }}>Sign in to your HealthTech account</p>
        
        <form onSubmit={handleLogin}>
          <input type="email" placeholder="Email Address" required value={email} onChange={e => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" required value={pass} onChange={e => setPass(e.target.value)} />
          
          <button type="submit">Sign In</button>
        </form>
        
        <p style={{ marginTop: '1.5rem', fontSize: '0.9rem' }}>
          Don't have an account? <span onClick={() => navigateTo('register')} style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}>Sign up</span>
        </p>
      </div>
    </div>
  );
}
