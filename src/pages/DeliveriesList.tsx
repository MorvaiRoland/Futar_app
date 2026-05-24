import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDelivery } from '../context/DeliveryContext';
import { MapPin, Phone, Package, CreditCard, Banknote } from 'lucide-react';
import './DeliveriesList.css';

const DeliveriesList: React.FC = () => {
  const { deliveries, loading } = useDelivery();
  const navigate = useNavigate();

  if (loading) {
    return <div className="loading">Betöltés...</div>;
  }

  const pendingDeliveries = deliveries.filter(d => d.status === 'PENDING');
  const completedDeliveries = deliveries.filter(d => d.status !== 'PENDING');

  return (
    <div className="deliveries-page">
      <header className="page-header">
        <h1>Mai Címek</h1>
        <p className="text-secondary">{pendingDeliveries.length} cím van hátra</p>
      </header>

      <div className="delivery-list">
        {pendingDeliveries.map(delivery => (
          <div 
            key={delivery.id} 
            className="delivery-card glass"
            onClick={() => navigate(`/delivery/${delivery.id}`)}
          >
            <div className="card-header">
              <h2>{delivery.town}</h2>
              <span className="price">{delivery.price.toLocaleString('hu-HU')} Ft</span>
            </div>
            <div className="card-body">
              <div className="info-row">
                <MapPin size={16} className="text-secondary" />
                <span>{delivery.address}</span>
              </div>
              <div className="info-row">
                <Phone size={16} className="text-secondary" />
                <span>{delivery.name}</span>
              </div>
              <div className="card-footer">
                <div className="badge">
                  <Package size={14} />
                  <span>{delivery.quantity} db</span>
                </div>
                <div className="badge">
                  {delivery.paymentMethod === 'Bankkártya' ? <CreditCard size={14} /> : <Banknote size={14} />}
                  <span>{delivery.paymentMethod}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {completedDeliveries.length > 0 && (
        <>
          <h2 className="section-title">Befejezett</h2>
          <div className="delivery-list completed">
            {completedDeliveries.map(delivery => (
              <div 
                key={delivery.id} 
                className="delivery-card glass opacity-70"
                onClick={() => navigate(`/delivery/${delivery.id}`)}
              >
                <div className="card-header">
                  <h2 className={delivery.status === 'FAILED' ? 'text-error' : 'text-success'}>
                    {delivery.town} - {delivery.status === 'DELIVERED' ? 'Kézbesítve' : 'Meghiúsult'}
                  </h2>
                </div>
                <div className="card-body">
                  <div className="info-row">
                    <MapPin size={16} className="text-secondary" />
                    <span className="text-secondary">{delivery.address}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default DeliveriesList;
