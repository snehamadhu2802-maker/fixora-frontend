import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { updateBookingStatus } from '../../redux/slices/bookingSlice.js';
import { addNotification } from '../../redux/slices/authSlice.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import {
  FaTools,
  FaArrowRight,
  FaCheck,
  FaTimes
} from 'react-icons/fa';

export default function ProviderDashboard() {
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);
  const bookings = useSelector(state => state.bookings.bookings);
  const services = useSelector(state => state.services.services);

  // Statistics
  const totalServices = services.length;
  const pendingRequests = bookings.filter(b => b.bookingStatus === 'Pending').length;
  const upcomingJobs = bookings.filter(b => b.bookingStatus === 'Confirmed' || b.bookingStatus === 'In Progress').length;
  const completedJobs = bookings.filter(b => b.bookingStatus === 'Completed').length;
  const totalEarnings = bookings
    .filter(b => b.bookingStatus === 'Completed' || b.paymentStatus === 'Paid')
    .reduce((sum, b) => sum + (b.serviceCharge || 399), 0);

  const handleAccept = (bookingId) => {
    dispatch(updateBookingStatus({ id: bookingId, status: 'Confirmed' }));
    dispatch(addNotification({
      message: `Booking #${bookingId} accepted.`,
      type: 'success'
    }));
  };

  const handleReject = (bookingId) => {
    dispatch(updateBookingStatus({ id: bookingId, status: 'Cancelled' }));
    dispatch(addNotification({
      message: `Booking #${bookingId} rejected.`,
      type: 'warning'
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Provider Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {user?.name} • {user?.profession || 'Plumber'}
          </p>
        </div>

        <Link
          to="/provider/services"
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs sm:text-sm transition-colors flex items-center gap-1.5"
        >
          <FaTools size={12} />
          <span>Manage Services</span>
        </Link>
      </div>

      {/* 5 Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1">
          <span className="text-xs font-medium text-slate-500">Total Services</span>
          <p className="text-2xl font-bold text-slate-900">{totalServices}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1">
          <span className="text-xs font-medium text-slate-500">Pending Requests</span>
          <p className="text-2xl font-bold text-amber-600">{pendingRequests}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1">
          <span className="text-xs font-medium text-slate-500">Upcoming Jobs</span>
          <p className="text-2xl font-bold text-blue-600">{upcomingJobs}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1">
          <span className="text-xs font-medium text-slate-500">Completed Jobs</span>
          <p className="text-2xl font-bold text-emerald-600">{completedJobs}</p>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-white p-4 rounded-xl border border-slate-200 space-y-1">
          <span className="text-xs font-medium text-slate-500">Total Earnings</span>
          <p className="text-2xl font-bold text-slate-900">₹{totalEarnings}</p>
        </div>
      </div>

      {/* Recent Booking Requests */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Recent Booking Requests</h2>
          <Link
            to="/provider/bookings"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <span>View All</span>
            <FaArrowRight size={10} />
          </Link>
        </div>

        <div className="space-y-3">
          {bookings.slice(0, 4).map(b => (
            <div
              key={b.id}
              className="p-4 rounded-lg border border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs sm:text-sm"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">{b.serviceName}</span>
                  <span className="text-xs text-slate-400 font-mono">#{b.id}</span>
                  <StatusBadge status={b.bookingStatus} type="booking" />
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Customer: <strong>{b.customerName}</strong> ({b.customerPhone}) • {b.date} at {b.time}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Address: {b.address?.house}, {b.address?.city}
                </p>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <span className="font-bold text-slate-900 mr-2">₹{b.serviceCharge}</span>

                {b.bookingStatus === 'Pending' ? (
                  <>
                    <button
                      onClick={() => handleAccept(b.id)}
                      className="px-2.5 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-medium flex items-center gap-1"
                    >
                      <FaCheck size={10} /> Accept
                    </button>
                    <button
                      onClick={() => handleReject(b.id)}
                      className="px-2.5 py-1 rounded bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-medium"
                    >
                      <FaTimes size={10} /> Reject
                    </button>
                  </>
                ) : (
                  <Link
                    to="/provider/bookings"
                    className="px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-medium"
                  >
                    View Job
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
