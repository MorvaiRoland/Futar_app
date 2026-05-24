import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Delivery, DeliveryStatus, RefuelEntry } from '../data/types';
import { useAuth } from './AuthContext';
import { fetchDeliveriesFromSheet, updateDeliveryStatusInSheet } from '../services/googleSheets';

interface DeliveryContextType {
  deliveries: Delivery[];
  updateStatus: (id: string, status: DeliveryStatus) => void;
  refuelEntries: RefuelEntry[];
  addRefuel: (amount: number) => void;
  loading: boolean;
  refreshDeliveries: () => void;
}

const DeliveryContext = createContext<DeliveryContextType | undefined>(undefined);

export const DeliveryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { accessToken, isAuthenticated } = useAuth();
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [refuelEntries, setRefuelEntries] = useState<RefuelEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    if (!accessToken) return;
    try {
      setLoading(true);
      const data = await fetchDeliveriesFromSheet(accessToken);
      setDeliveries(data);
    } catch (error: any) {
      if (error.message === 'AUTH_EXPIRED') {
        alert('A bejelentkezés lejárt. Kérlek, jelentkezz be újra!');
        logout();
      } else {
        console.error('Hiba az adatok betöltésekor', error);
        alert('Hiba történt: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated, accessToken]);

  const updateStatus = async (id: string, status: DeliveryStatus) => {
    if (!accessToken) return;
    
    // Optimizált UI frissítés
    setDeliveries(prev => prev.map(d => (d.id === id ? { ...d, status } : d)));
    
    // Szinkronizálás Google Sheets-szel
    try {
      const delivery = deliveries.find(d => d.id === id);
      if (delivery && delivery.rowIndex) {
        await updateDeliveryStatusInSheet(accessToken, delivery.rowIndex, status);
      }
    } catch (error: any) {
      if (error.message === 'AUTH_EXPIRED') {
        alert('A bejelentkezés lejárt. Kérlek, jelentkezz be újra!');
        logout();
      } else {
        console.error('Hiba a státusz frissítésekor', error);
        alert('Nem sikerült frissíteni a Google táblázatot.');
      }
      // Visszaállítás hiba esetén
      loadData();
    }
  };

  const addRefuel = (amount: number) => {
    // TODO: Later sync this to Google Sheets as well
    const newEntry: RefuelEntry = {
      id: Date.now().toString(),
      amount,
      date: new Date().toISOString(),
    };
    setRefuelEntries(prev => [...prev, newEntry]);
  };

  return (
    <DeliveryContext.Provider value={{ 
      deliveries, 
      updateStatus, 
      refuelEntries, 
      addRefuel, 
      loading,
      refreshDeliveries: loadData
    }}>
      {children}
    </DeliveryContext.Provider>
  );
};

export const useDelivery = () => {
  const context = useContext(DeliveryContext);
  if (context === undefined) {
    throw new Error('useDelivery must be used within a DeliveryProvider');
  }
  return context;
};
