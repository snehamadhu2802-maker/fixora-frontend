import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateBookingStatus } from '../../redux/slices/bookingSlice.js';
import { addNotification } from '../../redux/slices/authSlice.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import {
  FaCheck,
  FaTimes,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaClock,
  FaCalendarAlt,
  FaCheckDouble,
  FaFilter
} from 'react-icons/fa';

export default function ProviderBookings() {
  const dispatch = useDispatch();
  const bookings = useSelector(state => state.bookings.bookings);

  const [filterStatus, setFilterStatus] = useState('All');

  const filtered = bookings.filter(b => {
    if (filterStatus === 'All') return true;
    return b.bookingStatus.toLowerCase() === filterStatus.toLowerCase();
  });

  const handleStatusChange = (bookingId, newStatus) => {
    dispatch(updateBookingStatus({ id: bookingId, status: newStatus }));
    dispatch(addNotification({
      message: `Booking #${bookingId} status updated to ${newStatus}.`,
      type: 'success'
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Technician Workspace</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Booking Requests & Work Orders</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Review customer jobs, accept visits, and update progress from confirmed to completed.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-semibold">
        {['All', 'Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-3.5 py-1.5 rounded-xl transition-all whitespace-nowrap ${
              filterStatus === status
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {filtered.map(b => (
          <div
            key={b.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                  #{b.id}
                </span>
                <span className="font-bold text-slate-900 text-sm">{b.serviceName}</span>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={b.paymentStatus} type="payment" />
                <StatusBadge status={b.bookingStatus} type="booking" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
              {/* Customer info */}
              <div className="md:col-span-5 space-y-1">
                <span className="text-slate-400 font-semibold block uppercase text-[10px]">Customer Details</span>
                <p className="font-bold text-slate-900 text-sm">{b.customerName}</p>
                <p className="text-blue-600 font-medium flex items-center gap-1.5">
                  <FaPhoneAlt size={11} /> {b.customerPhone}
                </p>
                <p className="text-slate-500 pt-1">
                  <FaMapMarkerAlt className="inline mr-1 text-slate-400" />
                  {b.address?.house}, {b.address?.street}, {b.address?.city} ({b.address?.pincode})
                </p>
                {b.address?.notes && (
                  <p className="p-2 bg-amber-50 rounded-lg text-amber-900 italic mt-1 text-[11px]">
                    Note: "{b.address?.notes}"
                  </p>
                )}
              </div>

              {/* Schedule */}
              <div className="md:col-span-4 space-y-1">
                <span className="text-slate-400 font-semibold block uppercase text-[10px]">Schedule & Fee</span>
                <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <FaCalendarAlt size={11} className="text-slate-400" /> {b.date}
                </p>
                <p className="text-slate-600 flex items-center gap-1.5">
                  <FaClock size={11} className="text-slate-400" /> {b.time}
                </p>
                <div className="pt-2">
                  <span className="text-slate-400 text-[10px] block">Your Service Fee:</span>
                  <span className="text-base font-extrabold text-slate-900">₹{b.serviceCharge}</span>
                </div>
              </div>

              {/* Action dropdown / buttons */}
              <div className="md:col-span-3 flex flex-col justify-end gap-2">
                <span className="text-slate-400 font-semibold text-[10px] uppercase">Update Job Status:</span>

                {b.bookingStatus === 'Pending' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleStatusChange(b.id, 'Confirmed')}
                      className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1"
                    >
                      <FaCheck size={10} /> Accept
                    </button>
                    <button
                      onClick={() => handleStatusChange(b.id, 'Cancelled')}
                      className="flex-1 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl font-bold text-xs flex items-center justify-center gap-1"
                    >
                      <FaTimes size={10} /> Reject
                    </button>
                  </div>
                )}

                {b.bookingStatus === 'Confirmed' && (
                  <button
                    onClick={() => handleStatusChange(b.id, 'In Progress')}
                    className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-xs"
                  >
                    Start Service (In Progress)
                  </button>
                )}

                {b.bookingStatus === 'In Progress' && (
                  <button
                    onClick={() => handleStatusChange(b.id, 'Completed')}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <FaCheckDouble />
                    <span>Mark Service Completed</span>
                  </button>
                )}

                {b.bookingStatus === 'Completed' && (
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800 text-center font-bold text-xs">
                    ✓ Job Completed & Closed
                  </div>
                )}

                {b.bookingStatus === 'Cancelled' && (
                  <div className="p-2 rounded-xl bg-rose-50 text-rose-700 text-center font-bold text-xs">
                    Cancelled Request
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
