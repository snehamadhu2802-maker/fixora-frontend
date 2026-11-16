import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice.js';
import serviceReducer from './slices/serviceSlice.js';
import bookingReducer from './slices/bookingSlice.js';
import paymentReducer from './slices/paymentSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    services: serviceReducer,
    bookings: bookingReducer,
    payments: paymentReducer
  }
});

export default store;
