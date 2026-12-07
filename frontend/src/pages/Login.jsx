import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { isValidEmail, validateLogin } from '../utils/validators';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [values, setValues] = useState({
    email: '',
    password: '',
    rememberMe: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const validationErrors = validateLogin(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await login(values);
      navigate('/');
    } catch (err) {
      setApiError(err.message || 'Unable to sign in. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!isValidEmail(resetEmail)) {
      setResetError('Enter a valid email address.');
      return;
    }
    setResetError('');
    setResetSent(true);
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-banner">
        <div className="brand" style={{ color: '#ffffff' }}>
          <span className="brand-badge">X</span>
          <span>ExpenseX</span>
        </div>
        <div>
          <h1>Smart clarity for every dollar you earn and spend.</h1>
          <p>
            Track income and expenses, stay ahead of monthly budgets, and uncover actionable
            spending insights with ExpenseX.
          </p>
        </div>
        <div style={{ fontSize: '0.85rem', opacity: 0.85 }}>
          Secured with JWT authentication &amp; SQLite persistence.
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card">
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700 }}>
              Sign in to ExpenseX
            </h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Enter your account credentials to access your personal dashboard.
            </p>
          </div>

          {apiError && (
            <div className="alert alert-danger" style={{ marginBottom: 16 }}>
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="stack-md" noValidate>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={values.email}
                onChange={(e) => setValues((prev) => ({ ...prev, email: e.target.value }))}
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <div className="flex-between">
                <label className="form-label">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setResetSent(false);
                    setResetEmail(values.email);
                    setForgotOpen(true);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--color-primary-dark)',
                    cursor: 'pointer',
                  }}
                >
                  Forgot password?
                </button>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  style={{ paddingRight: 40 }}
                  placeholder="••••••••"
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

            <label
              className="flex-center"
              style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', cursor: 'pointer' }}
            >
              <input
                type="checkbox"
                checked={values.rememberMe}
                onChange={(e) => setValues((prev) => ({ ...prev, rememberMe: e.target.checked }))}
                style={{ accentColor: 'var(--color-primary)' }}
              />
              <span>Remember me on this device</span>
            </label>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In'} {!submitting && <ArrowRight size={16} />}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 20 }}>
            Don’t have an account?{' '}
            <Link to="/register" style={{ color: 'var(--color-primary-dark)', fontWeight: 600 }}>
              Create account
            </Link>
          </p>
        </div>
      </div>

      <Modal isOpen={forgotOpen} onClose={() => setForgotOpen(false)} title="Forgot Password">
        {resetSent ? (
          <div className="stack-md" style={{ textAlign: 'center' }}>
            <div style={{ color: 'var(--color-primary)', display: 'flex', justifyContent: 'center' }}>
              <CheckCircle2 size={40} />
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Password reset instructions are configured for <strong>{resetEmail}</strong> once an
              SMTP mailer is attached.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => setForgotOpen(false)}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="stack-md" noValidate>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Enter your registered email address to request a password reset.
            </p>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="you@example.com"
              />
              {resetError && <span className="form-error">{resetError}</span>}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setForgotOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Send Reset Link
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
