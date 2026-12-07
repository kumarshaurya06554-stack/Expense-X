import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import CategoryIcon from '../components/CategoryIcon';
import { useAuth } from '../context/AuthContext';
import { USER_MODES } from '../utils/modeConfig';

export default function ModeSelection() {
  const navigate = useNavigate();
  const { user, updateMode } = useAuth();
  const [selectedMode, setSelectedMode] = useState(user?.user_mode || 'working_professional');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (user?.user_mode) {
    return <Navigate to="/" replace />;
  }

  const handleContinue = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await updateMode(selectedMode);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to save selected mode.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-app)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 20px',
      }}
    >
      <div className="card" style={{ maxWidth: 820, width: '100%', padding: 32 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <span className="brand-badge" style={{ marginBottom: 12 }}>
            X
          </span>
          <h1 className="page-title">Choose Your ExpenseX Mode</h1>
          <p className="page-subtitle">
            Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ''}! Select the profile that best
            matches how you track your finances. You can change this later in Settings.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: 16 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleContinue} className="stack-lg">
          <div className="grid-2">
            {USER_MODES.map((mode) => {
              const active = selectedMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setSelectedMode(mode.id)}
                  className="card card-hover"
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderColor: active ? 'var(--color-primary)' : 'var(--border-color)',
                    borderWidth: active ? 2 : 1,
                    background: active ? 'var(--color-primary-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <div className="flex-between" style={{ marginBottom: 10 }}>
                    <span className="summary-icon emerald">
                      <CategoryIcon name={mode.icon} size={20} />
                    </span>
                    {active && (
                      <span
                        className="flex-center"
                        style={{ color: 'var(--color-primary-dark)', fontSize: '0.8rem', fontWeight: 700 }}
                      >
                        <CheckCircle2 size={16} /> Selected
                      </span>
                    )}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                    {mode.label}
                  </div>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    {mode.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving Mode...' : 'Continue to Dashboard'} {!saving && <ArrowRight size={16} />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
