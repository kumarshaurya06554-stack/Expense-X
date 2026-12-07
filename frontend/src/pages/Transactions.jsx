import { useState, useMemo, useEffect } from 'react';
import { Plus, Download, Search, RotateCcw } from 'lucide-react';
import TransactionTable from '../components/TransactionTable';
import TransactionForm from '../components/TransactionForm';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import { useFinance } from '../context/FinanceContext';
import { useDebounce } from '../hooks/useDebounce';
import { exportToCsv } from '../utils/csvExport';

const PAGE_SIZE = 25;

const DEFAULT_FILTERS = {
  search: '',
  type: 'all',
  category: 'all',
  dateFrom: '',
  dateTo: '',
};

export default function Transactions() {
  const {
    transactions,
    categories,
    searchQuery,
    isLoading,
    error,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useFinance();

  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS, search: searchQuery });
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [actionError, setActionError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const debouncedSearch = useDebounce(filters.search, 180);

  useEffect(() => {
    setFilters((prev) => ({ ...prev, search: searchQuery }));
  }, [searchQuery]);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 2500);
  };

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (
        q &&
        !tx.title.toLowerCase().includes(q) &&
        !tx.category.toLowerCase().includes(q) &&
        !(tx.note || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      if (filters.type !== 'all' && tx.type !== filters.type) return false;
      if (filters.category !== 'all' && tx.category !== filters.category) return false;
      if (filters.dateFrom && tx.date < filters.dateFrom) return false;
      if (filters.dateTo && tx.date > filters.dateTo) return false;
      return true;
    });
  }, [transactions, debouncedSearch, filters.type, filters.category, filters.dateFrom, filters.dateTo]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedTransactions = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, filters.type, filters.category, filters.dateFrom, filters.dateTo]);

  const handleExportCsv = () => {
    exportToCsv(
      'expensex-transactions.csv',
      ['Date', 'Title', 'Type', 'Category', 'Amount', 'Note'],
      filtered.map((tx) => [tx.date, tx.title, tx.type, tx.category, tx.amount, tx.note || ''])
    );
  };

  const handleDelete = async (id) => {
    setActionError('');
    try {
      await deleteTransaction(id);
      showSuccess('Transaction deleted.');
    } catch (err) {
      setActionError(err.message || 'Could not delete transaction.');
    }
  };

  if (isLoading && transactions.length === 0) {
    return <LoadingSpinner label="Loading transactions..." />;
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">
            Search, filter, add, edit, delete, and export your financial records.
          </p>
        </div>
        <div className="flex-center">
          <button type="button" className="btn btn-secondary" onClick={handleExportCsv}>
            <Download size={16} /> Export CSV
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setActionError('');
              setEditingTx(null);
              setModalOpen(true);
            }}
          >
            <Plus size={18} /> Add Transaction
          </button>
        </div>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {(actionError || error) && !modalOpen && (
        <div className="alert alert-danger">{actionError || error}</div>
      )}

      <section className="card">
        <div className="stack-md">
          <div className="filter-toolbar">
            <div style={{ position: 'relative', flex: '2 1 220px' }}>
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: 36, width: '100%' }}
                placeholder="Search title, category, or note..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>

            <select
              className="form-control"
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              aria-label="Filter by type"
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>

            <select
              className="form-control"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            <input
              type="date"
              className="form-control"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              aria-label="Start date"
            />

            <input
              type="date"
              className="form-control"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              aria-label="End date"
            />

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setFilters(DEFAULT_FILTERS)}
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>

          <TransactionTable
            transactions={paginatedTransactions}
            onEdit={(tx) => {
              setActionError('');
              setEditingTx(tx);
              setModalOpen(true);
            }}
            onDelete={handleDelete}
          />

          {filtered.length > PAGE_SIZE && (
            <div className="flex-between" style={{ paddingTop: 8, borderTop: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of{' '}
                {filtered.length} transactions
              </span>
              <div className="flex-center">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                  Page {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        title={editingTx ? 'Edit Transaction' : 'Add Transaction'}
      >
        {actionError && (
          <div className="alert alert-danger" style={{ marginBottom: 14 }}>
            {actionError}
          </div>
        )}
        <TransactionForm
          initialData={editingTx}
          categories={categories}
          onSubmit={async (data) => {
            try {
              setActionError('');
              if (editingTx) {
                await updateTransaction(editingTx.id, data);
                showSuccess('Transaction updated.');
              } else {
                await addTransaction(data);
                showSuccess('Transaction added.');
              }
              setModalOpen(false);
              setEditingTx(null);
            } catch (err) {
              setActionError(err.message || 'Failed to save transaction.');
            }
          }}
          onCancel={() => {
            setModalOpen(false);
            setEditingTx(null);
          }}
        />
      </Modal>
    </div>
  );
}
