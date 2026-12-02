
import { useLocation, useNavigate } from "react-router-dom";

export default function PaymentSuccess() {
  const location = useLocation();
  const navigate = useNavigate();

  const booking = location.state?.booking;

  if (!booking?._id) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F7F4] px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xs border border-[#E8E6E0]">
          <h1 className="text-xl font-bold text-[#252525]">
            Booking details unavailable
          </h1>
          <p className="mt-3 text-sm text-[#77746F]">
            Please check My Bookings to see whether your booking was saved.
          </p>
          <button
            onClick={() => navigate("/customer/bookings")}
            className="mt-6 rounded-xl bg-[#748873] hover:bg-[#5E705D] px-6 py-3 font-semibold text-white shadow-xs transition-colors"
          >
            Go to My Bookings
          </button>
        </div>
      </div>
    );
  }

  const serviceName = booking.service?.name || "Service";
  const providerName = booking.provider?.name || "Assigned provider";
  const totalAmount = booking.totalAmount ?? 0;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F7F4] px-4 py-10">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-xs border border-[#E8E6E0]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0F6F2] border border-[#C2DBC7] text-2xl text-[#4F7355]">
          ✓
        </div>

        <h1 className="mt-5 text-2xl font-bold text-[#252525]">
          Booking Confirmed!
        </h1>
        <p className="mt-2 text-sm text-[#77746F]">
          Your booking request has been successfully saved.
        </p>

        <div className="mt-6 rounded-xl border border-[#E8E6E0] bg-[#FAF9F6] p-5 text-left space-y-1">
          <div className="flex justify-between gap-3 py-2 text-sm border-b border-[#E8E6E0]">
            <span className="text-[#77746F]">Booking ID</span>
            <span className="break-all text-right font-semibold text-[#252525]">
              {booking._id}
            </span>
          </div>

          <div className="flex justify-between gap-3 py-2 text-sm border-b border-[#E8E6E0]">
            <span className="text-[#77746F]">Service</span>
            <span className="text-right font-semibold text-[#252525]">{serviceName}</span>
          </div>

          <div className="flex justify-between gap-3 py-2 text-sm border-b border-[#E8E6E0]">
            <span className="text-[#77746F]">Provider</span>
            <span className="text-right font-semibold text-[#252525]">{providerName}</span>
          </div>

          <div className="flex justify-between gap-3 py-2 text-sm border-b border-[#E8E6E0]">
            <span className="text-[#77746F]">Date</span>
            <span className="font-semibold text-[#252525]">{booking.date}</span>
          </div>

          <div className="flex justify-between gap-3 py-2 text-sm border-b border-[#E8E6E0]">
            <span className="text-[#77746F]">Time</span>
            <span className="font-semibold text-[#252525]">{booking.time}</span>
          </div>

          <div className="flex justify-between gap-3 py-2 text-sm border-b border-[#E8E6E0]">
            <span className="text-[#77746F]">Total</span>
            <span className="font-bold text-[#748873] text-base">₹{totalAmount}</span>
          </div>

          <div className="flex justify-between gap-3 py-2 text-sm border-b border-[#E8E6E0]">
            <span className="text-[#77746F]">Booking status</span>
            <span className="font-semibold text-[#4F7355]">{booking.bookingStatus}</span>
          </div>

          <div className="flex justify-between gap-3 py-2 text-sm">
            <span className="text-[#77746F]">Payment</span>
            <span className="text-right font-semibold text-[#252525]">
              {booking.paymentMethod} – {booking.paymentStatus}
            </span>
          </div>
        </div>

        <button
          onClick={() => navigate("/customer/bookings")}
          className="mt-7 w-full rounded-xl bg-[#748873] hover:bg-[#5E705D] px-5 py-3 font-semibold text-white shadow-xs transition-colors"
        >
          View My Bookings
        </button>

        <button
          onClick={() => navigate("/")}
          className="mt-3 w-full rounded-xl border border-[#E8E6E0] bg-white px-5 py-3 font-semibold text-[#252525] hover:bg-[#FAF9F6] transition-colors"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}
