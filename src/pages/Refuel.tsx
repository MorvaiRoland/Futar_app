import React, { useState } from 'react';
import { useDelivery } from '../context/DeliveryContext';
import { Fuel, Plus, Calendar } from 'lucide-react';
import './Refuel.css';

const Refuel: React.FC = () => {
  const { refuelEntries, addRefuelEntry } = useDelivery();
  const [amount, setAmount] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseInt(amount.replace(/\D/g, ''), 10);
    if (!isNaN(parsedAmount) && parsedAmount > 0) {
      addRefuelEntry({ id: Date.now().toString(), amount: parsedAmount, date: new Date().toISOString() });
      setAmount('');
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '');
    setAmount(val ? Number(val).toLocaleString('hu-HU') : '');
  };

  return (
    <div className="refuel-page animate-slide-up">
      <header className="page-header">
        <h1>Tankolás</h1>
        <p className="text-secondary">Rögzítsd a napi tankolásokat</p>
      </header>

      <div className="refuel-card glass">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="amount">Összeg (Ft)</label>
            <div className="input-wrapper">
              <Fuel className="input-icon" size={20} />
              <input
                type="text"
                id="amount"
                value={amount}
                onChange={handleAmountChange}
                placeholder="Pl. 15 000"
                inputMode="numeric"
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary submit-btn" disabled={!amount}>
            <Plus size={20} />
            Hozzáadás
          </button>
        </form>
      </div>

      <h2 className="section-title">Korábbi tankolások</h2>
      <div className="refuel-list">
        {refuelEntries.length === 0 ? (
          <div className="empty-state">Még nincs rögzített tankolás.</div>
        ) : (
          refuelEntries.slice().reverse().map(entry => (
            <div key={entry.id} className="refuel-item glass">
              <div className="refuel-info">
                <Calendar size={16} className="text-secondary" />
                <span>{new Date(entry.date).toLocaleDateString('hu-HU')} {new Date(entry.date).toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div className="refuel-amount text-primary">
                {entry.amount.toLocaleString('hu-HU')} Ft
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Refuel;
