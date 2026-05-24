import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDelivery } from '../context/DeliveryContext';
import { MapPin, Phone, Package, CreditCard, Banknote, Search, Map, ChevronRight, CheckCircle2, XCircle } from 'lucide-react';
import './DeliveriesList.css';

const SkeletonCard = () => (
  <div className="delivery-card glass skeleton-card">
    <div className="skeleton-header">
      <div className="skeleton-title skeleton-anim"></div>
      <div className="skeleton-price skeleton-anim"></div>
    </div>
    <div className="skeleton-body">
      <div className="skeleton-text skeleton-anim"></div>
      <div className="skeleton-text skeleton-anim short"></div>
      <div className="skeleton-badges">
        <div className="skeleton-badge skeleton-anim"></div>
        <div className="skeleton-badge skeleton-anim"></div>
      </div>
    </div>
  </div>
);

const DeliveriesList: React.FC = () => {
  const { deliveries, loading } = useDelivery();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  if (loading) {
    return (
      <div className="deliveries-page">
        <header className="page-header">
          <h1>Mai Címek</h1>
          <p className="text-secondary">Címek betöltése folyamatban...</p>
        </header>
        <div className="delivery-list">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  const pendingDeliveries = deliveries.filter(d => d.status === 'PENDING');
  const completedDeliveries = deliveries.filter(d => d.status !== 'PENDING');

  const filteredPending = pendingDeliveries.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.town.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.phone.includes(searchTerm)
  );

  const handleRouteAll = () => {
    if (pendingDeliveries.length === 0) return;
    const maxStops = 10;
    const stops = pendingDeliveries.slice(0, maxStops).map(d => encodeURIComponent(`${d.town}, ${d.address}`));
    const url = `https://www.google.com/maps/dir/${stops.join('/')}`;
    window.open(url, '_blank');
  };

  return (
    <div className="deliveries-page">
      <header className="page-header">
        <h1>Mai Címek</h1>
        <p className="text-secondary">{pendingDeliveries.length} cím vár kézbesítésre</p>
      </header>

      {pendingDeliveries.length > 0 && (
        <div className="controls-section animate-slide-up">
          <div className="search-bar glass">
            <Search size={20} className="text-secondary" />
            <input 
              type="text" 
              placeholder="Keresés (név, cím, telefon)..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <button className="btn btn-primary route-all-btn" onClick={handleRouteAll}>
            <Map size={18} />
            Útvonaltervezés az összes címhez
          </button>
        </div>
      )}

      <div className="delivery-list">
        {filteredPending.map((delivery, index) => (
          <div 
            key={delivery.id} 
            className="delivery-card glass stagger-anim"
            style={{ animationDelay: `${index * 0.05}s` }}
            onClick={() => navigate(`/delivery/${delivery.id}`)}
          >
            <div className="card-header">
              <div className="header-text">
                <h2>{delivery.town}</h2>
                <span className="price">{delivery.price.toLocaleString('hu-HU')} Ft</span>
              </div>
              <ChevronRight size={20} className="text-secondary" />
            </div>
            
            <div className="card-body">
              <div className="info-row">
                <MapPin size={18} className="text-secondary" />
                <span className="info-text">{delivery.address}</span>
              </div>
              <div className="info-row">
                <Phone size={18} className="text-secondary" />
                <span className="info-text">{delivery.name}</span>
              </div>
            </div>

            <div className="card-footer">
              <div className="badge glass-pill">
                <Package size={14} className="text-purple" />
                <span>{delivery.quantity} csomag</span>
              </div>
              <div className={`badge glass-pill ${delivery.paymentMethod === 'Bankkártya' ? 'badge-card' : 'badge-cash'}`}>
                {delivery.paymentMethod === 'Bankkártya' ? <CreditCard size={14} /> : <Banknote size={14} />}
                <span>{delivery.paymentMethod}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {completedDeliveries.length > 0 && (
        <>
          <h2 className="section-title">Befejezett címek</h2>
          <div className="delivery-list completed">
            {completedDeliveries.map(delivery => (
              <div 
                key={delivery.id} 
                className={`delivery-card glass opacity-70 status-${delivery.status.toLowerCase()}`}
                onClick={() => navigate(`/delivery/${delivery.id}`)}
              >
                <div className="card-header">
                  <div className="header-text">
                    <h2 className={delivery.status === 'FAILED' ? 'text-error' : 'text-success'}>
                      {delivery.town}
                    </h2>
                  </div>
                  {delivery.status === 'DELIVERED' ? (
                    <CheckCircle2 size={24} className="text-success" />
                  ) : (
                    <XCircle size={24} className="text-error" />
                  )}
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
