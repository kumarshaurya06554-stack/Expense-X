import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, LogOut, CheckCircle2 } from 'lucide-react';
import CategoryIcon from '../components/CategoryIcon';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../hooks/useTheme';
import { CURRENCY_OPTIONS } from '../utils/formatters';
import { USER_MODES } from '../utils/modeConfig';
import { isValidEmail } from '../utils/validators';

export default function Settings() {
  const navigate = useNavigate();
  const { user, updateProfile, updateMode, logout } = useAuth();
  const { currency, setCurrency } = useFinance();
  const { theme, setTheme } = useTheme();

  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [error, setError] = useState('');
  const [savedMessage, setSavedMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [switchingMode, setSwitchingMode] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profile.name.trim()) {
      setError('Name is required.');
      return;
    }
    if (!isValidEmail(profile.email)) {
      setError('Enter a valid email address.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await updateProfile(profile);
      setSavedMessage('Profile saved to database.');
      setTimeout(() => setSavedMessage(''), 2500);
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleModeSwitch = async (nextMode) => {
    if (nextMode === user?.user_mode || switchingMode) return;
    setError('');
    setSwitchingMode(true);
    try {
      await updateMode(nextMode);
      setSavedMessage('Account mode updated and mode categories added.');
      setTimeout(() => setSavedMessage(''), 2500);
    } catch (err) {
      setError(err.message || 'Failed to switch mode.');
    } finally {
      setSwitchingMode(false);
    }
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Manage your profile, active ExpenseX mode, theme, currency, and account controls.
          </p>
        </div>
      </div>

      {savedMessage && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{savedMessage}</span>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">User Mode</h2>
            <p className="card-subtitle">
              Switch between Student, Gym Owner, Working Professional, or Company dashboards.
              Existing transactions and custom categories are preserved.
            </p>
          </div>
        </div>
        <div className="grid-4">
          {USER_MODES.map((mode) => {
            const active = user?.user_mode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                disabled={switchingMode}
                onClick={() => handleModeSwitch(mode.id)}
                className="card"
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  padding: 16,
                  borderColor: active ? 'var(--color-primary)' : 'var(--border-color)',
                  borderWidth: active ? 2 : 1,
                  background: active ? 'var(--color-primary-soft)' : 'var(--bg-subtle)',
                }}
              >
                <div className="flex-between" style={{ marginBottom: 8 }}>
                  <CategoryIcon
                    name={mode.icon}
                    size={18}
                    color={active ? 'var(--color-primary-dark)' : 'var(--text-secondary)'}
                  />
                  {active && <span className="badge badge-emerald">Active</span>}
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{mode.label}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {mode.description}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">User Profile</h2>
              <p className="card-subtitle">Personal account information</p>
            </div>
          </div>
          <form onSubmit={handleProfileSave} className="stack-md" noValidate>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Theme & Currency</h2>
              <p className="card-subtitle">Appearance and display currency preferences</p>
            </div>
          </div>
          <div className="stack-md">
            <div>
              <div className="form-label" style={{ marginBottom: 8 }}>
                Theme Preference
              </div>
              <div style={{ display: 'inline-flex', gap: 6, padding: 4, borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className="btn btn-sm"
                  style={{
                    background: theme === 'light' ? 'var(--bg-surface)' : 'transparent',
                    color: theme === 'light' ? 'var(--color-primary-dark)' : 'var(--text-muted)',
                  }}
                >
                  <Sun size={15} /> Light
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className="btn btn-sm"
                  style={{
                    background: theme === 'dark' ? 'var(--bg-surface)' : 'transparent',
                    color: theme === 'dark' ? 'var(--color-primary-dark)' : 'var(--text-muted)',
                  }}
                >
                  <Moon size={15} /> Dark
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Currency</label>
              <select
                className="form-control"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                {CURRENCY_OPTIONS.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Account Settings</h2>
            <p className="card-subtitle">Authenticated session management</p>
          </div>
        </div>
        <div className="flex-between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Signed in as <strong>{user?.email}</strong>
          </span>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            <LogOut size={15} /> Logout
          </button>
        </div>
      </section>
    </div>
  );
}
