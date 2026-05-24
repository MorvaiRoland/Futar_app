import React from 'react';
import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';

const Layout: React.FC = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <main className="container animate-slide-up">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
};

export default Layout;
