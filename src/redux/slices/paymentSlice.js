import { createSlice } from '@reduxjs/toolkit';
import { INITIAL_PAYMENTS } from '../../data/dummyData.js';

const initialState = {
  payments: INITIAL_PAYMENTS,
  selectedPaymentMethod: 'UPI', // 'UPI' | 'Card' | 'Cash'
  isProcessing: false,
  lastPayment: null,
  error: null
};

const paymentSlice = createSlice({
  name: 'payments',
  initialState,
  reducers: {
    setPaymentMethod: (state, action) => {
      state.selectedPaymentMethod = action.payload;
    },
    startPaymentProcessing: (state) => {
      state.isProcessing = true;
      state.error = null;
    },
    paymentSuccess: (state, action) => {
      state.isProcessing = false;
      const { bookingId, customer, service, amount, paymentMethod } = action.payload;
      const newPayment = {
        paymentId: `PAY-${Math.floor(8000 + Math.random() * 1999)}`,
        bookingId: bookingId || `FXB-${Math.floor(1000 + Math.random() * 9000)}`,
        customer: customer || 'Antony George',
        service: service || 'Home Service',
        amount: amount || 548,
        paymentMethod: paymentMethod || state.selectedPaymentMethod,
        paymentStatus: paymentMethod === 'Cash After Service' ? 'Cash on Service' : 'Paid',
        date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        transactionRef: paymentMethod === 'UPI' ? `UPI/${Date.now().toString().slice(-6)}` : (paymentMethod === 'Cash After Service' ? 'CASH/POST-SERVICE' : `CARD/${Date.now().toString().slice(-6)}`)
      };
      state.payments.unshift(newPayment);
      state.lastPayment = newPayment;
    },
    paymentFailed: (state, action) => {
      state.isProcessing = false;
      state.error = action.payload || 'Payment authorization failed. Please try again.';
    },
    updatePaymentStatusByAdmin: (state, action) => {
      const { paymentId, status } = action.payload;
      const payment = state.payments.find(p => p.paymentId === paymentId);
      if (payment) {
        payment.paymentStatus = status;
      }
    },
    processRefundByAdmin: (state, action) => {
      const paymentId = action.payload;
      const payment = state.payments.find(p => p.paymentId === paymentId);
      if (payment) {
        payment.paymentStatus = 'Refunded';
        payment.transactionRef = `REFUND/${Date.now().toString().slice(-6)}`;
      }
    }
  }
});

export const {
  setPaymentMethod,
  startPaymentProcessing,
  paymentSuccess,
  paymentFailed,
  updatePaymentStatusByAdmin,
  processRefundByAdmin
} = paymentSlice.actions;

export default paymentSlice.reducer;
