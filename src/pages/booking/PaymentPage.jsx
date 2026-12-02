import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { clearBookingDraft } from "../../redux/slices/bookingSlice.js";
import { bookingAPI } from "../../api/api.js";
import { FaLock, FaUserCircle, FaExclamationCircle } from "react-icons/fa";

export default function PaymentPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const draft = useSelector(
    (state) => state.bookings?.currentBookingDraft || {}
  );
  const { user, isAuthenticated, role } = useSelector(
    (state) => state.auth || {}
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isCustomerLoggedIn = isAuthenticated && role === "customer";

  const serviceId =
    draft.serviceId || draft.service?._id || draft.service?.id;

  const providerId =
    draft.providerId || draft.provider?._id || draft.provider?.id;

  const date = draft.date || draft.selectedDate;
  const time = draft.time || draft.selectedTime;

  const address = {
    fullName: draft.address?.fullName || draft.fullName || user?.name || "",
    phone: draft.address?.phone || draft.phone || user?.phone || "",
    house: draft.address?.house || "",
    street: draft.address?.street || "",
    city: draft.address?.city || user?.city || "",
    pincode: draft.address?.pincode || "",
    notes: draft.address?.notes || "",
  };

  const customerNotes =
    draft.customerNotes || draft.notes || address.notes || "";

  const serviceName =
    draft.service?.name || draft.serviceName || "Selected service";

  const providerName =
    draft.provider?.name || draft.providerName || "Selected provider";

  const serviceCharge =
    Number(draft.serviceCharge ?? draft.service?.price ?? draft.price ?? 0);

  const platformFee = 49;
  const totalAmount = serviceCharge + platformFee;

  const handleConfirmBooking = async () => {
    setError("");

    if (!isCustomerLoggedIn) {
      setError(
        isAuthenticated
          ? `You are signed in as a ${role}. Please sign in with a customer account to complete your booking.`
          : "Please sign in to your customer account to complete your booking."
      );
      return;
    }

    if (!serviceId || !providerId || !date || !time) {
      setError(
        "Booking details are incomplete. Please go back and select service, provider, date and time."
      );
      return;
    }

    if (!address.fullName || !address.phone || !address.city) {
      setError(
        "Please go back and enter your name, phone number and city."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await bookingAPI.create({
        serviceId,
        providerId,
        date,
        time,
        address,
        customerNotes,
      });

      if (!response?.success || !response?.booking?._id) {
        throw new Error("Booking could not be confirmed. Please try again.");
      }

      // Clear the booking draft only upon verified success
      sessionStorage.removeItem("fixora_pending_booking");
      dispatch(clearBookingDraft());

      navigate("/payment/success", {
        replace: true,
        state: { booking: response.booking },
      });
    } catch (err) {
      setError(err.message || "Booking failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-xs sm:p-8 border border-[#E8E6E0]">
        <h1 className="text-2xl font-bold text-[#252525]">
          Confirm Your Booking
        </h1>
        <p className="mt-2 text-sm text-[#77746F]">
          Pay the service amount directly to the provider after the service.
        </p>

        {/* Auth Notice Banner when unauthenticated as a customer */}
        {!isCustomerLoggedIn && (
          <div className="mt-6 rounded-xl border border-[#EADBCA] bg-[#FAF6EE] p-4 text-xs sm:text-sm text-[#8C6420]">
            <div className="flex items-start gap-3">
              <FaLock className="text-[#8C6420] shrink-0 mt-0.5 text-base" />
              <div className="flex-1">
                <p className="font-bold">Customer Sign In Required</p>
                <p className="text-[#8C6420]/90 mt-0.5">
                  {isAuthenticated
                    ? `You are currently signed in as a ${role}. A customer account is required to place a home service booking.`
                    : "You must be signed in to your customer account to finalize and confirm this booking."}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white text-xs font-semibold shadow-xs transition-colors"
                  >
                    <FaUserCircle size={12} />
                    <span>Sign In as Customer</span>
                  </button>
                  <Link
                    to="/register"
                    className="px-3 py-2 text-xs font-semibold text-[#748873] hover:text-[#5E705D] transition-colors"
                  >
                    Create Account
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 space-y-4 rounded-xl border border-[#E8E6E0] bg-[#FAF9F6] p-5">
          <div className="flex justify-between gap-4">
            <span className="text-[#77746F]">Service</span>
            <span className="text-right font-semibold text-[#252525]">{serviceName}</span>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-[#77746F]">Provider</span>
            <span className="text-right font-semibold text-[#252525]">{providerName}</span>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-[#77746F]">Date</span>
            <span className="font-semibold text-[#252525]">{date || "Not selected"}</span>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-[#77746F]">Time</span>
            <span className="font-semibold text-[#252525]">{time || "Not selected"}</span>
          </div>

          <div className="border-t border-[#E8E6E0] pt-4">
            <div className="flex justify-between py-2 text-sm">
              <span className="text-[#77746F]">Service charge</span>
              <span className="font-semibold text-[#252525]">₹{serviceCharge}</span>
            </div>
            <div className="flex justify-between py-2 text-sm">
              <span className="text-[#77746F]">Platform fee</span>
              <span className="font-semibold text-[#252525]">₹{platformFee}</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-[#E8E6E0] pt-4 text-lg font-bold">
              <span className="text-[#252525]">Total amount</span>
              <span className="text-2xl font-black text-[#748873]">₹{totalAmount}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-[#C2DBC7] bg-[#F0F6F2] p-5">
          <h2 className="font-semibold text-[#4F7355]">
            Cash After Service (COD)
          </h2>
          <p className="mt-1 text-sm text-[#4F7355]/90">
            No online payment is required now. Pay the provider directly after
            service completion.
          </p>
          <p className="mt-3 text-sm font-semibold text-[#4F7355]">
            Payment status: Pending
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-xl bg-[#FBF2F2] border border-[#EFCFCF] p-3 text-sm text-[#9E3D3D] flex items-center gap-2">
            <FaExclamationCircle className="shrink-0 text-[#9E3D3D]" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleConfirmBooking}
          disabled={loading || !isCustomerLoggedIn}
          className="mt-6 w-full rounded-xl bg-[#748873] px-5 py-3 font-semibold text-white transition hover:bg-[#5E705D] disabled:cursor-not-allowed disabled:opacity-60 shadow-xs active:scale-[0.99]"
        >
          {loading
            ? "Creating booking..."
            : isCustomerLoggedIn
            ? "Confirm Booking"
            : "Sign In to Confirm Booking"}
        </button>

        <p className="mt-3 text-center text-xs text-[#77746F]">
          Your booking will be confirmed and added to your customer records.
        </p>
      </div>
    </div>
  );
}
