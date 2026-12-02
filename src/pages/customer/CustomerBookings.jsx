import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { bookingAPI } from "../../api/api.js";
import {
  FaCalendarAlt,
  FaClock,
  FaMapMarkerAlt,
  FaTools,
  FaArrowRight,
  FaExclamationCircle,
  FaSyncAlt,
  FaPlus,
  FaCheckCircle,
} from "react-icons/fa";

export default function CustomerBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await bookingAPI.getMine();
      setBookings(
        Array.isArray(response?.bookings) ? response.bookings : []
      );
    } catch (err) {
      setError(err.message || "Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await bookingAPI.getMine();
        if (active) {
          setBookings(
            Array.isArray(response?.bookings) ? response.bookings : []
          );
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load your bookings.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, []);

  const filters = [
    "All",
    "Pending",
    "Confirmed",
    "In Progress",
    "Completed",
    "Cancelled",
    "Rejected",
  ];

  const filteredBookings = useMemo(() => {
    if (filter === "All") return bookings;
    return bookings.filter(
      (booking) =>
        (booking.bookingStatus || "").toLowerCase() === filter.toLowerCase()
    );
  }, [bookings, filter]);

  const statusClass = (status) => {
    switch (status) {
      case "Completed":
        return "bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7]";
      case "Confirmed":
        return "bg-[#F1F4F0] text-[#748873] border border-[#E8E6E0]";
      case "In Progress":
        return "bg-[#FAF6EE] text-[#8C6420] border border-[#EADBCA]";
      case "Cancelled":
      case "Rejected":
        return "bg-[#FBF2F2] text-[#9E3D3D] border border-[#EFCFCF]";
      case "Pending":
      default:
        return "bg-[#FAF6EE] text-[#8C6420] border border-[#EADBCA]";
    }
  };

  const paymentBadgeClass = (paymentStatus) => {
    if (paymentStatus === "Paid") {
      return "bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7]";
    }
    return "bg-[#FAF6EE] text-[#8C6420] border border-[#EADBCA]";
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">
            Customer Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#252525] mt-1">
            My Bookings
          </h1>
          <p className="text-sm text-[#77746F] mt-1">
            View, track, and manage all your home service appointments.
          </p>
        </div>

        <button
          onClick={() => navigate("/services")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-semibold text-sm shadow-xs transition-all shrink-0"
        >
          <FaPlus size={12} />
          <span>Book a Service</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {filters.map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              filter === item
                ? "bg-[#748873] text-white shadow-xs font-bold"
                : "bg-white border border-[#E8E6E0] text-[#77746F] hover:bg-[#FAF9F6] hover:text-[#252525]"
            }`}
          >
            {item}
            {item !== "All" && (
              <span className="ml-1.5 opacity-80">
                (
                {
                  bookings.filter(
                    (b) =>
                      (b.bookingStatus || "").toLowerCase() ===
                      item.toLowerCase()
                  ).length
                }
                )
              </span>
            )}
            {item === "All" && (
              <span className="ml-1.5 opacity-80">({bookings.length})</span>
            )}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-12 text-center shadow-xs">
          <div className="w-8 h-8 border-3 border-[#E8E6E0] border-t-[#748873] rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-[#252525] mt-4">
            Loading your bookings...
          </p>
          <p className="text-xs text-[#77746F] mt-1">
            Retrieving your service records from the server
          </p>
        </div>
      )}

      {/* Error State with In-Place Retry */}
      {!loading && error && (
        <div className="bg-white rounded-2xl border border-[#EFCFCF] p-8 text-center shadow-xs">
          <FaExclamationCircle className="text-3xl text-[#9E3D3D] mx-auto mb-2" />
          <h3 className="text-base font-bold text-[#252525]">
            Failed to load bookings
          </h3>
          <p className="text-sm text-[#9E3D3D] mt-1 max-w-md mx-auto">{error}</p>
          <button
            onClick={fetchBookings}
            className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white text-sm font-semibold transition-all shadow-xs"
          >
            <FaSyncAlt size={12} />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Empty States */}
      {!loading && !error && filteredBookings.length === 0 && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-12 text-center shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center mx-auto mb-4">
            <FaTools size={24} />
          </div>

          <h3 className="text-lg font-bold text-[#252525]">
            {bookings.length === 0
              ? "No bookings yet!"
              : `No ${filter.toLowerCase()} bookings found`}
          </h3>

          <p className="text-sm text-[#77746F] mt-2 max-w-md mx-auto">
            {bookings.length === 0
              ? "You haven't scheduled any home services yet. Browse our verified professionals and book your first service today."
              : `You do not have any bookings currently marked as "${filter}". Try selecting a different filter or reset to All.`}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {bookings.length === 0 ? (
              <button
                onClick={() => navigate("/services")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white text-sm font-semibold transition-all shadow-xs"
              >
                <FaPlus size={12} />
                <span>Explore Services & Book</span>
              </button>
            ) : (
              <button
                onClick={() => setFilter("All")}
                className="px-5 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white text-sm font-semibold transition-all shadow-xs"
              >
                Show All Bookings
              </button>
            )}
          </div>
        </div>
      )}

      {/* Bookings List */}
      {!loading && !error && filteredBookings.length > 0 && (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <div
              key={booking._id}
              className="bg-white rounded-2xl border border-[#E8E6E0] p-5 sm:p-6 shadow-xs hover:border-[#748873]/50 transition-colors"
            >
              {/* Card Top: Title & Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E8E6E0]">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-bold text-[#252525]">
                      {booking.service?.name || "Home Service Booking"}
                    </h2>
                    {booking.service?.category && (
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0]">
                        {booking.service.category}
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-mono text-[#77746F] mt-1">
                    Booking ID: <span className="text-[#252525] font-semibold">{booking._id}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center">
                  <span
                    className={`px-3 py-1 rounded-lg text-xs font-semibold ${statusClass(
                      booking.bookingStatus
                    )}`}
                  >
                    {booking.bookingStatus || "Pending"}
                  </span>
                </div>
              </div>

              {/* Card Body: Details Grid */}
              <div className="py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm">
                {/* Provider */}
                <div>
                  <p className="text-[#77746F] font-medium">Provider</p>
                  <p className="font-semibold text-[#252525] mt-1">
                    {booking.provider?.name || "Not assigned"}
                  </p>
                  {booking.provider?.profession && (
                    <p className="text-xs text-[#748873] mt-0.5">
                      {booking.provider.profession}
                    </p>
                  )}
                </div>

                {/* Date & Time */}
                <div>
                  <p className="text-[#77746F] font-medium">Scheduled Date & Time</p>
                  <p className="font-semibold text-[#252525] mt-1 flex items-center gap-1.5">
                    <FaCalendarAlt className="text-[#77746F]" />
                    <span>
                      {booking.date} at {booking.time}
                    </span>
                  </p>
                </div>

                {/* Total Amount */}
                <div>
                  <p className="text-[#77746F] font-medium">Total Amount</p>
                  <p className="text-base font-bold text-[#252525] mt-0.5">
                    ₹{booking.totalAmount ?? 0}
                  </p>
                  <p className="text-[11px] text-[#77746F]">
                    Includes ₹{booking.platformFee || 49} platform fee
                  </p>
                </div>

                {/* Payment Method & Status */}
                <div>
                  <p className="text-[#77746F] font-medium">Payment</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-[#252525] font-medium text-xs">
                      {booking.paymentMethod || "Cash After Service"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold ${paymentBadgeClass(
                        booking.paymentStatus
                      )}`}
                    >
                      {booking.paymentStatus || "Pending"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Footer: Address & View Details Action */}
              <div className="pt-4 border-t border-[#E8E6E0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-[#77746F] flex items-center gap-1.5">
                  <FaMapMarkerAlt className="text-[#77746F] shrink-0" />
                  <span>
                    {booking.address?.house
                      ? `${booking.address.house}, ${booking.address.street}, ${booking.address.city}`
                      : booking.address?.city || "Address on record"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(`/customer/bookings/${booking._id}`, {
                      state: { booking },
                    })
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-[#748873] text-[#748873] hover:bg-[#F1F4F0] text-xs font-semibold transition-all self-end sm:self-auto"
                >
                  <span>View Details</span>
                  <FaArrowRight size={10} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
