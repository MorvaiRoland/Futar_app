import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDelivery } from '../context/DeliveryContext';
import type { CarType } from '../data/types';
import {
  ArrowLeft, Play, MapPin, Phone, Package, CreditCard, Banknote,
  ChevronRight, CheckCircle2, XCircle, Map, Search
} from 'lucide-react';
import './TourDetails.css';

const CARS: CarType[] = ['Fehér Ford', 'Piros Ford'];

const TourDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { tours, activeTourId, startTour, loading } = useDelivery();

  const [showStartModal, setShowStartModal] = useState(false);
  const [selectedCar, setSelectedCar] = useState<CarType | null>(null);
  const [km, setKm] = useState('');
  const [starting, setStarting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const tour = tours.find(t => t.id === id);
  const isActive = activeTourId === id;

  if (loading && !tour) {
    return <div className="container"><p className="text-secondary">Betöltés...</p></div>;
  }

  if (!tour) {
    return (
      <div className="container">
        <h2>Túra nem található</h2>
        <button className="btn btn-outline" onClick={() => navigate('/')}>Vissza</button>
      </div>
    );
  }

  const handleStartTour = async () => {
    if (!selectedCar || !km) return;
    setStarting(true);
    await startTour(tour.id, {
      date: tour.date,
      tourId: tour.tourIndex,
      car: selectedCar,
      startKm: parseInt(km, 10),
    });
    setStarting(false);
    setShowStartModal(false);
  };

  const handleRouteAll = () => {
    const pending = tour.deliveries.filter(d => d.status === 'PENDING');
    if (pending.length === 0) return;
    const stops = pending.slice(0, 10).map(d => encodeURIComponent(`${d.town}, ${d.address}`));
    window.open(`https://www.google.com/maps/dir/${stops.join('/')}`, '_blank');
  };

  const pending = tour.deliveries.filter(d => d.status === 'PENDING');
  const completed = tour.deliveries.filter(d => d.status !== 'PENDING');
  const filteredPending = pending.filter(d =>
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.town.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="tour-details animate-slide-up">
      {/* Header */}
      <header className="td-header">
        <button className="back-btn" onClick={() => navigate('/')}>
          <ArrowLeft size={22} />
        </button>
        <div>
          <h1>{tour.tourIndex}. túra</h1>
          <p className="text-secondary">{tour.date} · {tour.deliveries.length} cím</p>
        </div>
      </header>

      {/* Start Banner or Active Banner */}
      {!isActive ? (
        <div className="start-banner glass" onClick={() => setShowStartModal(true)}>
          <div className="start-banner-text">
            <Play size={22} fill="currentColor" className="text-success" />
            <div>
              <strong>Túra elkezdése</strong>
              <p className="text-secondary">Kattints az indításhoz</p>
            </div>
          </div>
          <ChevronRight size={22} className="text-secondary" />
        </div>
      ) : (
        <div className="active-banner glass">
          <CheckCircle2 size={20} className="text-success" />
          <span>Túra folyamatban</span>
        </div>
      )}

      {/* Controls (only when active) */}
      {isActive && (
        <div className="td-controls">
          <div className="search-bar glass">
            <Search size={18} className="text-secondary" />
            <input
              type="text"
              placeholder="Keresés..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          {pending.length > 0 && (
            <button className="btn btn-primary route-btn" onClick={handleRouteAll}>
              <Map size={18} /> Útvonaltervezés
            </button>
          )}
        </div>
      )}

      {/* Pending Deliveries */}
      {isActive && (
        <div className="deliveries-section">
          {filteredPending.length > 0 && <h2 className="section-label">Hátralévő</h2>}
          <div className="delivery-list">
            {filteredPending.map((delivery, idx) => (
              <div
                key={delivery.id}
                className="delivery-card glass stagger-anim"
                style={{ animationDelay: `${idx * 0.04}s` }}
                onClick={() => navigate(`/delivery/${delivery.id}`)}
              >
                <div className="dc-header">
                  <div>
                    <div className="dc-town">{delivery.town}</div>
                    <div className="dc-price">{delivery.price.toLocaleString('hu-HU')} Ft</div>
                  </div>
                  <ChevronRight size={20} className="text-secondary" />
                </div>
                <div className="dc-row">
                  <MapPin size={15} className="text-secondary" />
                  <span className="dc-addr">{delivery.address}</span>
                </div>
                <div className="dc-row">
                  <Phone size={15} className="text-secondary" />
                  <span className="dc-addr">{delivery.name}</span>
                </div>
                <div className="dc-footer">
                  <div className={`dc-badge ${delivery.paymentMethod === 'Bankkártya' ? 'badge-card' : 'badge-cash'}`}>
                    {delivery.paymentMethod === 'Bankkártya' ? <CreditCard size={13} /> : <Banknote size={13} />}
                    {delivery.paymentMethod}
                  </div>
                  <div className="dc-badge badge-neutral">
                    <Package size={13} />
                    {delivery.quantity} db
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Completed */}
          {completed.length > 0 && (
            <>
              <h2 className="section-label" style={{ marginTop: 24 }}>Befejezett</h2>
              <div className="delivery-list">
                {completed.map(delivery => (
                  <div
                    key={delivery.id}
                    className={`delivery-card glass done-card ${delivery.status === 'DELIVERED' ? 'done-success' : 'done-fail'}`}
                    onClick={() => navigate(`/delivery/${delivery.id}`)}
                  >
                    <div className="dc-header">
                      <div className="dc-town">{delivery.town}</div>
                      {delivery.status === 'DELIVERED'
                        ? <CheckCircle2 size={22} className="text-success" />
                        : <XCircle size={22} className="text-error" />}
                    </div>
                    <div className="dc-row">
                      <MapPin size={15} className="text-secondary" />
                      <span className="dc-addr text-secondary">{delivery.address}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Start Tour Modal */}
      {showStartModal && (
        <div className="modal-overlay" onClick={() => setShowStartModal(false)}>
          <div className="modal glass" onClick={e => e.stopPropagation()}>
            <h2>Túra indítása</h2>
            <p className="text-secondary">Válassz autót és add meg a km állást</p>

            <div className="car-select">
              {CARS.map(car => (
                <button
                  key={car}
                  className={`car-btn ${selectedCar === car ? 'selected' : ''}`}
                  onClick={() => setSelectedCar(car)}
                >
                  <span>🚗</span>
                  {car}
                </button>
              ))}
            </div>

            <div className="km-input-wrap">
              <label className="km-label">Km állás</label>
              <input
                className="km-input"
                type="number"
                placeholder="pl. 123456"
                value={km}
                onChange={e => setKm(e.target.value)}
              />
            </div>

            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setShowStartModal(false)}>Mégse</button>
              <button
                className="btn btn-success"
                disabled={!selectedCar || !km || starting}
                onClick={handleStartTour}
              >
                {starting ? 'Indítás...' : 'Túra indítása'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TourDetails;
