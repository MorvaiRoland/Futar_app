import React, { useMemo } from 'react';
import { useDelivery } from '../context/DeliveryContext';
import { Banknote, CreditCard, CheckCircle, XCircle, Package } from 'lucide-react';
import './Statistics.css';

const Statistics: React.FC = () => {
  const { deliveries } = useDelivery();

  const stats = useMemo(() => {
    let cash = 0;
    let card = 0;
    let success = 0;
    let failed = 0;
    let pending = 0;

    deliveries.forEach(d => {
      if (d.status === 'DELIVERED') {
        success++;
        if (d.paymentMethod === 'Készpénz') {
          cash += d.price;
        } else {
          card += d.price;
        }
      } else if (d.status === 'FAILED') {
        failed++;
      } else {
        pending++;
      }
    });

    return {
      cash,
      card,
      success,
      failed,
      pending,
      total: cash + card,
      totalCount: deliveries.length
    };
  }, [deliveries]);

  return (
    <div className="statistics-page animate-slide-up">
      <header className="page-header">
        <h1>Napi Statisztika</h1>
        <p className="text-secondary">Mai fuvarok összesítője</p>
      </header>

      <div className="stat-card glass total-card">
        <span className="stat-label">Összes Bevétel</span>
        <div className="stat-value text-primary">{stats.total.toLocaleString('hu-HU')} Ft</div>
      </div>

      <div className="stats-grid">
        <div className="stat-box glass">
          <div className="stat-icon cash-icon">
            <Banknote size={24} />
          </div>
          <span className="stat-label">Készpénz</span>
          <span className="stat-number">{stats.cash.toLocaleString('hu-HU')} Ft</span>
        </div>

        <div className="stat-box glass">
          <div className="stat-icon card-icon">
            <CreditCard size={24} />
          </div>
          <span className="stat-label">Bankkártya</span>
          <span className="stat-number">{stats.card.toLocaleString('hu-HU')} Ft</span>
        </div>
      </div>

      <h2 className="section-title">Teljesítmény</h2>

      <div className="performance-list glass">
        <div className="perf-item">
          <div className="perf-info">
            <Package size={20} className="text-secondary" />
            <span>Összes cím</span>
          </div>
          <span className="perf-value">{stats.totalCount}</span>
        </div>
        
        <div className="perf-item">
          <div className="perf-info">
            <CheckCircle size={20} className="text-success" />
            <span>Kézbesítve</span>
          </div>
          <span className="perf-value">{stats.success}</span>
        </div>

        <div className="perf-item">
          <div className="perf-info">
            <XCircle size={20} className="text-error" />
            <span>Meghiúsult</span>
          </div>
          <span className="perf-value">{stats.failed}</span>
        </div>

        <div className="perf-item">
          <div className="perf-info">
            <div style={{ width: 20, height: 20, borderRadius: '50%', border: '2px dashed var(--warning)' }}></div>
            <span>Hátralévő</span>
          </div>
          <span className="perf-value">{stats.pending}</span>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
