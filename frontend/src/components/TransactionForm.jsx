import { useEffect, useState } from 'react';
import { validateTransaction } from '../utils/validators';

export default function TransactionForm({ initialData = null, categories, onSubmit, onCancel }) {
  const [values, setValues] = useState({
    title: '',
    amount: '',
    type: 'expense',
    category: '',
    date: new Date().toISOString().slice(0, 10),
    note: '',
  });
  const [errors, setErrors] = useState({});

  const filteredCategories = categories.filter((c) => c.type === values.type);

  useEffect(() => {
    if (initialData) {
      setValues({
        title: initialData.title || '',
        amount: String(initialData.amount ?? ''),
        type: initialData.type || 'expense',
        category: initialData.category || '',
        date: initialData.date || new Date().toISOString().slice(0, 10),
        note: initialData.note || '',
      });
    } else {
      const firstExpense = categories.find((c) => c.type === 'expense')?.name || '';
      setValues((prev) => ({ ...prev, category: prev.category || firstExpense }));
    }
  }, [initialData, categories]);

  const handleTypeSwitch = (nextType) => {
    const firstMatch = categories.find((c) => c.type === nextType)?.name || '';
    setValues((prev) => ({
      ...prev,
      type: nextType,
      category: firstMatch,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateTransaction(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    onSubmit(values);
  };

  return (
    <form onSubmit={handleSubmit} className="stack-md" noValidate>
      <div style={{ display: 'inline-flex', padding: 4, borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', alignSelf: 'flex-start', gap: 4 }}>
        {['expense', 'income'].map((txType) => (
          <button
            key={txType}
            type="button"
            onClick={() => handleTypeSwitch(txType)}
            style={{
              padding: '6px 14px',
              borderRadius: 7,
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.84rem',
              fontWeight: 600,
              textTransform: 'capitalize',
              background: values.type === txType ? 'var(--bg-surface)' : 'transparent',
              color: values.type === txType ? 'var(--color-primary-dark)' : 'var(--text-muted)',
              boxShadow: values.type === txType ? 'var(--shadow-sm)' : 'none',
            }}
          >
            {txType}
          </button>
        ))}
      </div>

      <div className="form-grid">
        <div className="form-group full">
          <label className="form-label">Title</label>
          <input
            type="text"
            className="form-control"
            placeholder={values.type === 'income' ? 'e.g., Monthly Salary' : 'e.g., Grocery Shopping'}
            value={values.title}
            onChange={(e) => setValues((prev) => ({ ...prev, title: e.target.value }))}
          />
          {errors.title && <span className="form-error">{errors.title}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Amount</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            className="form-control"
            placeholder="0.00"
            value={values.amount}
            onChange={(e) => setValues((prev) => ({ ...prev, amount: e.target.value }))}
          />
          {errors.amount && <span className="form-error">{errors.amount}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Date</label>
          <input
            type="date"
            className="form-control"
            value={values.date}
            onChange={(e) => setValues((prev) => ({ ...prev, date: e.target.value }))}
          />
          {errors.date && <span className="form-error">{errors.date}</span>}
        </div>

        <div className="form-group full">
          <label className="form-label">Category</label>
          <select
            className="form-control"
            value={values.category}
            onChange={(e) => setValues((prev) => ({ ...prev, category: e.target.value }))}
          >
            <option value="">Select category</option>
            {filteredCategories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.category && <span className="form-error">{errors.category}</span>}
        </div>

        <div className="form-group full">
          <label className="form-label">Note (Optional)</label>
          <textarea
            rows={2}
            className="form-control"
            placeholder="Add details..."
            value={values.note}
            onChange={(e) => setValues({ ...values, note: e.target.value })}
          />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary">
          {initialData ? 'Save Changes' : 'Add Transaction'}
        </button>
      </div>
    </form>
  );
}
