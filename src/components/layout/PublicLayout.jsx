import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../common/Navbar.jsx';
import Footer from '../common/Footer.jsx';
import NotificationToast from '../common/NotificationToast.jsx';

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#252525]">
      <NotificationToast />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
