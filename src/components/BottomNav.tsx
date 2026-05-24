import React from 'react';
import { NavLink } from 'react-router-dom';
import { List, BarChart3, Fuel } from 'lucide-react';
import './BottomNav.css';

const BottomNav: React.FC = () => {
  return (
    <nav className="bottom-nav glass">
      <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <List size={24} />
        <span>Címek</span>
      </NavLink>
      <NavLink to="/statistics" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <BarChart3 size={24} />
        <span>Statisztika</span>
      </NavLink>
      <NavLink to="/refuel" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <Fuel size={24} />
        <span>Tankolás</span>
      </NavLink>
    </nav>
  );
};

export default BottomNav;
