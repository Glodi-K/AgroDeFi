import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import SessionExpiredAlert from './SessionExpiredAlert';

const Layout: React.FC = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-black text-gray-900 dark:text-white transition-colors duration-300">
      <Navbar />
      <main className="min-h-[calc(100vh-96px)]">
        <Outlet />
      </main>
      <Footer />
      <SessionExpiredAlert />
    </div>
  );
};

export default Layout;
