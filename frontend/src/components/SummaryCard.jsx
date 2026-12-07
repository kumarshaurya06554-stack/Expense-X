import { memo } from 'react';

function SummaryCard({ label, value, icon: Icon, tone = 'emerald', footer }) {
  return (
    <div className="summary-card">
      <div className="summary-top">
        <span className="summary-label">{label}</span>
        {Icon && (
          <div className={`summary-icon ${tone}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
      <div className="summary-value">{value}</div>
      {footer && <div className="summary-footer">{footer}</div>}
    </div>
  );
}

export default memo(SummaryCard);
