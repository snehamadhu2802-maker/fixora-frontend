
import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { createBooking } from "../../redux/slices/bookingSlice.js";
import { addNotification } from "../../redux/slices/authSlice.js";
import { FaMoneyBillWave, FaCheckCircle, FaShieldAlt } from "react-icons/fa";

export default function PaymentPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const draft = useSelector(
    (state) => state.bookings.currentBookingDraft
  );

  const totalAmount = Number(draft?.totalAmount || 548);

  const handleConfirmBooking = () => {
    dispatch(
      createBooking({
        paymentMethod: "Cash After Service",
        paymentStatus: "Pending",
      })
    );

    dispatch(
      addNotification({
        message: "Booking confirmed! Pay after service completion.",
        type: "success",
      })
    );

    navigate("/payment-success");
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-2 text-3xl font-bold text-slate-800">
          Confirm Your Booking
        </h1>
        <p className="mb-8 text-slate-500">
          Review your booking and choose your payment method.
        </p>

        <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-slate-800">
            Booking Summary
          </h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Service</span>
              <span className="font-semibold text-slate-800">
                {draft?.serviceName || "Home Service"}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Provider</span>
              <span className="font-semibold text-slate-800">
                {draft?.providerName || "To be assigned"}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Date</span>
              <span className="font-semibold text-slate-800">
                {draft?.date || "To be confirmed"}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Time</span>
              <span className="font-semibold text-slate-800">
                {draft?.time || "To be confirmed"}
              </span>
            </div>
          </div>

          <hr className="my-5 border-slate-200" />

          <div className="flex justify-between text-lg font-bold">
            <span>Total Payable</span>
            <span className="text-blue-600">
              ₹{totalAmount}
            </span>
          </div>
        </div>

        <div className="mb-6 rounded-2xl border-2 border-blue-500 bg-blue-50 p-6">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <FaMoneyBillWave size={28} />
            </div>

            <div className="flex-1">
              <h3 className="font-bold text-slate-800">
                Cash After Service
              </h3>
              <p className="text-sm text-slate-600">
                Pay directly to the service provider after the work is completed.
              </p>
            </div>

            <FaCheckCircle className="text-blue-600" size={22} />
          </div>
        </div>

        <div className="mb-6 flex items-start gap-3 rounded-xl bg-white p-4 text-sm text-slate-600">
          <FaShieldAlt className="mt-1 text-green-600" />
          <p>
            No online payment required. You can pay in cash after
            successful completion of the service.
          </p>
        </div>

        <button
          onClick={handleConfirmBooking}
          className="w-full rounded-xl bg-blue-600 px-6 py-4 font-bold text-white transition hover:bg-blue-700"
        >
          Confirm Booking
        </button>
      </div>
    </div>
  );
}
