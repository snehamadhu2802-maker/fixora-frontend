import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { updateBookingDraft } from "../../redux/slices/bookingSlice.js";
import {
  FaCalendarAlt,
  FaCalendarPlus,
  FaClock,
  FaCheckCircle,
  FaClipboardList,
  FaArrowRight,
  FaTools,
  FaMapMarkerAlt,
  FaExclamationCircle,
  FaPlus,
} from "react-icons/fa";
import { bookingAPI } from "../../api/api.js";

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingBooking, setPendingBooking] = useState(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("fixora_pending_booking");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.serviceId && parsed?.providerId) {
          setPendingBooking(parsed);
        }
      }
    } catch {
      // ignore JSON parse error
    }
  }, []);

  const handleResumeBooking = () => {
    if (!pendingBooking) return;
    dispatch(updateBookingDraft(pendingBooking));
    navigate("/booking", {
      state: {
        serviceId: pendingBooking.serviceId,
        providerId: pendingBooking.providerId,
      },
    });
  };

  const handleDismissPending = () => {
    sessionStorage.removeItem("fixora_pending_booking");
    setPendingBooking(null);
  };

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await bookingAPI.getMine();
      setBookings(Array.isArray(response?.bookings) ? response.bookings : []);
    } catch (err) {
      setError(err.message || "Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await bookingAPI.getMine();
        if (isMounted) {
          setBookings(Array.isArray(response?.bookings) ? response.bookings : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Unable to load your bookings.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, []);

  // Compute Statistics
  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Pending"
  ).length;

  const upcomingBookings = bookings.filter((booking) =>
    ["Confirmed", "In Progress"].includes(booking.bookingStatus)
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Completed"
  ).length;

  // Recent 5 Bookings (latest first)
  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.date) -
        new Date(a.createdAt || a.date)
    )
    .slice(0, 5);

  const getStatusStyle = (status) => {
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

  const stats = [
    {
      label: "Total Bookings",
      value: totalBookings,
      icon: FaClipboardList,
      color: "bg-[#F1F4F0] text-[#748873]",
    },
    {
      label: "Pending",
      value: pendingBookings,
      icon: FaClock,
      color: "bg-[#FAF6EE] text-[#8C6420]",
    },
    {
      label: "Upcoming",
      value: upcomingBookings,
      icon: FaCalendarAlt,
      color: "bg-[#F1F4F0] text-[#748873]",
    },
    {
      label: "Completed",
      value: completedBookings,
      icon: FaCheckCircle,
      color: "bg-[#F0F6F2] text-[#4F7355]",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">

      {/* Welcome Header with Action Button */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs">
        <div>
          <p className="text-sm font-medium text-[#748873]">
            Customer Dashboard
          </p>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#252525] mt-1">
            Welcome back, {user?.name || "Customer"}!
          </h1>

          <p className="text-sm text-[#77746F] mt-2">
            Manage your home service bookings, track active services, or schedule new repairs.
          </p>
        </div>

        <div className="shrink-0">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#748873] hover:bg-[#5E705D] text-white rounded-xl text-sm font-semibold shadow-xs transition-all"
          >
            <FaCalendarPlus size={14} />
            <span>Book a Service</span>
          </Link>
        </div>
      </div>

      {/* Pending Booking Notification Card */}
      {pendingBooking && (
        <div className="bg-[#252525] border border-[#3A3733] rounded-2xl p-5 text-white shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-[#748873] text-white">
                Pending Booking
              </span>
              <span className="text-xs text-[#A8A49D]">
                You selected a service before signing in
              </span>
            </div>
            <h3 className="text-lg font-bold text-white">
              {pendingBooking.serviceName} with {pendingBooking.providerName}
            </h3>
            <p className="text-xs text-[#A8A49D]">
              Total: ₹{pendingBooking.totalAmount} (₹{pendingBooking.serviceCharge} service + ₹{pendingBooking.platformFee} platform fee)
              {pendingBooking.providerCity ? ` • ${pendingBooking.providerCity}` : ""}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleResumeBooking}
              className="px-4 py-2 bg-[#748873] text-white hover:bg-[#5E705D] text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
            >
              <span>Continue Booking</span>
              <FaArrowRight size={11} />
            </button>
            <button
              type="button"
              onClick={handleDismissPending}
              className="px-3 py-2 bg-white/10 hover:bg-white/20 text-[#A8A49D] hover:text-white text-xs font-medium rounded-xl transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="bg-white rounded-2xl border border-[#E8E6E0] p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#77746F]">
                    {stat.label}
                  </p>

                  <h2 className="text-2xl font-bold text-[#252525] mt-2">
                    {loading ? "—" : stat.value}
                  </h2>
                </div>

                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}
                >
                  <Icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Bookings Card */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] shadow-xs">

        {/* Section Header */}
        <div className="p-5 sm:p-6 border-b border-[#E8E6E0] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#252525]">
              Recent Bookings
            </h2>

            <p className="text-sm text-[#77746F] mt-1">
              Your latest service booking activities
            </p>
          </div>

          <Link
            to="/customer/bookings"
            className="text-sm font-semibold text-[#748873] hover:text-[#5E705D] flex items-center gap-1.5"
          >
            <span>View All</span>
            <FaArrowRight size={12} />
          </Link>
        </div>

        {/* Section Content */}
        <div className="p-5 sm:p-6">

          {loading ? (
            <div className="py-12 text-center">
              <div className="w-8 h-8 border-3 border-[#E8E6E0] border-t-[#748873] rounded-full animate-spin mx-auto" />
              <p className="text-sm text-[#77746F] mt-3">
                Loading your bookings...
              </p>
            </div>
          ) : error ? (
            <div className="py-10 text-center">
              <FaExclamationCircle className="text-[#9E3D3D] text-2xl mx-auto mb-3" />

              <p className="text-sm text-[#9E3D3D] font-medium">{error}</p>

              <button
                onClick={fetchBookings}
                className="mt-4 px-4 py-2 bg-[#748873] hover:bg-[#5E705D] text-white rounded-xl text-sm font-medium transition-colors shadow-xs"
              >
                Try Again
              </button>
            </div>
          ) : recentBookings.length === 0 ? (
            /* Proper Empty State */
            <div className="py-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center mx-auto mb-4">
                <FaTools size={26} />
              </div>

              <h3 className="text-lg font-bold text-[#252525]">
                No bookings yet!
              </h3>

              <p className="text-sm text-[#77746F] mt-2 max-w-md mx-auto">
                You haven't booked any home services yet. Explore our verified professionals and book your first service today.
              </p>

              <div className="mt-5">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#748873] hover:bg-[#5E705D] text-white rounded-xl text-sm font-semibold transition-all shadow-xs"
                >
                  <FaPlus size={12} />
                  <span>Book a Service</span>
                </Link>
              </div>
            </div>
          ) : (
            /* Recent Bookings List */
            <div className="space-y-4">
              {recentBookings.map((booking) => (
                <div
                  key={booking._id}
                  className="border border-[#E8E6E0] rounded-xl p-4 sm:p-5 hover:border-[#748873]/50 transition-colors bg-white shadow-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                    <div className="flex items-start gap-3.5">
                      {booking.service?.image ? (
                        <img
                          src={booking.service.image}
                          alt={booking.service?.name || "Service"}
                          className="w-12 h-12 rounded-xl object-cover border border-[#E8E6E0] shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 shrink-0 rounded-xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center">
                          <FaTools size={18} />
                        </div>
                      )}

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-[#252525]">
                            {booking.service?.name || "Home Service"}
                          </h3>
                          {booking.service?.category && (
                            <span className="text-[11px] font-medium bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0] px-2 py-0.5 rounded-lg">
                              {booking.service.category}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-[#77746F] mt-1">
                          Provider: <span className="font-medium text-[#252525]">{booking.provider?.name || "Not assigned"}</span>
                          {booking.provider?.profession ? ` (${booking.provider.profession})` : ""}
                        </p>

                        <div className="flex items-center gap-4 text-xs text-[#77746F] mt-1.5 flex-wrap">
                          <span className="flex items-center gap-1.5">
                            <FaCalendarAlt className="text-[#77746F]" />
                            {booking.date} · {booking.time}
                          </span>

                          {booking.address?.city && (
                            <span className="flex items-center gap-1.5">
                              <FaMapMarkerAlt className="text-[#77746F]" />
                              {booking.address.city}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E8E6E0]">
                      <div className="text-base font-bold text-[#252525]">
                        ₹{booking.totalAmount}
                      </div>

                      <span
                        className={`px-3 py-1 rounded-lg text-xs font-semibold ${getStatusStyle(
                          booking.bookingStatus
                        )}`}
                      >
                        {booking.bookingStatus}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-[#E8E6E0] flex items-center justify-between text-xs">
                    <p className="text-[#77746F]">
                      Payment:{" "}
                      <span
                        className={`font-medium ${
                          booking.paymentStatus === "Paid"
                            ? "text-[#4F7355]"
                            : "text-[#8C6420]"
                        }`}
                      >
                        {booking.paymentStatus || "Pending"}
                      </span>
                    </p>

                    <Link
                      to={`/customer/bookings/${booking._id}`}
                      className="font-semibold text-[#748873] hover:text-[#5E705D] flex items-center gap-1"
                    >
                      <span>View Details</span>
                      <FaArrowRight size={10} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
