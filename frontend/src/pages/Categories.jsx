import { useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import CategoryIcon, { CATEGORY_ICON_OPTIONS } from '../components/CategoryIcon';
import { useFinance } from '../context/FinanceContext';
import { validateCategory } from '../utils/validators';

const COLOR_SWATCHES = ['#10b981', '#0f172a', '#0ea5e9', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Categories() {
  const { categories, isLoading, error, addCategory, updateCategory, deleteCategory } = useFinance();

  const [filterType, setFilterType] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [values, setValues] = useState({ name: '', type: 'expense', icon: 'Tag', color: '#10b981' });
  const [errors, setErrors] = useState({});
  const [actionError, setActionError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const visibleCategories =
    filterType === 'all' ? categories : categories.filter((c) => c.type === filterType);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 2500);
  };

  const openCreate = () => {
    setActionError('');
    setEditingCat(null);
    setValues({ name: '', type: 'expense', icon: 'Utensils', color: '#10b981' });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setActionError('');
    setEditingCat(cat);
    setValues({ name: cat.name, type: cat.type, icon: cat.icon, color: cat.color || '#10b981' });
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setActionError('');
    const errs = validateCategory(values);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    try {
      if (editingCat) {
        await updateCategory(editingCat.id, values);
        showSuccess('Category updated.');
      } else {
        await addCategory(values);
        showSuccess('Category created.');
      }
      setModalOpen(false);
    } catch (err) {
      setActionError(err.message || 'Failed to save category.');
    }
  };

  const handleDelete = async (id) => {
    setActionError('');
    try {
      await deleteCategory(id);
      showSuccess('Category deleted.');
    } catch (err) {
      setActionError(err.message || 'Cannot delete category.');
    }
  };

  if (isLoading && categories.length === 0) {
    return <LoadingSpinner label="Loading categories..." />;
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Categories</h1>
          <p className="page-subtitle">Manage custom income and expense categories with icons.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} /> Add Category
        </button>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {(actionError || error) && !modalOpen && (
        <div className="alert alert-danger">{actionError || error}</div>
      )}

      <div style={{ display: 'inline-flex', gap: 6, padding: 4, borderRadius: 10, background: 'var(--bg-surface)', border: '1px solid var(--border-color)', alignSelf: 'flex-start' }}>
        {['all', 'expense', 'income'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilterType(t)}
            style={{
              padding: '6px 14px',
              borderRadius: 7,
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.84rem',
              fontWeight: 600,
              textTransform: 'capitalize',
              background: filterType === t ? 'var(--color-primary-soft)' : 'transparent',
              color: filterType === t ? 'var(--color-primary-dark)' : 'var(--text-muted)',
            }}
          >
            {t === 'all' ? 'All Categories' : t}
          </button>
        ))}
      </div>

      <div className="grid-3">
        {visibleCategories.map((cat) => (
          <div key={cat.id} className="card card-hover">
            <div className="flex-between">
              <div className="flex-center" style={{ gap: 12 }}>
                <span
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: `${cat.color || '#10b981'}1a`,
                  }}
                >
                  <CategoryIcon name={cat.icon} size={20} color={cat.color || '#10b981'} />
                </span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{cat.name}</div>
                  <span className={`badge ${cat.type === 'income' ? 'badge-emerald' : 'badge-neutral'}`}>
                    {cat.type}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  type="button"
                  className="btn-icon"
                  onClick={() => openEdit(cat)}
                  aria-label={`Edit ${cat.name}`}
                >
                  <Edit2 size={15} />
                </button>
                <button
                  type="button"
                  className="btn-icon danger"
                  onClick={() => handleDelete(cat.id)}
                  aria-label={`Delete ${cat.name}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCat ? 'Edit Category' : 'Add Custom Category'}
      >
        {actionError && (
          <div className="alert alert-danger" style={{ marginBottom: 14 }}>
            {actionError}
          </div>
        )}
        <form onSubmit={handleSubmit} className="stack-md" noValidate>
          <div className="form-grid">
            <div className="form-group full">
              <label className="form-label">Category Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g., Travel & Flights"
                value={values.name}
                onChange={(e) => setValues((prev) => ({ ...prev, name: e.target.value }))}
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Type</label>
              <select
                className="form-control"
                value={values.type}
                onChange={(e) => setValues((prev) => ({ ...prev, type: e.target.value }))}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Icon</label>
              <select
                className="form-control"
                value={values.icon}
                onChange={(e) => setValues((prev) => ({ ...prev, icon: e.target.value }))}
              >
                {CATEGORY_ICON_OPTIONS.map((iconName) => (
                  <option key={iconName} value={iconName}>
                    {iconName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group full">
              <label className="form-label">Accent Color</label>
              <div className="flex-center" style={{ flexWrap: 'wrap', gap: 10 }}>
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setValues((prev) => ({ ...prev, color: hex }))}
                    aria-label={`Color ${hex}`}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: hex,
                      border: values.color === hex ? '3px solid var(--text-primary)' : '2px solid transparent',
                      cursor: 'pointer',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingCat ? 'Save Category' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
