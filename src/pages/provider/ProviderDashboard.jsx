import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { addNotification } from "../../redux/slices/authSlice.js";
import { providerAPI, bookingAPI, getAvatarUrl } from "../../api/api.js";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import {
  FaTools,
  FaArrowRight,
  FaCheck,
  FaTimes,
  FaCalendarAlt,
  FaRedo,
  FaInfoCircle,
  FaHourglassHalf,
  FaCheckCircle,
  FaStar,
} from "react-icons/fa";

export default function ProviderDashboard() {
  const dispatch = useDispatch();
  const authUser = useSelector((state) => state.auth.user);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dashboardData, setDashboardData] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const isApproved =
    authUser?.isApproved === true &&
    (!authUser?.approvalStatus || authUser?.approvalStatus === "approved");

  // Fetch real authenticated dashboard data from backend MongoDB
  const fetchDashboard = useCallback(async () => {
    if (!isApproved) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await providerAPI.getDashboard();
      if (!response || !response.success) {
        throw new Error(response?.message || "Failed to load dashboard data.");
      }
      setDashboardData(response);
    } catch (err) {
      setError(
        err.message || "Unable to connect to server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [isApproved]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // Handle provider booking status transitions
  const handleStatusChange = async (bookingId, newStatus) => {
    setActionLoadingId(bookingId);
    try {
      const res = await bookingAPI.updateStatus(bookingId, newStatus);
      if (!res.success) {
        throw new Error(res.message || "Status update failed.");
      }
      dispatch(
        addNotification({
          message: `Booking #${bookingId.slice(-6).toUpperCase()} updated to ${newStatus}.`,
          type: "success",
        })
      );
      // Refresh real dashboard data from server
      await fetchDashboard();
    } catch (err) {
      dispatch(
        addNotification({
          message: err.message || "Failed to update booking status.",
          type: "error",
        })
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  // Guard against unapproved / pending providers
  if (!authUser || authUser?.role !== "provider" || !isApproved) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-[#EADBCA] p-8 text-center space-y-4 shadow-xs animate-fade-in">
          <div className="w-14 h-14 bg-[#FAF6EE] text-[#8C6420] border border-[#EADBCA] rounded-2xl flex items-center justify-center mx-auto text-2xl font-bold">
            <FaHourglassHalf />
          </div>
          <h2 className="text-xl font-bold text-[#252525]">
            Account Pending Approval
          </h2>
          <p className="text-xs text-[#77746F] leading-relaxed">
            Registration successful. Your account is waiting for admin approval.
            You cannot access the provider dashboard until your account is approved.
          </p>
          <div className="pt-2">
            <Link
              to="/login?role=provider"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-medium text-xs transition-colors shadow-xs"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading && !dashboardData) {
    return (
      <div className="space-y-6 animate-pulse p-2">
        <div className="h-24 bg-white rounded-2xl border border-[#E8E6E0]" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-20 bg-white rounded-xl border border-[#E8E6E0]"
            />
          ))}
        </div>
        <div className="h-64 bg-white rounded-xl border border-[#E8E6E0]" />
      </div>
    );
  }

  // Error state
  if (error && !dashboardData) {
    return (
      <div className="p-8 bg-white rounded-2xl border border-[#EFCFCF] text-center space-y-4 max-w-lg mx-auto my-12 shadow-xs">
        <div className="w-12 h-12 rounded-xl bg-[#FBF2F2] text-[#9E3D3D] flex items-center justify-center mx-auto">
          <FaInfoCircle size={24} />
        </div>
        <h2 className="text-base font-bold text-[#252525]">
          Unable to Load Dashboard
        </h2>
        <p className="text-xs text-[#77746F]">{error}</p>
        <button
          onClick={fetchDashboard}
          className="px-4 py-2 bg-[#748873] text-white rounded-xl text-xs font-semibold hover:bg-[#5E705D] inline-flex items-center gap-2 shadow-xs transition-colors"
        >
          <FaRedo size={11} /> Retry
        </button>
      </div>
    );
  }

  const { stats, recentBookings, provider } = dashboardData || {
    stats: {
      totalServices: 0,
      pendingRequests: 0,
      upcomingJobs: 0,
      completedJobs: 0,
      totalEarnings: 0,
    },
    recentBookings: [],
    provider: authUser,
  };

  const displayName = provider?.name || authUser?.name || "Service Professional";
  const displayTrade =
    provider?.profession || authUser?.profession || "General Specialist";

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Provider Banner */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            {provider?.avatar || authUser?.avatar ? (
              <img
                src={getAvatarUrl(provider?.avatar || authUser?.avatar)}
                alt={displayName}
                className="w-14 h-14 rounded-2xl object-cover ring-2 ring-[#748873]/20 shadow-xs"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-[#748873] text-white flex items-center justify-center font-black text-xl shadow-xs ring-2 ring-[#748873]/20">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-[#252525]">
                Provider Dashboard
              </h1>
              <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7] inline-flex items-center gap-1">
                <FaCheckCircle size={10} /> Verified
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#77746F] mt-1">
              Welcome, <strong className="text-[#252525]">{displayName}</strong> • {displayTrade}
              {provider?.city ? ` in ${provider.city}` : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchDashboard}
            disabled={loading}
            title="Refresh dashboard data"
            className="p-2.5 rounded-xl border border-[#E8E6E0] text-[#77746F] hover:bg-[#FAF9F6] hover:text-[#252525] transition-colors"
          >
            <FaRedo size={12} className={loading ? "animate-spin" : ""} />
          </button>

          <Link
            to="/provider/reviews"
            className="px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] bg-white hover:bg-[#FAF9F6] text-[#252525] font-medium text-xs sm:text-sm transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <FaStar size={12} className="text-[#C88A32]" />
            <span>Reviews</span>
          </Link>

          <Link
            to="/provider/services"
            className="px-4 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-medium text-xs sm:text-sm transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <FaTools size={12} />
            <span>Manage Services</span>
          </Link>
        </div>
      </div>

      {/* 5 Real Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white p-4 rounded-xl border border-[#E8E6E0] space-y-1 shadow-xs">
          <span className="text-xs font-medium text-[#77746F]">
            Active Services
          </span>
          <p className="text-2xl font-extrabold text-[#252525]">
            {stats?.totalServices || 0}
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#E8E6E0] space-y-1 shadow-xs">
          <span className="text-xs font-medium text-[#77746F]">
            Pending Requests
          </span>
          <p className="text-2xl font-extrabold text-[#8C6420]">
            {stats?.pendingRequests || 0}
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#E8E6E0] space-y-1 shadow-xs">
          <span className="text-xs font-medium text-[#77746F]">
            Upcoming Jobs
          </span>
          <p className="text-2xl font-extrabold text-[#748873]">
            {stats?.upcomingJobs || 0}
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#E8E6E0] space-y-1 shadow-xs">
          <span className="text-xs font-medium text-[#77746F]">
            Completed Jobs
          </span>
          <p className="text-2xl font-extrabold text-[#4F7355]">
            {stats?.completedJobs || 0}
          </p>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-white p-4 rounded-xl border border-[#E8E6E0] space-y-1 shadow-xs">
          <span className="text-xs font-medium text-[#77746F]">
            Total Earnings
          </span>
          <p className="text-2xl font-extrabold text-[#252525]">
            ₹{stats?.totalEarnings || 0}
          </p>
        </div>
      </div>

      {/* Recent Booking Requests */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#252525]">
              Recent Booking Requests
            </h2>
            <p className="text-xs text-[#77746F]">
              Real jobs assigned to your professional account
            </p>
          </div>

          <Link
            to="/provider/bookings"
            className="text-xs font-semibold text-[#748873] hover:text-[#5E705D] flex items-center gap-1 transition-colors"
          >
            <span>View All ({recentBookings?.length || 0})</span>
            <FaArrowRight size={10} />
          </Link>
        </div>

        {recentBookings && recentBookings.length > 0 ? (
          <div className="space-y-3">
            {recentBookings.map((b) => {
              const shortId = b._id ? b._id.slice(-6).toUpperCase() : "N/A";
              const custName =
                b.customer?.name || b.address?.fullName || "Customer";
              const custPhone =
                b.customer?.phone || b.address?.phone || "N/A";
              const serviceName =
                b.service?.name || "Home Service Request";
              const fee =
                typeof b.serviceCharge === "number"
                  ? b.serviceCharge
                  : b.totalAmount || 0;

              const isUpdating = actionLoadingId === b._id;

              return (
                <div
                  key={b._id}
                  className="p-4 rounded-xl border border-[#E8E6E0] bg-[#FAF9F6] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs sm:text-sm hover:bg-white transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-[#252525] truncate">
                        {serviceName}
                      </span>
                      <span className="text-[11px] font-mono text-[#77746F] bg-white px-2 py-0.5 rounded-md border border-[#E8E6E0]">
                        #{shortId}
                      </span>
                      <StatusBadge status={b.bookingStatus} type="booking" />
                      <StatusBadge status={b.paymentStatus} type="payment" />
                    </div>

                    <p className="text-xs text-[#77746F]">
                      Customer: <strong className="text-[#252525]">{custName}</strong> ({custPhone}) •{" "}
                      {b.date} at {b.time}
                    </p>

                    <p className="text-xs text-[#77746F] truncate max-w-xl">
                      Location:{" "}
                      {[
                        b.address?.house,
                        b.address?.street,
                        b.address?.city,
                        b.address?.pincode,
                      ]
                        .filter(Boolean)
                        .join(", ") || "Address provided upon confirmation"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <span className="font-extrabold text-[#252525] mr-2 text-base">
                      ₹{fee}
                    </span>

                    {b.bookingStatus === "Pending" && (
                      <>
                        <button
                          disabled={isUpdating}
                          onClick={() => handleStatusChange(b._id, "Confirmed")}
                          className="px-3 py-1.5 bg-[#4F7355] hover:bg-[#3E5C43] disabled:opacity-50 text-white rounded-lg font-bold text-xs flex items-center gap-1 shadow-xs transition-colors"
                        >
                          <FaCheck size={10} /> Accept
                        </button>
                        <button
                          disabled={isUpdating}
                          onClick={() => handleStatusChange(b._id, "Rejected")}
                          className="px-3 py-1.5 bg-[#FBF2F2] hover:bg-[#F5E6E6] disabled:opacity-50 text-[#9E3D3D] border border-[#EFCFCF] rounded-lg font-bold text-xs flex items-center gap-1 transition-colors"
                        >
                          <FaTimes size={10} /> Reject
                        </button>
                      </>
                    )}

                    {b.bookingStatus === "Confirmed" && (
                      <button
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(b._id, "In Progress")}
                        className="px-3 py-1.5 bg-[#748873] hover:bg-[#5E705D] disabled:opacity-50 text-white rounded-lg font-bold text-xs shadow-xs transition-colors"
                      >
                        Start Service
                      </button>
                    )}

                    {b.bookingStatus === "In Progress" && (
                      <button
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(b._id, "Completed")}
                        className="px-3 py-1.5 bg-[#4F7355] hover:bg-[#3E5C43] disabled:opacity-50 text-white rounded-lg font-bold text-xs shadow-xs transition-colors"
                      >
                        Mark Completed
                      </button>
                    )}

                    {b.bookingStatus === "Completed" && (
                      <span className="text-[#4F7355] text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#F0F6F2] border border-[#C2DBC7]">
                        ✓ Completed
                      </span>
                    )}

                    {(b.bookingStatus === "Cancelled" ||
                      b.bookingStatus === "Rejected") && (
                      <span className="text-[#77746F] text-xs font-medium px-2 py-1 rounded-lg bg-[#FAF9F6] border border-[#E8E6E0]">
                        Closed
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State for Providers with No Bookings */
          <div className="py-12 px-4 text-center rounded-2xl bg-[#FAF9F6] border border-dashed border-[#E8E6E0] space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-white border border-[#E8E6E0] text-[#77746F] flex items-center justify-center mx-auto shadow-xs">
              <FaCalendarAlt size={20} />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-[#252525] text-sm">
                No Booking Requests Yet
              </h3>
              <p className="text-xs text-[#77746F] max-w-sm mx-auto">
                You currently have no booking requests. When homeowners book your
                trade services, assignments will appear here in real-time.
              </p>
            </div>
            <div className="pt-1">
              <Link
                to="/provider/services"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#748873] hover:bg-[#5E705D] text-white font-semibold text-xs rounded-xl shadow-xs transition-colors"
              >
                <FaTools size={11} />
                Configure Services
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
