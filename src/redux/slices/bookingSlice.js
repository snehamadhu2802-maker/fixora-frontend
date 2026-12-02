import { createSlice } from '@reduxjs/toolkit';
import { INITIAL_BOOKINGS } from '../../data/dummyData.js';

const initialBookingDraft = {
  serviceId: '',
  serviceName: '',
  category: '',
  providerId: '',
  providerName: '',
  providerPhone: '',
  providerAvatar: '',
  serviceCharge: 0,
  platformFee: 49,
  totalAmount: 49,
  date: '',
  time: '',
  address: {
    fullName: '',
    phone: '',
    house: '',
    street: '',
    city: '',
    pincode: '',
    notes: ''
  }
};

const initialState = {
  bookings: INITIAL_BOOKINGS,
  activeFilter: 'All',
  currentBookingDraft: initialBookingDraft,
  lastCreatedBooking: null
};

const bookingSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    setBookingDraft: (state, action) => {
      state.currentBookingDraft = {
        ...state.currentBookingDraft,
        ...action.payload
      };
    },
    updateBookingDraft: (state, action) => {
      state.currentBookingDraft = {
        ...state.currentBookingDraft,
        ...action.payload
      };
    },
    updateDraftAddress: (state, action) => {
      state.currentBookingDraft.address = {
        ...state.currentBookingDraft.address,
        ...action.payload
      };
    },
    clearBookingDraft: (state) => {
      state.currentBookingDraft = initialState.currentBookingDraft;
    },
    createBooking: (state, action) => {
      const { paymentMethod = 'UPI', paymentStatus = 'Paid' } = action.payload || {};
      const draft = state.currentBookingDraft;
      const newId = `FXB-${Math.floor(1000 + Math.random() * 9000)}`;

      const newBooking = {
        id: newId,
        serviceId: draft.serviceId,
        serviceName: draft.serviceName,
        category: draft.category || 'Home Service',
        providerId: draft.providerId,
        providerName: draft.providerName,
        providerPhone: draft.providerPhone || '+91 98765 43210',
        providerAvatar: draft.providerAvatar,
        customerName: draft.address?.fullName || 'Customer',
        customerPhone: draft.address?.phone || '',
        customerEmail: '',
        address: { ...draft.address },
        date: draft.date || 'Tomorrow',
        time: draft.time || '10:00 AM',
        serviceCharge: draft.serviceCharge,
        platformFee: draft.platformFee || 49,
        totalAmount: draft.serviceCharge + (draft.platformFee || 49),
        paymentMethod: paymentMethod,
        paymentStatus: paymentStatus,
        bookingStatus: paymentStatus === 'Paid' ? 'Confirmed' : (paymentMethod.includes('Cash') ? 'Confirmed' : 'Pending'),
        createdAt: new Date().toISOString()
      };

      state.bookings.unshift(newBooking);
      state.lastCreatedBooking = newBooking;
    },
    updateBookingStatus: (state, action) => {
      const { id, status } = action.payload;
      const booking = state.bookings.find(b => b.id === id);
      if (booking) {
        booking.bookingStatus = status;
      }
    },
    updatePaymentStatusForBooking: (state, action) => {
      const { id, paymentStatus } = action.payload;
      const booking = state.bookings.find(b => b.id === id);
      if (booking) {
        booking.paymentStatus = paymentStatus;
      }
    },
    cancelBooking: (state, action) => {
      const id = action.payload;
      const booking = state.bookings.find(b => b.id === id);
      if (booking) {
        booking.bookingStatus = 'Cancelled';
        if (booking.paymentStatus === 'Paid') {
          booking.paymentStatus = 'Refunded';
        }
      }
    },
    addReviewToBooking: (state, action) => {
      const { bookingId, rating, comment } = action.payload;
      const booking = state.bookings.find(b => b.id === bookingId);
      if (booking) {
        booking.review = {
          rating: Number(rating),
          comment,
          createdAt: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
        };
      }
    },
    setActiveFilter: (state, action) => {
      state.activeFilter = action.payload;
    }
  }
});

export const {
  setBookingDraft,
  updateBookingDraft,
  updateDraftAddress,
  clearBookingDraft,
  createBooking,
  updateBookingStatus,
  updatePaymentStatusForBooking,
  cancelBooking,
  addReviewToBooking,
  setActiveFilter
} = bookingSlice.actions;

export default bookingSlice.reducer;
