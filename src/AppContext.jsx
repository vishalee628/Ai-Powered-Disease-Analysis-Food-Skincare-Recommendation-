import { createContext, useState, useEffect } from 'react';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentTab, setCurrentTab] = useState('login');
  
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    age: '',
    gender: 'Male',
    weight: '',
    country: 'India',
    state: '',
    goal: 'Weight Loss',
    disease: 'Diabetes',
    level: 'Moderate',
    skinConcern: 'Acne',
    score: 0,
    streak: 0
  });

  const [schedule, setSchedule] = useState(null);
  const [scheduleError, setScheduleError] = useState(null);
  const [skinReport, setSkinReport] = useState(null);
  const [skinHistory, setSkinHistory] = useState([]);
  
  // ANTI-CHEAT: Score is set ONLY from backend response, never manually
  const setScoreFromBackend = (newScore) => {
    setUserData(prev => ({ ...prev, score: newScore }));
  };

  // Navigate to a tab
  const navigateTo = (tab) => {
    setCurrentTab(tab);
  };

  const loginUser = (email, password) => {
    if (email && password) {
      setUserData(prev => ({ ...prev, email: email, name: email.split('@')[0] }));
      setIsLoggedIn(true);
      setCurrentTab('home');
      return true;
    }
    return false;
  };

  const logoutUser = () => {
    setIsLoggedIn(false);
    setUserData({
      name: '', email: '', age: '', gender: 'Male', weight: '',
      country: 'India', state: '', goal: 'Weight Loss',
      disease: 'Diabetes', level: 'Moderate', skinConcern: 'Acne',
      score: 0, streak: 0
    });
    setSchedule(null);
    setScheduleError(null);
    setSkinReport(null);
    setCurrentTab('login');
  };

  const loadSchedule = async () => {
    if (!userData.disease || !userData.level) return;
    setScheduleError(null);
    try {
      const resp = await fetch('http://localhost:5000/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const data = await resp.json();
      if (!resp.ok) {
        setScheduleError(data.error || 'Server Error');
        return;
      }
      setSchedule(data);
    } catch (e) {
      console.error(e);
      setScheduleError(`Connection Error: ${e.message}. Is the backend running at localhost:5000?`);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      loadSchedule();
    }
  }, [userData.disease, userData.level, isLoggedIn]);

  const waterGoal = userData.weight ? Math.round(Number(userData.weight) * 30) : 2100;

  return (
    <AppContext.Provider value={{ 
      userData, setUserData, schedule, scheduleError, setScoreFromBackend, 
      isLoggedIn, loginUser, logoutUser, waterGoal,
      skinReport, setSkinReport, skinHistory, setSkinHistory,
      currentTab, setCurrentTab, navigateTo
    }}>
      {children}
    </AppContext.Provider>
  );
};
