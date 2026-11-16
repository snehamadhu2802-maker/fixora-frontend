import { createSlice } from '@reduxjs/toolkit';
import { INITIAL_BOOKINGS } from '../../data/dummyData.js';

const initialState = {
  bookings: INITIAL_BOOKINGS,
  activeFilter: 'All',
  currentBookingDraft: {
    serviceId: 'srv-1',
    serviceName: 'Plumbing Service',
    category: 'Plumbing',
    providerId: 'prv-1',
    providerName: 'Arun Kumar',
    providerPhone: '+91 98765 43210',
    providerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    serviceCharge: 499,
    platformFee: 49,
    totalAmount: 548,
    date: '',
    time: '',
    address: {
      fullName: 'Antony George',
      phone: '+91 98765 11223',
      house: 'Flat 402, Green Valley Apts',
      street: 'Kakkanad Infopark Road',
      city: 'Kochi',
      pincode: '682030',
      notes: ''
    }
  },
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
        customerName: draft.address.fullName || 'Antony George',
        customerPhone: draft.address.phone || '+91 98765 11223',
        customerEmail: 'antony@example.com',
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
