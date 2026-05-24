import React from 'react';
import { useDelivery } from '../context/DeliveryContext';
import { Banknote, CreditCard, TrendingUp, Package, Droplets, Share2 } from 'lucide-react';
import './Statistics.css';

const Statistics: React.FC = () => {
  const { deliveries, refuelEntries } = useDelivery();

  const completedDeliveries = deliveries.filter(d => d.status === 'DELIVERED');
  
  const totalCash = completedDeliveries
    .filter(d => d.paymentMethod === 'Készpénz')
    .reduce((sum, d) => sum + d.price, 0);

  const totalCard = completedDeliveries
    .filter(d => d.paymentMethod === 'Bankkártya')
    .reduce((sum, d) => sum + d.price, 0);

  const totalIncome = totalCash + totalCard;

  const totalRefuelCost = refuelEntries.reduce((sum, r) => sum + r.amount, 0);

  const netIncome = totalCash - totalRefuelCost;

  const handleShare = () => {
    const today = new Date().toLocaleDateString('hu-HU');
    const text = `Napi Zárás (${today})\n\n` +
      `Kézbesítve: ${completedDeliveries.length} cím\n` +
      `Készpénz: ${totalCash.toLocaleString('hu-HU')} Ft\n` +
      `Kártya: ${totalCard.toLocaleString('hu-HU')} Ft\n` +
      `Összbevétel: ${totalIncome.toLocaleString('hu-HU')} Ft\n\n` +
      `Tankolás: ${totalRefuelCost.toLocaleString('hu-HU')} Ft\n` +
      `Leadandó Kp: ${netIncome.toLocaleString('hu-HU')} Ft`;

    if (navigator.share) {
      navigator.share({
        title: 'Napi Zárás',
        text: text
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(text);
      alert('A napi zárás a vágólapra másolva!');
    }
  };

  return (
    <div className="statistics-page animate-slide-up">
      <header className="page-header flex-between">
        <h1>Statisztika</h1>
        <button className="btn btn-outline share-btn" onClick={handleShare}>
          <Share2 size={18} />
          Megosztás
        </button>
      </header>

      <div className="stat-cards">
        <div className="stat-card glass primary-grad">
          <div className="stat-icon-pro"><TrendingUp size={28} /></div>
          <div className="stat-info">
            <span className="stat-label">Összbevétel</span>
            <span className="stat-value highlight-glow">{totalIncome.toLocaleString('hu-HU')} Ft</span>
          </div>
        </div>

        <div className="stat-grid">
          <div className="stat-box glass">
            <div className="stat-icon-small bg-green-subtle"><Banknote size={20} className="text-success" /></div>
            <div className="stat-info">
              <span className="stat-label">Készpénz</span>
              <span className="stat-value">{totalCash.toLocaleString('hu-HU')} Ft</span>
            </div>
          </div>
          <div className="stat-box glass">
            <div className="stat-icon-small bg-blue-subtle"><CreditCard size={20} className="text-primary-color" /></div>
            <div className="stat-info">
              <span className="stat-label">Bankkártya</span>
              <span className="stat-value">{totalCard.toLocaleString('hu-HU')} Ft</span>
            </div>
          </div>
          <div className="stat-box glass">
            <div className="stat-icon-small bg-purple-subtle"><Package size={20} className="text-purple" /></div>
            <div className="stat-info">
              <span className="stat-label">Sikeres cím</span>
              <span className="stat-value">{completedDeliveries.length} db</span>
            </div>
          </div>
          <div className="stat-box glass">
            <div className="stat-icon-small bg-red-subtle"><Droplets size={20} className="text-error" /></div>
            <div className="stat-info">
              <span className="stat-label">Tankolás</span>
              <span className="stat-value">{totalRefuelCost.toLocaleString('hu-HU')} Ft</span>
            </div>
          </div>
        </div>

        <div className="stat-card glass net-income-card">
          <div className="stat-info">
            <span className="stat-label">Leadandó készpénz (Kp - Tankolás)</span>
            <span className="stat-value giant-value text-success">{netIncome.toLocaleString('hu-HU')} Ft</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
