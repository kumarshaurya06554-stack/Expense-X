import { memo, useMemo } from 'react';
import { ArrowDownLeft, ArrowUpRight, Edit2, Trash2, ReceiptText } from 'lucide-react';
import EmptyState from './EmptyState';
import CategoryIcon from './CategoryIcon';
import { useFinance } from '../context/FinanceContext';
import { formatDate } from '../utils/formatters';

function TransactionTable({ transactions, onEdit, onDelete, showActions = true }) {
  const { categories, formatMoney } = useFinance();

  const categoryMap = useMemo(() => {
    const map = new Map();
    for (const c of categories) {
      map.set(c.name, c);
    }
    return map;
  }, [categories]);

  if (!transactions || transactions.length === 0) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="No transactions found"
        description="Try adjusting your search or filters, or add a new income/expense entry."
      />
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Transaction</th>
            <th>Category</th>
            <th>Type</th>
            <th>Date</th>
            <th style={{ textAlign: 'right' }}>Amount</th>
            {showActions && <th style={{ textAlign: 'right' }}>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const isIncome = tx.type === 'income';
            const catMeta = categoryMap.get(tx.category) || { icon: 'Tag', color: '#64748b' };
            return (
              <tr key={tx.id}>
                <td>
                  <div className="flex-center">
                    <span
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: isIncome ? 'var(--color-primary-soft)' : 'var(--color-danger-soft)',
                        color: isIncome ? 'var(--color-primary-dark)' : 'var(--color-danger)',
                      }}
                    >
                      {isIncome ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600 }}>{tx.title}</div>
                      {tx.note && (
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{tx.note}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td>
                  <span className="badge badge-neutral">
                    <CategoryIcon name={catMeta.icon} size={13} color={catMeta.color} />
                    {tx.category}
                  </span>
                </td>
                <td>
                  <span className={`badge ${isIncome ? 'badge-emerald' : 'badge-danger'}`}>
                    {isIncome ? 'Income' : 'Expense'}
                  </span>
                </td>
                <td style={{ color: 'var(--text-muted)' }}>{formatDate(tx.date)}</td>
                <td
                  style={{
                    textAlign: 'right',
                    fontWeight: 700,
                    fontVariantNumeric: 'tabular-nums',
                    color: isIncome ? 'var(--color-primary-dark)' : 'var(--color-danger)',
                  }}
                >
                  {isIncome ? '+' : '-'}
                  {formatMoney(tx.amount)}
                </td>
                {showActions && (
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 4 }}>
                      {onEdit && (
                        <button
                          type="button"
                          className="btn-icon"
                          onClick={() => onEdit(tx)}
                          title="Edit transaction"
                          aria-label={`Edit ${tx.title}`}
                        >
                          <Edit2 size={15} />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          className="btn-icon danger"
                          onClick={() => onDelete(tx.id)}
                          title="Delete transaction"
                          aria-label={`Delete ${tx.title}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default memo(TransactionTable);
