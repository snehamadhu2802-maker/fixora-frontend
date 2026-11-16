import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import {
  FaCalendarCheck,
  FaClock,
  FaCheckCircle,
  FaPlusCircle,
  FaArrowRight,
  FaReceipt
} from 'react-icons/fa';

export default function CustomerDashboard() {
  const user = useSelector(state => state.auth.user);
  const bookings = useSelector(state => state.bookings.bookings);

  // Statistics
  const totalCount = bookings.length;
  const pendingCount = bookings.filter(b => b.bookingStatus === 'Pending').length;
  const upcomingCount = bookings.filter(b => b.bookingStatus === 'Confirmed' || b.bookingStatus === 'In Progress').length;
  const completedCount = bookings.filter(b => b.bookingStatus === 'Completed').length;

  const recentBookings = bookings.slice(0, 4);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Message */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user?.name || 'Antony'}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track your home service bookings and manage scheduled appointments.
          </p>
        </div>

        <Link
          to="/booking"
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs sm:text-sm transition-colors flex items-center gap-1.5"
        >
          <FaPlusCircle />
          <span>Book a Service</span>
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-1">
          <span className="text-xs font-medium text-slate-500">Total Bookings</span>
          <p className="text-2xl font-bold text-slate-900">{totalCount}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-1">
          <span className="text-xs font-medium text-slate-500">Pending</span>
          <p className="text-2xl font-bold text-amber-600">{pendingCount}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-1">
          <span className="text-xs font-medium text-slate-500">Upcoming</span>
          <p className="text-2xl font-bold text-blue-600">{upcomingCount}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-1">
          <span className="text-xs font-medium text-slate-500">Completed</span>
          <p className="text-2xl font-bold text-emerald-600">{completedCount}</p>
        </div>
      </div>

      {/* Recent Bookings List */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Recent Bookings</h2>
          <Link
            to="/customer/bookings"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <span>View All</span>
            <FaArrowRight size={10} />
          </Link>
        </div>

        <div className="space-y-3">
          {recentBookings.map(b => (
            <div
              key={b.id}
              className="p-4 rounded-lg border border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs sm:text-sm"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-slate-900">{b.serviceName}</h4>
                  <span className="text-xs font-mono text-slate-400">({b.id})</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Provider: {b.providerName} • {b.date} at {b.time}
                </p>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <StatusBadge status={b.bookingStatus} type="booking" />
                <span className="font-bold text-slate-900">₹{b.totalAmount}</span>
                <Link
                  to={`/customer/bookings/${b.id}`}
                  className="px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-medium"
                >
                  Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
