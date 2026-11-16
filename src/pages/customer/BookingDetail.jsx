import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { cancelBooking, updatePaymentStatusForBooking } from '../../redux/slices/bookingSlice.js';
import { addNotification } from '../../redux/slices/authSlice.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { FaArrowLeft } from 'react-icons/fa';

export default function BookingDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const bookings = useSelector(state => state.bookings.bookings);

  const booking = bookings.find(b => b.id === id) || bookings[0];

  const handleCancel = () => {
    if (window.confirm('Cancel this booking?')) {
      dispatch(cancelBooking(booking.id));
      dispatch(addNotification({ message: 'Booking cancelled.', type: 'warning' }));
    }
  };

  const handlePayNow = () => {
    dispatch(updatePaymentStatusForBooking({ id: booking.id, paymentStatus: 'Paid' }));
    dispatch(addNotification({ message: 'Payment completed successfully.', type: 'success' }));
  };

  const isCompleted = booking.bookingStatus === 'Completed';
  const isInProgress = booking.bookingStatus === 'In Progress' || isCompleted;
  const isConfirmed = booking.bookingStatus === 'Confirmed' || isInProgress;
  const isPaid = booking.paymentStatus === 'Paid' || booking.paymentStatus === 'Cash on Service';

  const timelineSteps = [
    { label: 'Booking Created', completed: true },
    { label: 'Payment Completed', completed: isPaid },
    { label: 'Provider Confirmed', completed: isConfirmed },
    { label: 'Service In Progress', completed: isInProgress },
    { label: 'Service Completed', completed: isCompleted }
  ];

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      {/* Back button */}
      <Link
        to="/customer/bookings"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors"
      >
        <FaArrowLeft />
        <span>Back to My Bookings</span>
      </Link>

      {/* Header card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono text-slate-400 block">Booking ID: {booking.id}</span>
          <h1 className="text-xl font-bold text-slate-900 mt-0.5">{booking.serviceName}</h1>
        </div>

        <div className="flex items-center gap-2">
          <StatusBadge status={booking.paymentStatus} type="payment" />
          <StatusBadge status={booking.bookingStatus} type="booking" />
        </div>
      </div>

      {/* Booking Status Timeline */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-sm font-bold text-slate-900">Booking Status Timeline</h2>

        <div className="space-y-4 pl-2">
          {timelineSteps.map((step, idx) => (
            <div key={idx} className="flex items-center gap-3 text-xs sm:text-sm">
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                  step.completed ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'
                }`}
              >
                {step.completed ? '✓' : '○'}
              </span>
              <span className={step.completed ? 'font-semibold text-slate-900' : 'text-slate-400'}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Booking Details Grid */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 text-xs sm:text-sm">
        {/* Service Details */}
        <div className="space-y-2 pb-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-sm">Service Details</h3>
          <p className="text-slate-600">Service: <strong className="text-slate-800">{booking.serviceName}</strong></p>
          <p className="text-slate-600">Category: <strong className="text-slate-800">{booking.category}</strong></p>
        </div>

        {/* Provider Details */}
        <div className="space-y-2 pb-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-sm">Provider Details</h3>
          <p className="text-slate-600">Provider Name: <strong className="text-slate-800">{booking.providerName}</strong></p>
          <p className="text-slate-600">Phone: <strong className="text-slate-800">{booking.providerPhone}</strong></p>
        </div>

        {/* Date & Time */}
        <div className="space-y-2 pb-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-sm">Date & Time</h3>
          <p className="text-slate-600">Date: <strong className="text-slate-800">{booking.date}</strong></p>
          <p className="text-slate-600">Time: <strong className="text-slate-800">{booking.time}</strong></p>
        </div>

        {/* Service Address */}
        <div className="space-y-2 pb-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-sm">Service Address</h3>
          <p className="text-slate-800 font-medium">{booking.address?.fullName} ({booking.address?.phone})</p>
          <p className="text-slate-600">{booking.address?.house}, {booking.address?.street}, {booking.address?.city} - {booking.address?.pincode}</p>
          {booking.address?.notes && (
            <p className="text-slate-500 italic mt-1">Notes: "{booking.address?.notes}"</p>
          )}
        </div>

        {/* Payment Details */}
        <div className="space-y-2">
          <h3 className="font-bold text-slate-900 text-sm">Payment Details</h3>
          <div className="flex justify-between text-slate-600">
            <span>Service Charge:</span>
            <span className="font-semibold text-slate-900">₹{booking.serviceCharge}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Platform Fee:</span>
            <span className="font-semibold text-slate-900">₹{booking.platformFee || 49}</span>
          </div>
          <div className="flex justify-between text-slate-900 font-bold pt-2 border-t border-slate-100">
            <span>Total Amount:</span>
            <span className="text-blue-600 text-base">₹{booking.totalAmount}</span>
          </div>
          <p className="text-slate-500 pt-1">Payment Method: <strong className="text-slate-700">{booking.paymentMethod}</strong></p>
          <p className="text-slate-500">Payment Status: <strong className="text-slate-700">{booking.paymentStatus}</strong></p>
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          {booking.paymentStatus === 'Pending' && booking.bookingStatus !== 'Cancelled' && (
            <button
              onClick={handlePayNow}
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700"
            >
              Pay Now (₹{booking.totalAmount})
            </button>
          )}

          {booking.bookingStatus !== 'Cancelled' && booking.bookingStatus !== 'Completed' && (
            <button
              onClick={handleCancel}
              className="px-4 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-medium"
            >
              Cancel Booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
