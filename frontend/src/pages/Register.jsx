import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import CategoryIcon from '../components/CategoryIcon';
import { useAuth } from '../context/AuthContext';
import { USER_MODES } from '../utils/modeConfig';
import { validateRegister } from '../utils/validators';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    user_mode: 'working_professional',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const validationErrors = validateRegister(values);
    if (!values.user_mode) {
      validationErrors.user_mode = 'Please select an account mode.';
    }
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await register(values);
      navigate('/');
    } catch (err) {
      setApiError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-banner">
        <div className="brand" style={{ color: '#ffffff' }}>
          <span className="brand-badge">X</span>
          <span>ExpenseX</span>
        </div>
        <div>
          <h1>Tailored finance tracking for every stage and business.</h1>
          <p>
            Choose Student, Gym Owner, Working Professional, or Company mode to unlock dedicated
            dashboards, categories, and analytics.
          </p>
        </div>
        <div style={{ fontSize: '0.85rem', opacity: 0.85 }}>
          Your personal financial data is private to your account.
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card" style={{ maxWidth: 480 }}>
          <div style={{ marginBottom: 18 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700 }}>
              Create your account
            </h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Start tracking your personal or business finances.
            </p>
          </div>

          {apiError && (
            <div className="alert alert-danger" style={{ marginBottom: 16 }}>
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="stack-md" noValidate>
            <div className="form-group">
              <label className="form-label">Select Your Mode</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                {USER_MODES.map((mode) => {
                  const selected = values.user_mode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setValues((prev) => ({ ...prev, user_mode: mode.id }))}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: selected
                          ? '2px solid var(--color-primary)'
                          : '1px solid var(--border-color)',
                        background: selected ? 'var(--color-primary-soft)' : 'var(--bg-subtle)',
                        color: selected ? 'var(--color-primary-dark)' : 'var(--text-primary)',
                        fontWeight: 600,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <CategoryIcon name={mode.icon} size={16} />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>
              {errors.user_mode && <span className="form-error">{errors.user_mode}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Alex Morgan"
                value={values.name}
                onChange={(e) => setValues((prev) => ({ ...prev, name: e.target.value }))}
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="alex@example.com"
                value={values.email}
                onChange={(e) => setValues((prev) => ({ ...prev, email: e.target.value }))}
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  style={{ paddingRight: 40 }}
                  placeholder="Minimum 6 characters"
                  value={values.password}
                  onChange={(e) => setValues((prev) => ({ ...prev, password: e.target.value }))}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="Re-enter password"
                value={values.confirmPassword}
                onChange={(e) => setValues((prev) => ({ ...prev, confirmPassword: e.target.value }))}
              />
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
              <UserPlus size={16} /> {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 20 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--color-primary-dark)', fontWeight: 600 }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
