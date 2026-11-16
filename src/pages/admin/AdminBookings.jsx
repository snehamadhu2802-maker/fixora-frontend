import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateBookingStatus } from '../../redux/slices/bookingSlice.js';
import { addNotification } from '../../redux/slices/authSlice.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { FaCalendarAlt, FaSearch } from 'react-icons/fa';

export default function AdminBookings() {
  const dispatch = useDispatch();
  const bookings = useSelector(state => state.bookings.bookings);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  const filtered = bookings.filter(b => {
    const matchesStatus = filterStatus === 'All' || b.bookingStatus.toLowerCase() === filterStatus.toLowerCase();
    const matchesSearch =
      b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.providerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.serviceName.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const handleUpdate = (id, newStatus) => {
    dispatch(updateBookingStatus({ id, status: newStatus }));
    dispatch(addNotification({
      message: `Booking #${id} status changed to ${newStatus} by Administrator.`,
      type: 'info'
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Platform Orders</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Manage All Bookings</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Centralized dispatch view of all service appointments across customers and technicians.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search booking ID, customer..."
            className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {['All', 'Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'].map(st => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
              filterStatus === st
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[11px]">
              <tr>
                <th className="py-3 px-4">Booking ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Provider</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Scheduled</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Quick Override</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(b => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">{b.id}</td>
                  <td className="py-3 px-4 font-medium text-slate-800">{b.customerName}</td>
                  <td className="py-3 px-4 text-blue-600 font-medium">{b.providerName}</td>
                  <td className="py-3 px-4 text-slate-700">{b.serviceName}</td>
                  <td className="py-3 px-4 text-slate-500 text-[11px] whitespace-nowrap">{b.date}, {b.time}</td>
                  <td className="py-3 px-4 font-bold text-slate-900">₹{b.totalAmount}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={b.paymentStatus} type="payment" />
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={b.bookingStatus} type="booking" />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <select
                      value={b.bookingStatus}
                      onChange={(e) => handleUpdate(b.id, e.target.value)}
                      className="px-2 py-1 rounded border border-slate-200 text-[11px] font-semibold bg-white text-slate-700"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
