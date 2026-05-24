import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDelivery } from '../context/DeliveryContext';
import { MapPin, Phone, ArrowLeft, Navigation, CheckCircle, XCircle } from 'lucide-react';
import './DeliveryDetails.css';

const DeliveryDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { deliveries, updateStatus } = useDelivery();

  const delivery = deliveries.find(d => d.id === id);

  if (!delivery) {
    return <div className="container">Cím nem található</div>;
  }

  const handleNavigate = () => {
    // Open Google Maps navigation
    const q = encodeURIComponent(`${delivery.town}, ${delivery.address}`);
    window.open(`https://maps.google.com/?q=${q}`, '_blank');
  };

  const handleCall = () => {
    window.open(`tel:${delivery.phone}`, '_self');
  };

  const handleStatusUpdate = (status: 'DELIVERED' | 'FAILED') => {
    updateStatus(delivery.id, status);
    navigate('/');
  };

  return (
    <div className="details-page animate-slide-up">
      <header className="details-header">
        <button className="btn-icon" onClick={() => navigate(-1)}>
          <ArrowLeft size={24} />
        </button>
        <h1>Cím Részletei</h1>
        <div style={{ width: 24 }}></div>
      </header>

      <div className="details-card glass">
        <div className="details-main-info">
          <h2>{delivery.name}</h2>
          <div className="price-large">{delivery.price.toLocaleString('hu-HU')} Ft</div>
          <div className="badge payment-badge">
            {delivery.paymentMethod}
          </div>
        </div>

        <div className="details-row">
          <div className="icon-box">
            <MapPin size={20} />
          </div>
          <div className="row-content">
            <span className="label">Cím</span>
            <span className="value">{delivery.town}, {delivery.address}</span>
          </div>
        </div>

        <div className="details-row">
          <div className="icon-box">
            <Phone size={20} />
          </div>
          <div className="row-content">
            <span className="label">Telefonszám</span>
            <span className="value">{delivery.phone}</span>
          </div>
        </div>

        <div className="details-row">
          <div className="row-content">
            <span className="label">Mennyiség</span>
            <span className="value">{delivery.quantity} darab</span>
          </div>
        </div>
      </div>

      <div className="action-buttons">
        <button className="btn btn-primary action-btn" onClick={handleNavigate}>
          <Navigation size={20} />
          Navigáció
        </button>
        <button className="btn btn-outline action-btn" onClick={handleCall}>
          <Phone size={20} />
          Hívás
        </button>
      </div>

      {delivery.status === 'PENDING' && (
        <div className="status-buttons">
          <button className="btn btn-success status-btn" onClick={() => handleStatusUpdate('DELIVERED')}>
            <CheckCircle size={20} />
            Kézbesítve
          </button>
          <button className="btn btn-error status-btn" onClick={() => handleStatusUpdate('FAILED')}>
            <XCircle size={20} />
            Meghiúsult
          </button>
        </div>
      )}
    </div>
  );
};

export default DeliveryDetails;
