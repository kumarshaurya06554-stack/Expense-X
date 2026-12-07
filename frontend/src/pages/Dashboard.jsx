import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  ArrowRight,
  Sparkles,
  AlertTriangle,
  Briefcase,
  Dumbbell,
  Users,
  Wrench,
  Building2,
  Settings,
} from 'lucide-react';
import SummaryCard from '../components/SummaryCard';
import ExpenseChart from '../components/ExpenseChart';
import TransactionTable from '../components/TransactionTable';
import Modal from '../components/Modal';
import TransactionForm from '../components/TransactionForm';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { getModeConfig } from '../utils/modeConfig';

const CARD_ICONS = {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Briefcase,
  Dumbbell,
  Users,
  Wrench,
  Building2,
  Settings,
};

export default function Dashboard() {
  const { user } = useAuth();
  const {
    transactions,
    categories,
    summary,
    monthlySeries,
    expenseByCategory,
    budgetUsage,
    insights,
    isLoading,
    error,
    formatMoney,
    addTransaction,
  } = useFinance();

  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const activeMode = getModeConfig(user?.user_mode || summary.userMode);

  if (isLoading && transactions.length === 0) {
    return <LoadingSpinner label="Loading your financial dashboard..." />;
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="flex-center" style={{ gap: 10, flexWrap: 'wrap' }}>
            <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]}</h1>
            <span className="badge badge-emerald">{activeMode.shortLabel}</span>
          </div>
          <p className="page-subtitle">
            {activeMode.description} (Period: {summary.currentMonth})
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setFormError('');
            setModalOpen(true);
          }}
        >
          <Plus size={18} /> Add Transaction
        </button>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="grid-4">
        {activeMode.cards.map((card) => (
          <SummaryCard
            key={card.label}
            label={card.label}
            value={formatMoney(card.getValue(summary))}
            icon={CARD_ICONS[card.icon] || Wallet}
            tone={card.tone}
            footer={card.getFooter(summary, formatMoney)}
          />
        ))}
      </div>

      <div className="charts-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">{activeMode.chartTitles.barTitle}</h2>
              <p className="card-subtitle">{activeMode.chartTitles.barSubtitle}</p>
            </div>
          </div>
          <ExpenseChart variant="bar" data={monthlySeries} />
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">{activeMode.chartTitles.pieTitle}</h2>
              <p className="card-subtitle">{activeMode.chartTitles.pieSubtitle}</p>
            </div>
          </div>
          <ExpenseChart variant="pie" data={expenseByCategory} />
        </section>
      </div>

      <div className="grid-3">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Monthly Spending Overview</h2>
              <p className="card-subtitle">Current month ({summary.currentMonth})</p>
            </div>
          </div>
          <div className="stack-sm">
            <div className="flex-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Monthly Income</span>
              <strong style={{ color: 'var(--color-primary-dark)' }}>
                {formatMoney(summary.monthlyIncome)}
              </strong>
            </div>
            <div className="flex-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Monthly Expenses</span>
              <strong style={{ color: 'var(--color-danger)' }}>
                {formatMoney(summary.monthlyExpenses)}
              </strong>
            </div>
            <div className="flex-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                {user?.user_mode === 'gym_owner' || user?.user_mode === 'company'
                  ? 'Monthly Net Profit'
                  : 'Net Monthly Savings'}
              </span>
              <strong>{formatMoney(summary.monthlySavings)}</strong>
            </div>
            <div className="flex-between" style={{ padding: '8px 0' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                {user?.user_mode === 'gym_owner' || user?.user_mode === 'company'
                  ? 'Profit Margin'
                  : 'Savings Rate'}
              </span>
              <span className="badge badge-emerald">{summary.savingsRate}%</span>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Budget Progress</h2>
              <p className="card-subtitle">Monthly limits by category</p>
            </div>
            <Link to="/budgets" className="btn btn-ghost btn-sm">
              Budgets <ArrowRight size={14} />
            </Link>
          </div>
          {budgetUsage.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              No monthly budgets set yet. Create one in Budgets.
            </p>
          ) : (
            <div className="stack-md">
              {budgetUsage.slice(0, 4).map((b) => {
                const barTone =
                  b.status === 'exceeded' ? 'danger' : b.status === 'warning' ? 'warning' : '';
                return (
                  <div key={b.id} className="stack-sm" style={{ gap: 6 }}>
                    <div className="flex-between" style={{ fontSize: '0.84rem' }}>
                      <span style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        {b.category}
                        {b.status !== 'healthy' && (
                          <AlertTriangle
                            size={14}
                            style={{
                              color:
                                b.status === 'exceeded' ? 'var(--color-danger)' : 'var(--color-warning)',
                            }}
                          />
                        )}
                      </span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {formatMoney(b.spent)} / {formatMoney(b.limit)}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className={`progress-fill ${barTone}`}
                        style={{ width: `${Math.min(100, b.percentage)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Smart Spending Insights</h2>
              <p className="card-subtitle">Live takeaways for {activeMode.label}</p>
            </div>
            <Sparkles size={18} style={{ color: 'var(--color-primary)' }} />
          </div>
          {insights.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Add income or expenses to unlock personalized insights.
            </p>
          ) : (
            <div className="stack-sm">
              {insights.map((item) => (
                <div key={item.id} className={`alert alert-${item.tone}`}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>{item.title}</div>
                    <div style={{ fontSize: '0.8rem', marginTop: 2 }}>{item.message}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent Transactions</h2>
            <p className="card-subtitle">Latest 5 recorded entries</p>
          </div>
          <Link to="/transactions" className="btn btn-ghost btn-sm">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <TransactionTable transactions={transactions.slice(0, 5)} showActions={false} />
      </section>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Transaction">
        {formError && (
          <div className="alert alert-danger" style={{ marginBottom: 14 }}>
            {formError}
          </div>
        )}
        <TransactionForm
          categories={categories}
          onSubmit={async (data) => {
            try {
              setFormError('');
              await addTransaction(data);
              setModalOpen(false);
              setSuccessMsg('Transaction saved.');
              setTimeout(() => setSuccessMsg(''), 2500);
            } catch (err) {
              setFormError(err.message || 'Failed to save transaction.');
            }
          }}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
