import React, { useState, useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { addNotification } from "../../redux/slices/authSlice.js";
import { bookingAPI } from "../../api/api.js";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import {
  FaCheck,
  FaTimes,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaClock,
  FaCalendarAlt,
  FaCheckDouble,
  FaRedo,
  FaInfoCircle,
  FaMoneyBillWave,
  FaUserCheck,
} from "react-icons/fa";

export default function ProviderBookings() {
  const dispatch = useDispatch();
  const authUser = useSelector((state) => state.auth.user);

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Fetch real bookings assigned to authenticated provider from MongoDB
  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await bookingAPI.getMine();
      if (!response || !response.success) {
        throw new Error(response?.message || "Failed to fetch jobs.");
      }
      setBookings(response.bookings || []);
    } catch (err) {
      setError(
        err.message || "Unable to connect to server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Handle provider booking status transitions
  const handleStatusChange = async (bookingId, newStatus) => {
    setActionLoadingId(bookingId);
    try {
      const response = await bookingAPI.updateStatus(bookingId, newStatus);
      if (!response.success) {
        throw new Error(response.message || "Status update failed.");
      }
      dispatch(
        addNotification({
          message: `Booking #${bookingId.slice(-6).toUpperCase()} updated to ${newStatus}.`,
          type: "success",
        })
      );
      await fetchBookings();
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

  // Handle cash payment confirmation by provider after service completion
  const handleConfirmCash = async (bookingId) => {
    setActionLoadingId(bookingId);
    try {
      const response = await bookingAPI.confirmCash(bookingId);
      if (!response.success) {
        throw new Error(response.message || "Payment confirmation failed.");
      }
      dispatch(
        addNotification({
          message: `Cash payment confirmed for booking #${bookingId.slice(-6).toUpperCase()}.`,
          type: "success",
        })
      );
      await fetchBookings();
    } catch (err) {
      dispatch(
        addNotification({
          message: err.message || "Failed to confirm cash payment.",
          type: "error",
        })
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const filtered = bookings.filter((b) => {
    if (filterStatus === "All") return true;
    return b.bookingStatus?.toLowerCase() === filterStatus.toLowerCase();
  });

  const statuses = [
    "All",
    "Pending",
    "Confirmed",
    "In Progress",
    "Completed",
    "Rejected",
    "Cancelled",
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">
            Technician Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] mt-1">
            My Jobs & Work Orders
          </h1>
          <p className="text-xs sm:text-sm text-[#77746F] mt-1">
            Review customer bookings, accept requests, and manage service
            progress from start to completion.
          </p>
        </div>

        <button
          onClick={fetchBookings}
          disabled={loading}
          className="px-3.5 py-2 rounded-xl border border-[#E8E6E0] hover:bg-[#FAF9F6] text-[#77746F] hover:text-[#252525] text-xs font-semibold flex items-center gap-2 self-start sm:self-auto transition-colors shadow-xs"
        >
          <FaRedo size={11} className={loading ? "animate-spin" : ""} />
          <span>Refresh Jobs</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-semibold">
        {statuses.map((status) => {
          const count =
            status === "All"
              ? bookings.length
              : bookings.filter(
                  (b) => b.bookingStatus?.toLowerCase() === status.toLowerCase()
                ).length;

          return (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3.5 py-1.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
                filterStatus === status
                  ? "bg-[#748873] text-white shadow-xs"
                  : "bg-white border border-[#E8E6E0] text-[#77746F] hover:bg-[#FAF9F6] hover:text-[#252525]"
              }`}
            >
              <span>{status}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  filterStatus === status
                    ? "bg-white/20 text-white"
                    : "bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Loading Skeleton */}
      {loading && bookings.length === 0 && (
        <div className="space-y-4 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-44 bg-white rounded-2xl border border-[#E8E6E0]"
            />
          ))}
        </div>
      )}

      {/* Error View */}
      {error && (
        <div className="p-8 bg-white rounded-2xl border border-[#EFCFCF] text-center space-y-3 max-w-lg mx-auto shadow-xs">
          <FaInfoCircle className="text-[#9E3D3D] text-2xl mx-auto" />
          <h3 className="font-bold text-[#252525] text-sm">Unable to Load Jobs</h3>
          <p className="text-xs text-[#77746F]">{error}</p>
          <button
            onClick={fetchBookings}
            className="px-4 py-2 bg-[#748873] text-white rounded-xl text-xs font-semibold hover:bg-[#5E705D] inline-flex items-center gap-2 shadow-xs transition-colors"
          >
            <FaRedo size={11} /> Try Again
          </button>
        </div>
      )}

      {/* Bookings List */}
      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map((b) => {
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
                className="bg-white rounded-2xl border border-[#E8E6E0] p-5 sm:p-6 shadow-xs space-y-4 hover:border-[#748873]/30 transition-colors"
              >
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E6E0]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-xs bg-[#FAF9F6] text-[#252525] px-2.5 py-0.5 rounded-lg border border-[#E8E6E0]">
                      #{shortId}
                    </span>
                    <span className="font-extrabold text-[#252525] text-sm sm:text-base">
                      {serviceName}
                    </span>
                    {b.service?.category && (
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 bg-[#F1F4F0] text-[#748873] border border-[#E8E6E0] rounded-md">
                        {b.service.category}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={b.paymentStatus} type="payment" />
                    <StatusBadge status={b.bookingStatus} type="booking" />
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
                  {/* Customer info */}
                  <div className="md:col-span-5 space-y-1">
                    <span className="text-[#77746F] font-semibold block uppercase text-[10px] tracking-wider">
                      Customer Information
                    </span>
                    <p className="font-bold text-[#252525] text-sm">{custName}</p>
                    <p className="text-[#748873] font-medium flex items-center gap-1.5">
                      <FaPhoneAlt size={11} /> {custPhone}
                    </p>
                    <p className="text-[#77746F] pt-1 leading-relaxed">
                      <FaMapMarkerAlt className="inline mr-1 text-[#77746F]" />
                      {[
                        b.address?.house,
                        b.address?.street,
                        b.address?.city,
                        b.address?.pincode ? `(${b.address.pincode})` : null,
                      ]
                        .filter(Boolean)
                        .join(", ") || "Address provided upon confirmation"}
                    </p>
                    {(b.customerNotes || b.address?.notes) && (
                      <p className="p-2.5 bg-[#FAF6EE] rounded-xl text-[#8C6420] italic mt-1 text-[11px] border border-[#EADBCA]">
                        Customer Note: "{b.customerNotes || b.address?.notes}"
                      </p>
                    )}
                  </div>

                  {/* Schedule & Fee */}
                  <div className="md:col-span-4 space-y-1">
                    <span className="text-[#77746F] font-semibold block uppercase text-[10px] tracking-wider">
                      Appointment & Fee
                    </span>
                    <p className="font-semibold text-[#252525] flex items-center gap-1.5">
                      <FaCalendarAlt size={11} className="text-[#77746F]" />{" "}
                      {b.date || "Scheduled Date"}
                    </p>
                    <p className="text-[#77746F] flex items-center gap-1.5">
                      <FaClock size={11} className="text-[#77746F]" />{" "}
                      {b.time || "Scheduled Time"}
                    </p>

                    <div className="pt-2">
                      <span className="text-[#77746F] text-[10px] block">
                        Service Fee (Earnings):
                      </span>
                      <span className="text-lg font-black text-[#252525]">
                        ₹{fee}
                      </span>
                      <span className="text-[10px] text-[#77746F] block">
                        Payment: {b.paymentMethod || "Cash After Service"}
                      </span>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="md:col-span-3 flex flex-col justify-end gap-2">
                    <span className="text-[#77746F] font-semibold text-[10px] uppercase tracking-wider">
                      Action Required:
                    </span>

                    {/* Pending state actions: Accept or Reject */}
                    {b.bookingStatus === "Pending" && (
                      <div className="flex gap-2">
                        <button
                          disabled={isUpdating}
                          onClick={() => handleStatusChange(b._id, "Confirmed")}
                          className="flex-1 py-2 bg-[#4F7355] hover:bg-[#3E5C43] disabled:opacity-50 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1 shadow-xs transition-colors"
                        >
                          <FaCheck size={10} /> Accept
                        </button>
                        <button
                          disabled={isUpdating}
                          onClick={() => handleStatusChange(b._id, "Rejected")}
                          className="flex-1 py-2 bg-[#FBF2F2] hover:bg-[#F5E6E6] disabled:opacity-50 text-[#9E3D3D] border border-[#EFCFCF] rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                        >
                          <FaTimes size={10} /> Reject
                        </button>
                      </div>
                    )}

                    {/* Confirmed state actions: Start Service */}
                    {b.bookingStatus === "Confirmed" && (
                      <button
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(b._id, "In Progress")}
                        className="w-full py-2.5 bg-[#748873] hover:bg-[#5E705D] disabled:opacity-50 text-white rounded-xl font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5"
                      >
                        <span>Start Service (In Progress)</span>
                      </button>
                    )}

                    {/* In Progress state actions: Mark Completed */}
                    {b.bookingStatus === "In Progress" && (
                      <button
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(b._id, "Completed")}
                        className="w-full py-2.5 bg-[#4F7355] hover:bg-[#3E5C43] disabled:opacity-50 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                      >
                        <FaCheckDouble />
                        <span>Mark Service Completed</span>
                      </button>
                    )}

                    {/* Completed state: Allow Cash Confirmation if pending */}
                    {b.bookingStatus === "Completed" && (
                      <div className="space-y-1.5">
                        <div className="p-2 rounded-xl bg-[#F0F6F2] text-[#4F7355] text-center font-bold text-xs border border-[#C2DBC7]">
                          ✓ Service Completed
                        </div>

                        {b.paymentStatus !== "Paid" &&
                          b.paymentMethod === "Cash After Service" && (
                            <button
                              disabled={isUpdating}
                              onClick={() => handleConfirmCash(b._id)}
                              className="w-full py-2 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                            >
                              <FaMoneyBillWave size={12} />
                              <span>Confirm Cash Received</span>
                            </button>
                          )}
                      </div>
                    )}

                    {/* Closed states */}
                    {b.bookingStatus === "Rejected" && (
                      <div className="p-2 rounded-xl bg-[#FBF2F2] text-[#9E3D3D] border border-[#EFCFCF] text-center font-medium text-xs">
                        Application Rejected
                      </div>
                    )}

                    {b.bookingStatus === "Cancelled" && (
                      <div className="p-2 rounded-xl bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0] text-center font-medium text-xs">
                        Cancelled by Customer
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty State when 0 jobs match */}
      {!loading && !error && filtered.length === 0 && (
        <div className="py-16 px-4 text-center rounded-3xl bg-[#FAF9F6] border border-dashed border-[#E8E6E0] space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-white border border-[#E8E6E0] text-[#77746F] flex items-center justify-center mx-auto shadow-xs">
            <FaCalendarAlt size={22} />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-[#252525] text-base">
              {filterStatus === "All"
                ? "No Jobs Assigned Yet"
                : `No "${filterStatus}" Jobs`}
            </h3>
            <p className="text-xs text-[#77746F] max-w-sm mx-auto leading-relaxed">
              {filterStatus === "All"
                ? "You currently have no jobs assigned to your professional account. New booking requests from homeowners will appear here in real-time."
                : `You currently have no booking requests marked as ${filterStatus}.`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
