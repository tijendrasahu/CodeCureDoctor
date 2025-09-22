import React, { useEffect, useState } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import Splash from './pages/Splash';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Issues from './pages/Issues';
import PatientDetail from './pages/PatientDetail';
import VideoCall from './pages/VideoCall';
import VideoTest from './pages/VideoTest';
import './styles/theme.css';

function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('jwt'));
  const location = useLocation();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem('jwt'));
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem('jwt');
    localStorage.removeItem('doctor_id');
    setIsLoggedIn(false);
    window.location.href = '/login';
  };

  const isAuthPage = ['/login', '/register'].includes(location.pathname);

  return (
    <div className="app-root">
      <header className="app-header">
        <Link to="/" className="brand">
          TeleMed Pro
        </Link>
        
        {!isAuthPage && (
          <nav className="nav">
            {isLoggedIn ? (
              <>
                <Link to="/dashboard" className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>
                  📊 Dashboard
                </Link>
                <Link to="/issues" className={`nav-link ${location.pathname === '/issues' ? 'active' : ''}`}>
                  📋 Issues
                </Link>
                <Link to="/video-test" className={`nav-link ${location.pathname === '/video-test' ? 'active' : ''}`}>
                  🎥 Video Test
                </Link>
                <button onClick={handleLogout} className="btn btn-secondary">
                  🚪 Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link">Login</Link>
                <Link to="/register" className="nav-link">Register</Link>
              </>
            )}
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} 
              className="icon-btn"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </nav>
        )}
      </header>
      
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Splash />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/issues" element={<Issues />} />
          <Route path="/patient/:id" element={<PatientDetail />} />
          <Route path="/video/:roomId" element={<VideoCall />} />
          <Route path="/video-test" element={<VideoTest />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
