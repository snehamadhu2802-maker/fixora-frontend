
import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import { FaCheckCircle } from "react-icons/fa";

export default function PaymentSuccess() {
  const lastBooking = useSelector(
    (state) => state.bookings.lastCreatedBooking
  );

  const draft = useSelector(
    (state) => state.bookings.currentBookingDraft
  );

  const bookingId = lastBooking?.id || "Pending";
  const serviceName =
    lastBooking?.serviceName || draft?.serviceName || "Home Service";
  const providerName =
    lastBooking?.providerName || draft?.providerName || "Assigned Provider";
  const date = lastBooking?.date || draft?.date || "To be confirmed";
  const time = lastBooking?.time || draft?.time || "To be confirmed";
  const totalAmount =
    lastBooking?.totalAmount || draft?.totalAmount || 548;

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-xl rounded-2xl bg-white p-8 text-center shadow-lg">

        <FaCheckCircle className="mx-auto mb-4 text-6xl text-green-500" />

        <h1 className="mb-2 text-3xl font-bold text-slate-800">
          Booking Confirmed!
        </h1>

        <p className="mb-6 text-slate-500">
          Your service booking has been successfully placed.
        </p>

        <div className="mb-6 rounded-xl bg-slate-50 p-5 text-left">
          <div className="mb-4 flex justify-between gap-3">
            <span className="text-slate-500">Booking ID</span>
            <span className="font-semibold">{bookingId}</span>
          </div>

          <div className="mb-4 flex justify-between gap-3">
            <span className="text-slate-500">Service</span>
            <span className="font-semibold">{serviceName}</span>
          </div>

          <div className="mb-4 flex justify-between gap-3">
            <span className="text-slate-500">Provider</span>
            <span className="font-semibold">{providerName}</span>
          </div>

          <div className="mb-4 flex justify-between gap-3">
            <span className="text-slate-500">Date & Time</span>
            <span className="font-semibold">{date} / {time}</span>
          </div>

          <div className="mb-4 flex justify-between gap-3">
            <span className="text-slate-500">Payment Method</span>
            <span className="font-semibold">Cash After Service</span>
          </div>

          <div className="mb-4 flex justify-between gap-3">
            <span className="text-slate-500">Total Payable</span>
            <span className="font-bold text-blue-600">₹{totalAmount}</span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-slate-500">Payment Status</span>
            <StatusBadge status="Pending" />
          </div>
        </div>

        <p className="mb-6 text-sm text-slate-500">
          Please pay the service provider after the work is completed.
        </p>

        <Link
          to="/customer/bookings"
          className="block w-full rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          View My Bookings
        </Link>

        <Link
          to="/"
          className="mt-4 block text-sm font-medium text-blue-600 hover:underline"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
