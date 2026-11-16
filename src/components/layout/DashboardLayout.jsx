import React, { useState } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice.js';
import Navbar from '../common/Navbar.jsx';
import NotificationToast from '../common/NotificationToast.jsx';
import {
  FaTachometerAlt,
  FaCalendarAlt,
  FaUserCircle,
  FaTools,
  FaCreditCard,
  FaUsers,
  FaUserTie,
  FaStar,
  FaSignOutAlt,
  FaPlusCircle,
  FaChevronRight,
  FaBars,
  FaTimes
} from 'react-icons/fa';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, role } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-600 text-white font-semibold'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  // Menu items per role
  const customerLinks = [
    { to: '/customer/dashboard', label: 'Dashboard', icon: <FaTachometerAlt /> },
    { to: '/customer/bookings', label: 'My Bookings', icon: <FaCalendarAlt /> },
    { to: '/customer/profile', label: 'My Profile', icon: <FaUserCircle /> },
    { to: '/booking', label: 'Book Service', icon: <FaPlusCircle /> }
  ];

  const providerLinks = [
    { to: '/provider/dashboard', label: 'Dashboard', icon: <FaTachometerAlt /> },
    { to: '/provider/bookings', label: 'Booking Requests', icon: <FaCalendarAlt /> },
    { to: '/provider/services', label: 'My Services', icon: <FaTools /> },
    { to: '/provider/profile', label: 'Profile', icon: <FaUserCircle /> }
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: <FaTachometerAlt /> },
    { to: '/admin/payments', label: 'Payments', icon: <FaCreditCard /> },
    { to: '/admin/bookings', label: 'Bookings', icon: <FaCalendarAlt /> },
    { to: '/admin/customers', label: 'Customers', icon: <FaUsers /> },
    { to: '/admin/providers', label: 'Providers', icon: <FaUserTie /> },
    { to: '/admin/services', label: 'Services', icon: <FaTools /> },
    { to: '/admin/reviews', label: 'Reviews', icon: <FaStar /> }
  ];

  const currentLinks =
    role === 'admin' ? adminLinks : role === 'provider' ? providerLinks : customerLinks;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <NotificationToast />
      <Navbar />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Mobile toggle button */}
        <div className="lg:hidden mb-4 flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase text-slate-400">Portal:</span>
            <span className="text-sm font-bold text-slate-800 capitalize">{role}</span>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
          >
            {sidebarOpen ? <FaTimes /> : <FaBars />}
            <span>Menu</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar */}
          <aside
            className={`lg:col-span-3 ${
              sidebarOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="bg-white rounded-xl border border-slate-200 p-4 sticky top-24 space-y-5">
              {/* Profile Card Summary */}
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <img
                  src={user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'}
                  alt={user?.name || 'User'}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div className="overflow-hidden">
                  <h3 className="font-bold text-slate-800 text-sm truncate">{user?.name}</h3>
                  <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                  <span className="inline-block mt-0.5 text-[10px] font-semibold text-blue-600 capitalize">
                    {role}
                  </span>
                </div>
              </div>

              {/* Navigation Menu */}
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-3 pb-1">
                  Menu
                </p>
                {currentLinks.map(item => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={navClass}
                  >
                    <span className="text-sm">{item.icon}</span>
                    <span className="flex-1">{item.label}</span>
                  </NavLink>
                ))}
              </div>

              {/* Sign out */}
              <div className="pt-2 border-t border-slate-100">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <FaSignOutAlt />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="lg:col-span-9">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
