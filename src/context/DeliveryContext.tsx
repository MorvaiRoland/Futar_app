import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Delivery, DeliveryStatus, RefuelEntry, Tour, CarLog } from '../data/types';
import { useAuth } from './AuthContext';
import {
  fetchDeliveriesFromSheet,
  groupDeliveriesIntoTours,
  updateDeliveryStatusInSheet,
  updateDeliveryRowInSheet,
  clearDeliveryRowInSheet,
  fetchKmLogsFromSheet,
  appendCarLogToSheet,
} from '../services/googleSheets';

interface DeliveryContextType {
  deliveries: Delivery[];
  tours: Tour[];
  loading: boolean;
  refuelEntries: RefuelEntry[];
  carLogs: CarLog[];
  activeTourId: string | null;
  setActiveTourId: (id: string | null) => void;
  updateStatus: (deliveryId: string, status: DeliveryStatus) => Promise<void>;
  updateDelivery: (delivery: Delivery) => Promise<void>;
  deleteDelivery: (deliveryId: string) => Promise<void>;
  addRefuelEntry: (entry: RefuelEntry) => void;
  startTour: (tourId: string, carLog: CarLog) => Promise<void>;
  loadData: () => Promise<void>;
}

const DeliveryContext = createContext<DeliveryContextType | undefined>(undefined);

export const DeliveryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { accessToken, isAuthenticated, logout } = useAuth();
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [tours, setTours] = useState<Tour[]>([]);
  const [refuelEntries, setRefuelEntries] = useState<RefuelEntry[]>([]);
  const [carLogs, setCarLogs] = useState<CarLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTourId, setActiveTourId] = useState<string | null>(null);

  const handleAuthError = () => {
    alert('A bejelentkezés lejárt. Kérlek, jelentkezz be újra!');
    logout();
  };

  const loadData = useCallback(async () => {
    if (!accessToken) return;
    try {
      setLoading(true);
      const [data, logs] = await Promise.all([
        fetchDeliveriesFromSheet(accessToken),
        fetchKmLogsFromSheet(accessToken).catch(() => []),
      ]);
      setDeliveries(data);
      setTours(groupDeliveriesIntoTours(data));
      setCarLogs(logs);
    } catch (error: any) {
      if (error.message === 'AUTH_EXPIRED') {
        handleAuthError();
      } else {
        console.error('Hiba az adatok betöltésekor', error);
        alert('Hiba történt: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (isAuthenticated && accessToken) {
      loadData();
    }
  }, [isAuthenticated, accessToken]);

  const updateStatus = async (deliveryId: string, status: DeliveryStatus) => {
    const delivery = deliveries.find(d => d.id === deliveryId);
    if (!delivery) return;

    // Optimistic update
    const updated = deliveries.map(d => d.id === deliveryId ? { ...d, status } : d);
    setDeliveries(updated);
    setTours(groupDeliveriesIntoTours(updated));

    try {
      if (accessToken && delivery.rowIndex) {
        await updateDeliveryStatusInSheet(accessToken, delivery.rowIndex, status);
      }
    } catch (error: any) {
      if (error.message === 'AUTH_EXPIRED') { handleAuthError(); return; }
      alert('Nem sikerült frissíteni a Google táblázatot.');
      loadData();
    }
  };

  const updateDelivery = async (updatedDelivery: Delivery) => {
    const updated = deliveries.map(d => d.id === updatedDelivery.id ? updatedDelivery : d);
    setDeliveries(updated);
    setTours(groupDeliveriesIntoTours(updated));

    try {
      if (accessToken) {
        await updateDeliveryRowInSheet(accessToken, updatedDelivery);
      }
    } catch (error: any) {
      if (error.message === 'AUTH_EXPIRED') { handleAuthError(); return; }
      alert('Nem sikerült frissíteni a Google táblázatot.');
      loadData();
    }
  };

  const deleteDelivery = async (deliveryId: string) => {
    const delivery = deliveries.find(d => d.id === deliveryId);
    if (!delivery) return;

    const updated = deliveries.filter(d => d.id !== deliveryId);
    setDeliveries(updated);
    setTours(groupDeliveriesIntoTours(updated));

    try {
      if (accessToken && delivery.rowIndex) {
        await clearDeliveryRowInSheet(accessToken, delivery.rowIndex);
      }
    } catch (error: any) {
      if (error.message === 'AUTH_EXPIRED') { handleAuthError(); return; }
      alert('Nem sikerült törölni a Google táblázatból.');
      loadData();
    }
  };

  const startTour = async (tourId: string, carLog: CarLog) => {
    setActiveTourId(tourId);
    setCarLogs(prev => [...prev, carLog]);
    try {
      if (accessToken) {
        await appendCarLogToSheet(accessToken, carLog);
      }
    } catch (error: any) {
      console.error('Km napló mentési hiba:', error);
    }
  };

  const addRefuelEntry = (entry: RefuelEntry) => {
    setRefuelEntries(prev => [...prev, entry]);
  };

  return (
    <DeliveryContext.Provider value={{
      deliveries, tours, loading, refuelEntries, carLogs,
      activeTourId, setActiveTourId,
      updateStatus, updateDelivery, deleteDelivery,
      addRefuelEntry, startTour, loadData,
    }}>
      {children}
    </DeliveryContext.Provider>
  );
};

export const useDelivery = () => {
  const context = useContext(DeliveryContext);
  if (context === undefined) throw new Error('useDelivery must be used within a DeliveryProvider');
  return context;
};
