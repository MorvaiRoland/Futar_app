import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { DeliveryProvider } from './context/DeliveryContext';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import ToursList from './pages/ToursList';
import TourDetails from './pages/TourDetails';
import DeliveryDetails from './pages/DeliveryDetails';
import Statistics from './pages/Statistics';
import Refuel from './pages/Refuel';
import Login from './pages/Login';
import './App.css';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <DeliveryProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/" element={<ToursList />} />
            <Route path="/tour/:id" element={<TourDetails />} />
            <Route path="/delivery/:id" element={<DeliveryDetails />} />
            <Route path="/statistics" element={<Statistics />} />
            <Route path="/refuel" element={<Refuel />} />
          </Route>
        </Routes>
      </Router>
    </DeliveryProvider>
  );
};

export default App;
