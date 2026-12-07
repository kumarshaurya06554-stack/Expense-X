import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, Bell, Sun, Moon, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../hooks/useTheme';
import { getInitials } from '../utils/formatters';
import { getModeConfig } from '../utils/modeConfig';

export default function Navbar({ onOpenSidebar }) {
  const { user, logout } = useAuth();
  const { searchQuery, setSearchQuery, insights } = useFinance();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const modeConfig = getModeConfig(user?.user_mode);

  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const onOutsideClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate('/transactions');
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="mobile-toggle-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <form className="navbar-search" onSubmit={handleSearchSubmit}>
          <Search size={16} className="navbar-search-icon" />
          <input
            type="search"
            placeholder="Search transactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search transactions"
          />
        </form>
      </div>

      <div className="navbar-right">
        <button
          type="button"
          className="badge badge-emerald"
          onClick={() => navigate('/settings')}
          style={{ border: 'none', cursor: 'pointer' }}
          title="Change ExpenseX mode in Settings"
        >
          {modeConfig.shortLabel}
        </button>

        <button
          type="button"
          className="nav-icon-btn"
          onClick={toggleTheme}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          aria-label="Toggle dark mode"
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        <div className="dropdown-box" ref={notifRef}>
          <button
            type="button"
            className="nav-icon-btn"
            onClick={() => {
              setShowNotifs((p) => !p);
              setShowProfile(false);
            }}
            aria-label="Notifications"
          >
            <Bell size={18} />
            {insights.length > 0 && <span className="notif-badge-dot" />}
          </button>

          {showNotifs && (
            <div className="dropdown-panel">
              <div style={{ fontWeight: 700, fontSize: '0.86rem', padding: '6px 8px', borderBottom: '1px solid var(--border-color)', marginBottom: 6 }}>
                Smart Alerts
              </div>
              <div className="stack-sm">
                {insights.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: 'var(--bg-subtle)',
                      fontSize: '0.8rem',
                    }}
                  >
                    <div style={{ fontWeight: 600 }}>{item.title}</div>
                    <div style={{ color: 'var(--text-muted)', marginTop: 2 }}>{item.message}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="dropdown-box" ref={profileRef}>
          <button
            type="button"
            className="user-pill"
            onClick={() => {
              setShowProfile((p) => !p);
              setShowNotifs(false);
            }}
          >
            <span className="user-avatar">{getInitials(user?.name)}</span>
            <span className="user-meta">
              <div className="user-meta-name">{user?.name}</div>
              <div className="user-meta-role">{user?.email}</div>
            </span>
          </button>

          {showProfile && (
            <div className="dropdown-panel narrow">
              <div style={{ padding: '6px 10px', borderBottom: '1px solid var(--border-color)', marginBottom: 6 }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{user?.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.email}</div>
              </div>
              <button
                type="button"
                className="dropdown-item-btn"
                onClick={() => {
                  setShowProfile(false);
                  navigate('/settings');
                }}
              >
                <Settings size={15} /> Settings
              </button>
              <button
                type="button"
                className="dropdown-item-btn"
                style={{ color: 'var(--color-danger)' }}
                onClick={() => {
                  setShowProfile(false);
                  logout();
                  navigate('/login');
                }}
              >
                <LogOut size={15} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
