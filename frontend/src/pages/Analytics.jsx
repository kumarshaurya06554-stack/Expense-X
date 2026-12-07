import { Download, TrendingUp, TrendingDown, PiggyBank } from 'lucide-react';
import SummaryCard from '../components/SummaryCard';
import ExpenseChart from '../components/ExpenseChart';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { exportToCsv } from '../utils/csvExport';
import { getModeConfig } from '../utils/modeConfig';

export default function Analytics() {
  const { user } = useAuth();
  const { summary, monthlySeries, expenseByCategory, isLoading, error, formatMoney } = useFinance();
  const activeMode = getModeConfig(user?.user_mode || summary.userMode);
  const isBusiness = activeMode.id === 'gym_owner' || activeMode.id === 'company';

  if (isLoading && monthlySeries.length === 0) {
    return <LoadingSpinner label="Loading analytics & reports..." />;
  }

  const handleExportReport = () => {
    exportToCsv(
      `expensex-${activeMode.id}-report.csv`,
      ['Month', 'Income', 'Expenses', isBusiness ? 'Net Profit' : 'Net Savings'],
      monthlySeries.map((m) => [m.monthKey, m.income, m.expenses, m.savings])
    );
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="flex-center" style={{ gap: 10, flexWrap: 'wrap' }}>
            <h1 className="page-title">Analytics & Reports</h1>
            <span className="badge badge-emerald">{activeMode.shortLabel}</span>
          </div>
          <p className="page-subtitle">
            Mode-specific reports calculated from your recorded transactions.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={handleExportReport}>
          <Download size={16} /> Export Monthly Report (CSV)
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="grid-3">
        <SummaryCard
          label={isBusiness ? 'Total Revenue' : 'Cumulative Income'}
          value={formatMoney(summary.totalIncome)}
          icon={TrendingUp}
          tone="emerald"
        />
        <SummaryCard
          label={isBusiness ? 'Total Operating Costs' : 'Cumulative Expenses'}
          value={formatMoney(summary.totalExpenses)}
          icon={TrendingDown}
          tone="danger"
        />
        <SummaryCard
          label={isBusiness ? 'Net Profit' : 'Net Balance'}
          value={formatMoney(summary.totalBalance)}
          icon={PiggyBank}
          tone="navy"
          footer={`Current month ${isBusiness ? 'margin' : 'savings rate'}: ${summary.savingsRate}%`}
        />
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

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">{activeMode.chartTitles.trendTitle}</h2>
            <p className="card-subtitle">Cash flow trajectory over recent months</p>
          </div>
        </div>
        <ExpenseChart variant="trend" data={monthlySeries} />
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Monthly Financial Summary</h2>
            <p className="card-subtitle">Month-by-month ledger totals</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Month</th>
                <th style={{ textAlign: 'right' }}>{isBusiness ? 'Revenue' : 'Income'}</th>
                <th style={{ textAlign: 'right' }}>Expenses</th>
                <th style={{ textAlign: 'right' }}>{isBusiness ? 'Net Profit' : 'Net Savings'}</th>
              </tr>
            </thead>
            <tbody>
              {monthlySeries.map((row) => (
                <tr key={row.monthKey}>
                  <td style={{ fontWeight: 600 }}>{row.label}</td>
                  <td style={{ textAlign: 'right', color: 'var(--color-primary-dark)', fontWeight: 600 }}>
                    {formatMoney(row.income)}
                  </td>
                  <td style={{ textAlign: 'right', color: 'var(--color-danger)', fontWeight: 600 }}>
                    {formatMoney(row.expenses)}
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatMoney(row.savings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
