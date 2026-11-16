import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  cancelBooking,
  addReviewToBooking,
  updatePaymentStatusForBooking
} from '../../redux/slices/bookingSlice.js';
import { addNotification } from '../../redux/slices/authSlice.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import StarRating from '../../components/common/StarRating.jsx';
import {
  FaCalendarAlt,
  FaClock,
  FaMapMarkerAlt,
  FaTimes,
  FaStar,
  FaCreditCard,
  FaReceipt,
  FaSearch
} from 'react-icons/fa';

export default function CustomerBookings() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const bookings = useSelector(state => state.bookings.bookings);

  const [activeTab, setActiveTab] = useState('All');
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedBookingForReview, setSelectedBookingForReview] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const tabs = ['All', 'Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'];

  const filteredBookings = bookings.filter(b => {
    if (activeTab === 'All') return true;
    return b.bookingStatus.toLowerCase() === activeTab.toLowerCase();
  });

  const handleCancel = (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking? If you have paid online, a full refund will be processed.')) {
      dispatch(cancelBooking(bookingId));
      dispatch(addNotification({
        message: `Booking #${bookingId} has been cancelled.`,
        type: 'warning'
      }));
    }
  };

  const handlePayNow = (booking) => {
    dispatch(updatePaymentStatusForBooking({
      id: booking.id,
      paymentStatus: 'Paid'
    }));
    dispatch(addNotification({
      message: `Pending payment for #${booking.id} has been paid successfully!`,
      type: 'success'
    }));
  };

  const openReviewModal = (booking) => {
    setSelectedBookingForReview(booking);
    setReviewRating(5);
    setReviewComment('');
    setReviewModalOpen(true);
  };

  const submitReview = (e) => {
    e.preventDefault();
    if (!selectedBookingForReview) return;

    dispatch(addReviewToBooking({
      bookingId: selectedBookingForReview.id,
      rating: reviewRating,
      comment: reviewComment || 'Great service! Technician was punctual and polite.'
    }));

    dispatch(addNotification({
      message: 'Thank you! Your rating and review have been submitted.',
      type: 'success'
    }));

    setReviewModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Booking Management</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">My Service Bookings</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          View your complete service history, track technician status, make payments, and write reviews.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-semibold">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap ${
              activeTab === tab
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {filteredBookings.length > 0 ? (
        <div className="space-y-4">
          {filteredBookings.map(b => (
            <div
              key={b.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow space-y-4"
            >
              {/* Card Top row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-mono text-xs font-bold">
                    {b.id}
                  </span>
                  <span className="text-xs text-slate-400">Created: {new Date(b.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="flex items-center gap-2">
                  <StatusBadge status={b.paymentStatus} type="payment" />
                  <StatusBadge status={b.bookingStatus} type="booking" />
                </div>
              </div>

              {/* Service & Provider Details */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-6 flex items-start gap-3.5">
                  <img
                    src={b.providerAvatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80'}
                    alt={b.providerName}
                    className="w-12 h-12 rounded-xl object-cover ring-2 ring-slate-100 shrink-0"
                  />
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{b.serviceName}</h3>
                    <p className="text-xs text-blue-600 font-medium">Provider: {b.providerName}</p>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                      <FaCalendarAlt size={11} className="text-slate-400" />
                      <span>{b.date}</span>
                      <span>•</span>
                      <FaClock size={11} className="text-slate-400" />
                      <span>{b.time}</span>
                    </p>
                  </div>
                </div>

                <div className="md:col-span-3 text-xs text-slate-600 space-y-1">
                  <p className="text-slate-400 text-[11px] font-semibold uppercase">Location</p>
                  <p className="truncate font-medium text-slate-800">
                    {b.address?.house}, {b.address?.city}
                  </p>
                  <p className="text-slate-500 text-[11px]">{b.paymentMethod}</p>
                </div>

                <div className="md:col-span-3 text-left md:text-right">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase block">Total</span>
                  <span className="text-xl font-extrabold text-slate-900">₹{b.totalAmount}</span>
                </div>
              </div>

              {/* Review snippet if already present */}
              {b.review && (
                <div className="p-3 bg-amber-50/60 border border-amber-200/80 rounded-xl text-xs space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-amber-800">Your Review:</span>
                    <StarRating rating={b.review.rating} size={11} />
                  </div>
                  <p className="text-slate-700 italic">"{b.review.comment}"</p>
                </div>
              )}

              {/* Card Actions Footer */}
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Link
                    to={`/customer/bookings/${b.id}`}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                  >
                    View Details
                  </Link>

                  {b.paymentStatus === 'Pending' && b.bookingStatus !== 'Cancelled' && (
                    <button
                      onClick={() => handlePayNow(b)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center gap-1.5"
                    >
                      <FaCreditCard size={11} />
                      <span>Pay Now</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {b.bookingStatus === 'Completed' && !b.review && (
                    <button
                      onClick={() => openReviewModal(b)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-amber-500 text-white hover:bg-amber-600 transition-colors flex items-center gap-1"
                    >
                      <FaStar size={11} />
                      <span>Leave Review</span>
                    </button>
                  )}

                  {b.bookingStatus !== 'Cancelled' && b.bookingStatus !== 'Completed' && (
                    <button
                      onClick={() => handleCancel(b.id)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 mx-auto flex items-center justify-center text-2xl">
            <FaReceipt />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No Bookings Found</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
            {activeTab === 'All'
              ? "You don't have any bookings yet. Find and book verified professionals easily."
              : `You have no bookings matching the "${activeTab}" status.`}
          </p>
          <Link
            to="/services"
            className="inline-block px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition-colors"
          >
            Explore Services
          </Link>
        </div>
      )}

      {/* Review & Rating Modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Rate & Review</h3>
                <p className="text-xs text-slate-500">Service: {selectedBookingForReview?.serviceName}</p>
              </div>
              <button
                onClick={() => setReviewModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <FaTimes size={16} />
              </button>
            </div>

            <form onSubmit={submitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  How would you rate the service?
                </label>
                <StarRating
                  rating={reviewRating}
                  onRatingChange={(r) => setReviewRating(r)}
                  size={24}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Write Your Review / Feedback
                </label>
                <textarea
                  rows={4}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share details about technician punctuality, work quality, cleanliness..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 shadow-sm"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
