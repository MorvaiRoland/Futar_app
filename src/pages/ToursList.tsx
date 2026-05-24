import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDelivery } from '../context/DeliveryContext';
import { Calendar, ChevronRight, Truck, CheckCircle2, Clock, MapPin } from 'lucide-react';
import './ToursList.css';

const formatDate = (dateStr: string): string => {
  if (!dateStr || dateStr === 'ismeretlen') return 'Ismeretlen dátum';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('hu-HU', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  } catch {
    return dateStr;
  }
};

const ToursList: React.FC = () => {
  const { tours, loading } = useDelivery();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="tours-page">
        <header className="page-header">
          <h1>Túrák</h1>
          <p className="text-secondary">Betöltés...</p>
        </header>
        <div className="tours-list">
          {[1, 2, 3].map(i => (
            <div key={i} className="tour-card glass skeleton-card">
              <div className="skeleton-anim" style={{ height: 24, width: '60%', borderRadius: 6 }}></div>
              <div className="skeleton-anim" style={{ height: 16, width: '40%', borderRadius: 4, marginTop: 12 }}></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tours.length === 0) {
    return (
      <div className="tours-page">
        <header className="page-header">
          <h1>Túrák</h1>
        </header>
        <div className="empty-state glass">
          <Truck size={48} className="text-secondary" />
          <h2>Nincs túra</h2>
          <p className="text-secondary">Add hozzá a dátumot és a túra azonosítót a Google Táblázathoz!</p>
        </div>
      </div>
    );
  }

  // Group tours by date
  const toursByDate = tours.reduce((acc, tour) => {
    if (!acc[tour.date]) acc[tour.date] = [];
    acc[tour.date].push(tour);
    return acc;
  }, {} as Record<string, typeof tours>);

  return (
    <div className="tours-page">
      <header className="page-header">
        <h1>Túrák</h1>
        <p className="text-secondary">{tours.length} túra összesen</p>
      </header>

      <div className="tours-list">
        {Object.entries(toursByDate).map(([date, dateTours]) => (
          <div key={date} className="date-group">
            <div className="date-label">
              <Calendar size={16} />
              <span>{formatDate(date)}</span>
            </div>

            {dateTours.map(tour => {
              const done = tour.deliveries.filter(d => d.status !== 'PENDING').length;
              const total = tour.deliveries.length;
              const allDone = done === total;
              const progress = total > 0 ? (done / total) * 100 : 0;

              return (
                <div
                  key={tour.id}
                  className="tour-card glass stagger-anim"
                  onClick={() => navigate(`/tour/${tour.id}`)}
                >
                  <div className="tour-card-header">
                    <div className="tour-title">
                      <Truck size={20} className="text-primary-color" />
                      <span>{tour.tourIndex}. túra</span>
                    </div>
                    <div className="tour-status">
                      {allDone ? (
                        <span className="badge-done"><CheckCircle2 size={16} /> Kész</span>
                      ) : (
                        <span className="badge-pending"><Clock size={16} /> Folyamatban</span>
                      )}
                      <ChevronRight size={20} className="text-secondary" />
                    </div>
                  </div>

                  <div className="tour-stats">
                    <div className="tour-stat">
                      <MapPin size={15} className="text-secondary" />
                      <span>{total} cím</span>
                    </div>
                    <div className="tour-stat">
                      <CheckCircle2 size={15} className="text-success" />
                      <span className="text-success">{done} teljesítve</span>
                    </div>
                    <div className="tour-stat">
                      <Clock size={15} className="text-warning" />
                      <span className="text-warning">{total - done} hátra</span>
                    </div>
                  </div>

                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${progress}%`, background: allDone ? 'var(--success)' : 'var(--primary)' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ToursList;
