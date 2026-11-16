import React from 'react';
import { Link } from 'react-router-dom';
import { FaTimesCircle } from 'react-icons/fa';

export default function PaymentFailed() {
  return (
    <div className="max-w-xl mx-auto px-4 py-14">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-6 animate-fade-in shadow-xs">
        {/* Error Icon */}
        <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 mx-auto flex items-center justify-center">
          <FaTimesCircle className="text-3xl" />
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-slate-900">
            Payment Failed
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Something went wrong while processing your payment.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/booking/payment"
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs sm:text-sm transition-colors text-center"
          >
            Try Again
          </Link>

          <Link
            to="/booking/payment"
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs sm:text-sm transition-colors text-center"
          >
            Choose Another Payment Method
          </Link>

          <Link
            to="/booking"
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 font-medium text-xs sm:text-sm transition-colors text-center"
          >
            Back to Booking
          </Link>
        </div>
      </div>
    </div>
  );
}
