import React from 'react';
import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';

const Layout: React.FC = () => {
  return (
    <>
      <main className="container animate-slide-up">
        <Outlet />
      </main>
      <BottomNav />
    </>
  );
};

export default Layout;
