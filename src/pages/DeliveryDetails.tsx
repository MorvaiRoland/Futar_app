import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDelivery } from '../context/DeliveryContext';
import type { Delivery } from '../data/types';
import {
  ArrowLeft, MapPin, Phone, Package, CreditCard, Banknote,
  CheckCircle, XCircle, Pencil, Trash2, Save, X
} from 'lucide-react';
import './DeliveryDetails.css';

const DeliveryDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { deliveries, updateStatus, updateDelivery, deleteDelivery, loading, activeTourId } = useDelivery();

  const [updating, setUpdating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const delivery = deliveries.find(d => d.id === id);
  const [editData, setEditData] = useState<Delivery | null>(null);

  if (loading && !delivery) return <div className="container"><p>Betöltés...</p></div>;
  if (!delivery) {
    return (
      <div className="container">
        <h2>Cím nem található</h2>
        <button className="btn btn-outline" onClick={() => navigate(-1)}>Vissza</button>
      </div>
    );
  }

  const tourPath = activeTourId ? `/tour/${activeTourId}` : '/';

  const handleStatusUpdate = async (status: 'DELIVERED' | 'FAILED') => {
    setUpdating(true);
    await updateStatus(delivery.id, status);
    setUpdating(false);
    navigate(tourPath);
  };

  const handleCall = () => window.open(`tel:${delivery.phone}`, '_self');
  const handleNavigate = () => {
    const address = encodeURIComponent(`${delivery.town}, ${delivery.address}`);
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${address}`, '_blank');
  };

  const startEdit = () => {
    setEditData({ ...delivery });
    setEditing(true);
  };

  const handleSave = async () => {
    if (!editData) return;
    setUpdating(true);
    await updateDelivery(editData);
    setUpdating(false);
    setEditing(false);
  };

  const handleDelete = async () => {
    setUpdating(true);
    await deleteDelivery(delivery.id);
    setUpdating(false);
    navigate(tourPath);
  };

  const current = editing && editData ? editData : delivery;

  return (
    <div className="delivery-details animate-slide-up">
      <header className="details-header">
        <button className="back-btn" onClick={() => navigate(tourPath)}>
          <ArrowLeft size={22} />
        </button>
        <h1>Cím Részletei</h1>
        <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
          {!editing && (
            <>
              <button className="icon-btn" onClick={startEdit}><Pencil size={20} /></button>
              <button className="icon-btn icon-btn-danger" onClick={() => setShowDeleteConfirm(true)}><Trash2 size={20} /></button>
            </>
          )}
        </div>
      </header>

      <div className="details-card glass">
        {/* Town + Price */}
        <div className="details-card-header">
          {editing ? (
            <input className="edit-input big" value={editData!.town}
              onChange={e => setEditData(d => d ? { ...d, town: e.target.value } : d)} />
          ) : <h2>{current.town}</h2>}
          {editing ? (
            <input className="edit-input price-input" type="number" value={editData!.price}
              onChange={e => setEditData(d => d ? { ...d, price: +e.target.value } : d)} />
          ) : <div className="price-tag">{current.price.toLocaleString('hu-HU')} Ft</div>}
        </div>

        <div className="details-body">
          {/* Address */}
          <div className="detail-item" onClick={!editing ? handleNavigate : undefined} style={{ cursor: editing ? 'default' : 'pointer' }}>
            <div className="icon-wrapper bg-blue"><MapPin size={22} /></div>
            <div className="detail-content">
              <span className="label">{editing ? 'Cím' : 'Cím (kattints a navigációhoz)'}</span>
              {editing ? (
                <input className="edit-input" value={editData!.address}
                  onChange={e => setEditData(d => d ? { ...d, address: e.target.value } : d)} />
              ) : <span className="value text-primary-color">{current.address}</span>}
            </div>
          </div>

          {/* Name + Phone */}
          <div className="detail-item" onClick={!editing ? handleCall : undefined} style={{ cursor: editing ? 'default' : 'pointer' }}>
            <div className="icon-wrapper bg-green"><Phone size={22} /></div>
            <div className="detail-content">
              <span className="label">{editing ? 'Név' : 'Ügyfél (kattints a híváshoz)'}</span>
              {editing ? (
                <>
                  <input className="edit-input" value={editData!.name}
                    onChange={e => setEditData(d => d ? { ...d, name: e.target.value } : d)} />
                  <input className="edit-input" style={{ marginTop: 8 }} value={editData!.phone}
                    onChange={e => setEditData(d => d ? { ...d, phone: e.target.value } : d)} />
                </>
              ) : (
                <>
                  <span className="value text-success">{current.name}</span>
                  <span className="sub-value">{current.phone}</span>
                </>
              )}
            </div>
          </div>

          {/* Quantity + Payment */}
          <div className="details-grid">
            <div className="detail-box glass-pill">
              <Package size={20} className="text-purple" />
              <div className="box-text">
                <span className="label">Csomag</span>
                {editing ? (
                  <input className="edit-input small" type="number" value={editData!.quantity}
                    onChange={e => setEditData(d => d ? { ...d, quantity: +e.target.value } : d)} />
                ) : <span className="value">{current.quantity} db</span>}
              </div>
            </div>
            <div className={`detail-box glass-pill ${current.paymentMethod === 'Bankkártya' ? 'card-border' : 'cash-border'}`}>
              {current.paymentMethod === 'Bankkártya' ? <CreditCard size={20} className="text-primary-color" /> : <Banknote size={20} className="text-success" />}
              <div className="box-text">
                <span className="label">Fizetés</span>
                {editing ? (
                  <select className="edit-select"
                    value={editData!.paymentMethod}
                    onChange={e => setEditData(d => d ? { ...d, paymentMethod: e.target.value as any } : d)}>
                    <option value="Készpénz">Készpénz</option>
                    <option value="Bankkártya">Bankkártya</option>
                  </select>
                ) : <span className="value">{current.paymentMethod}</span>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Actions */}
      {editing && (
        <div className="action-buttons">
          <button className="btn btn-outline action-btn" onClick={() => setEditing(false)}>
            <X size={20} /> Mégse
          </button>
          <button className="btn btn-primary action-btn" onClick={handleSave} disabled={updating}>
            <Save size={20} /> {updating ? 'Mentés...' : 'Mentés'}
          </button>
        </div>
      )}

      {/* Status buttons */}
      {!editing && delivery.status === 'PENDING' && (
        <div className="action-buttons">
          <button className="btn btn-success action-btn" onClick={() => handleStatusUpdate('DELIVERED')} disabled={updating}>
            <CheckCircle size={22} /> {updating ? '...' : 'Kézbesítve'}
          </button>
          <button className="btn btn-error action-btn" onClick={() => handleStatusUpdate('FAILED')} disabled={updating}>
            <XCircle size={22} /> {updating ? '...' : 'Meghiúsult'}
          </button>
        </div>
      )}

      {!editing && delivery.status !== 'PENDING' && (
        <div className="status-banner glass">
          Státusz:
          <strong className={delivery.status === 'DELIVERED' ? 'text-success' : 'text-error'}>
            {delivery.status === 'DELIVERED' ? ' Kézbesítve' : ' Meghiúsult'}
          </strong>
          <button className="btn btn-outline" style={{ marginLeft: 'auto', padding: '8px 16px', fontSize: 14 }}
            onClick={() => handleStatusUpdate('PENDING' as any)}>
            Visszaállítás
          </button>
        </div>
      )}

      {/* Delete Confirm */}
      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
          <div className="modal glass" onClick={e => e.stopPropagation()}>
            <h2>Törlés megerősítése</h2>
            <p className="text-secondary">Biztosan törlöd ezt a címet? Ez a Google Táblázatból is törli!</p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setShowDeleteConfirm(false)}>Mégse</button>
              <button className="btn btn-error" onClick={handleDelete} disabled={updating}>
                {updating ? 'Törlés...' : 'Törlés'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryDetails;
