import React from 'react';
import { Link } from 'react-router-dom';
import { FaTimesCircle } from 'react-icons/fa';

export default function PaymentFailed() {
  return (
    <div className="max-w-xl mx-auto px-4 py-14">
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-8 text-center space-y-6 animate-fade-in shadow-xs">
        {/* Error Icon */}
        <div className="w-16 h-16 rounded-2xl bg-[#FBF2F2] border border-[#EFCFCF] text-[#9E3D3D] mx-auto flex items-center justify-center">
          <FaTimesCircle className="text-3xl" />
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-[#252525]">
            Payment Failed
          </h1>
          <p className="text-xs sm:text-sm text-[#77746F]">
            Something went wrong while processing your payment.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/booking/payment"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-medium text-xs sm:text-sm transition-colors text-center shadow-xs"
          >
            Try Again
          </Link>

          <Link
            to="/booking/payment"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#FAF9F6] hover:bg-[#F1F4F0] text-[#252525] border border-[#E8E6E0] font-medium text-xs sm:text-sm transition-colors text-center"
          >
            Choose Another Payment Method
          </Link>

          <Link
            to="/booking"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white hover:bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0] font-medium text-xs sm:text-sm transition-colors text-center"
          >
            Back to Booking
          </Link>
        </div>
      </div>
    </div>
  );
}
