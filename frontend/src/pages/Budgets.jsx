import { useState } from 'react';
import { Plus, AlertTriangle, Trash2, PiggyBank } from 'lucide-react';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { useFinance } from '../context/FinanceContext';
import { validateBudget } from '../utils/validators';

export default function Budgets() {
  const { categories, budgetUsage, summary, isLoading, error, formatMoney, saveBudget, deleteBudget } = useFinance();

  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const [modalOpen, setModalOpen] = useState(false);
  const [values, setValues] = useState({
    category: '',
    limit: '',
    month: summary.currentMonth,
  });
  const [errors, setErrors] = useState({});
  const [actionError, setActionError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const alertBudgets = budgetUsage.filter((b) => b.status !== 'healthy');

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 2500);
  };

  const handleOpen = () => {
    setActionError('');
    setErrors({});
    setValues({
      category: expenseCategories[0]?.name || '',
      limit: '',
      month: summary.currentMonth,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setActionError('');
    const errs = validateBudget(values);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    try {
      await saveBudget(values);
      setModalOpen(false);
      showSuccess('Monthly budget saved.');
    } catch (err) {
      setActionError(err.message || 'Failed to save budget.');
    }
  };

  const handleDelete = async (id) => {
    setActionError('');
    try {
      await deleteBudget(id);
      showSuccess('Budget deleted.');
    } catch (err) {
      setActionError(err.message || 'Could not delete budget.');
    }
  };

  if (isLoading && budgetUsage.length === 0) {
    return <LoadingSpinner label="Loading budgets..." />;
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Monthly Budgets</h1>
          <p className="page-subtitle">
            Set monthly category spending limits and track remaining allowance.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleOpen}>
          <Plus size={18} /> Set Monthly Budget
        </button>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {(actionError || error) && !modalOpen && (
        <div className="alert alert-danger">{actionError || error}</div>
      )}

      {alertBudgets.length > 0 && (
        <div className="alert alert-warning">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Budget Alert:</strong> {alertBudgets.length}{' '}
            {alertBudgets.length === 1 ? 'category is' : 'categories are'} approaching or over the
            monthly spending limit.
          </div>
        </div>
      )}

      {budgetUsage.length === 0 ? (
        <section className="card">
          <EmptyState
            icon={PiggyBank}
            title="No monthly budgets yet"
            description="Set a spending limit for any expense category to track progress and receive overspending warnings."
            action={
              <button type="button" className="btn btn-primary" onClick={handleOpen}>
                <Plus size={16} /> Set First Budget
              </button>
            }
          />
        </section>
      ) : (
        <div className="grid-3">
          {budgetUsage.map((b) => {
            const fillClass = b.status === 'exceeded' ? 'danger' : b.status === 'warning' ? 'warning' : '';
            return (
              <div key={b.id} className="card card-hover">
                <div className="flex-between" style={{ marginBottom: 14 }}>
                  <div>
                    <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>{b.category}</h3>
                    <span className="badge badge-neutral">{b.month}</span>
                  </div>
                  <button
                    type="button"
                    className="btn-icon danger"
                    onClick={() => handleDelete(b.id)}
                    aria-label={`Delete budget for ${b.category}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="stack-sm">
                  <div className="flex-between" style={{ fontSize: '0.88rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Spent</span>
                    <strong style={{ color: b.status === 'exceeded' ? 'var(--color-danger)' : 'var(--text-primary)' }}>
                      {formatMoney(b.spent)} / {formatMoney(b.limit)}
                    </strong>
                  </div>

                  <div className="progress-track">
                    <div
                      className={`progress-fill ${fillClass}`}
                      style={{ width: `${Math.min(100, b.percentage)}%` }}
                    />
                  </div>

                  <div className="flex-between" style={{ fontSize: '0.8rem' }}>
                    <span
                      style={{
                        fontWeight: 600,
                        color:
                          b.remaining < 0
                            ? 'var(--color-danger)'
                            : b.status === 'warning'
                              ? 'var(--color-warning)'
                              : 'var(--color-primary-dark)',
                      }}
                    >
                      {b.remaining < 0
                        ? `Exceeded by ${formatMoney(Math.abs(b.remaining))}`
                        : `${formatMoney(b.remaining)} remaining`}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>{b.percentage}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Set Monthly Budget">
        {actionError && (
          <div className="alert alert-danger" style={{ marginBottom: 14 }}>
            {actionError}
          </div>
        )}
        <form onSubmit={handleSubmit} className="stack-md" noValidate>
          <div className="form-grid">
            <div className="form-group full">
              <label className="form-label">Expense Category</label>
              <select
                className="form-control"
                value={values.category}
                onChange={(e) => setValues((prev) => ({ ...prev, category: e.target.value }))}
              >
                {expenseCategories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.category && <span className="form-error">{errors.category}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Monthly Limit</label>
              <input
                type="number"
                min="1"
                className="form-control"
                placeholder="500"
                value={values.limit}
                onChange={(e) => setValues((prev) => ({ ...prev, limit: e.target.value }))}
              />
              {errors.limit && <span className="form-error">{errors.limit}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Month</label>
              <input
                type="month"
                className="form-control"
                value={values.month}
                onChange={(e) => setValues((prev) => ({ ...prev, month: e.target.value }))}
              />
              {errors.month && <span className="form-error">{errors.month}</span>}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Budget
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
