import { useContext } from 'react';
import { AppContext } from './AppContext.jsx';

// Import Pages
import Home from './pages/Home.jsx';
import DietPlan from './pages/DietPlan.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import Profile from './pages/Profile.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Progress from './pages/Progress.jsx';
import SkinCare from './pages/SkinCare.jsx';

function TopNavbar() {
  const { isLoggedIn, logoutUser, currentTab, setCurrentTab } = useContext(AppContext);
  const isActive = (tab) => currentTab === tab ? 'nav-item active' : 'nav-item';

  return (
    <nav className="top-navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <h2 style={{ color: 'var(--primary)', margin: 0, cursor: 'pointer' }} onClick={() => setCurrentTab('home')}>🥗 AI Diet</h2>
      </div>
      
      {isLoggedIn ? (
        <div className="nav-links">
          <div className={isActive('home')} onClick={() => setCurrentTab('home')}>Home</div>
          <div className={isActive('plan')} onClick={() => setCurrentTab('plan')}>Diet Plan</div>
          <div className={isActive('progress')} onClick={() => setCurrentTab('progress')}>Progress</div>
          <div className={isActive('leaderboard')} onClick={() => setCurrentTab('leaderboard')}>Leaderboard</div>
          <div className={isActive('skincare')} onClick={() => setCurrentTab('skincare')}>Skin Analysis</div>
          <div className={isActive('profile')} onClick={() => setCurrentTab('profile')}>Profile</div>
          <div className="nav-item" onClick={() => logoutUser()} style={{ color: 'var(--danger)' }}>Logout</div>
        </div>
      ) : (
        <div className="nav-links">
          <div className={isActive('login')} onClick={() => setCurrentTab('login')}>Sign In</div>
          <button style={{ padding: '8px 20px', width: 'auto' }} onClick={() => setCurrentTab('register')}>Sign Up</button>
        </div>
      )}
    </nav>
  );
}

function App() {
  const { isLoggedIn, userData, currentTab } = useContext(AppContext);

  let activeComponent = null;

  if (!isLoggedIn) {
    if (currentTab === 'register') activeComponent = <Register />;
    else activeComponent = <Login />;
  } else {
    // Force onboarding if age or weight are missing
    if (!userData.age || !userData.weight) {
      activeComponent = <Onboarding />;
    } else {
      switch (currentTab) {
        case 'plan': activeComponent = <DietPlan />; break;
        case 'leaderboard': activeComponent = <Leaderboard />; break;
        case 'profile': activeComponent = <Profile />; break;
        case 'progress': activeComponent = <Progress />; break;
        case 'skincare': activeComponent = <SkinCare />; break;
        default: activeComponent = <Home />; break;
      }
    }
  }

  return (
    <div className="app-container">
      <TopNavbar />
      <div className="content-area">
        {activeComponent}
      </div>
    </div>
  );
}

export default App;
