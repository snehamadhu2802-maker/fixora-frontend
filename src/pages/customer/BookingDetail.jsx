import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addNotification } from "../../redux/slices/authSlice.js";
import { bookingAPI, reviewAPI } from "../../api/api.js";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import StarRating from "../../components/common/StarRating.jsx";
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaClock,
  FaMapMarkerAlt,
  FaTools,
  FaUser,
  FaPhoneAlt,
  FaCheckCircle,
  FaExclamationCircle,
  FaSyncAlt,
  FaStar,
  FaPaperPlane,
} from "react-icons/fa";

const RATING_LABELS = {
  1: "1 Star - Poor",
  2: "2 Stars - Fair",
  3: "3 Stars - Good",
  4: "4 Stars - Very Good",
  5: "5 Stars - Excellent",
};

export default function BookingDetail() {
  const { id } = useParams();
  const location = useLocation();
  const dispatch = useDispatch();

  const [booking, setBooking] = useState(location.state?.booking || null);
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(!location.state?.booking);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Review submission state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const fetchBooking = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError("");
      const response = await bookingAPI.getOne(id);
      if (response?.booking) {
        setBooking(response.booking);
        setReview(response.review || null);
      } else {
        throw new Error("Booking not found.");
      }
    } catch (err) {
      setError(err.message || "Failed to load booking details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      if (!id) return;
      try {
        if (!location.state?.booking) {
          setLoading(true);
        }
        setError("");
        const response = await bookingAPI.getOne(id);
        if (active && response?.booking) {
          setBooking(response.booking);
          setReview(response.review || null);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load booking details.");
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
  }, [id, location.state?.booking]);

  const handleCancel = async () => {
    if (!booking?._id) return;
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;

    try {
      setActionLoading(true);
      await bookingAPI.updateStatus(booking._id, "Cancelled");
      dispatch(
        addNotification({
          message: "Booking has been cancelled.",
          type: "warning",
        })
      );
      fetchBooking();
    } catch (err) {
      dispatch(
        addNotification({
          message: err.message || "Unable to cancel booking.",
          type: "danger",
        })
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e?.preventDefault();
    if (!booking?._id) return;
    if (!rating || rating < 1 || rating > 5) {
      setReviewError("Please select a rating between 1 and 5 stars.");
      return;
    }

    try {
      setReviewSubmitting(true);
      setReviewError("");
      const response = await reviewAPI.create({
        bookingId: booking._id,
        rating: Number(rating),
        comment: comment.trim(),
      });

      if (response?.review) {
        setReview(response.review);
        setShowReviewForm(false);
        dispatch(
          addNotification({
            message: "Your review has been submitted successfully. Thank you!",
            type: "success",
          })
        );
      } else {
        throw new Error("Unable to save review. Please try again.");
      }
    } catch (err) {
      const errMsg = err.message || "Failed to submit review.";
      setReviewError(errMsg);
      dispatch(
        addNotification({
          message: errMsg,
          type: "danger",
        })
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-3xl">
        <Link
          to="/customer/bookings"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#77746F] hover:text-[#748873] transition-colors"
        >
          <FaArrowLeft />
          <span>Back to My Bookings</span>
        </Link>

        <div className="bg-white rounded-xl border border-[#E8E6E0] p-12 text-center shadow-xs">
          <div className="w-9 h-9 border-4 border-[#E8E6E0] border-t-[#748873] rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-[#252525] mt-4">
            Loading booking details...
          </p>
        </div>
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="space-y-6 max-w-3xl">
        <Link
          to="/customer/bookings"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#77746F] hover:text-[#748873] transition-colors"
        >
          <FaArrowLeft />
          <span>Back to My Bookings</span>
        </Link>

        <div className="bg-white rounded-xl border border-[#EFCFCF] p-8 text-center shadow-xs">
          <FaExclamationCircle className="text-3xl text-[#9E3D3D] mx-auto mb-2" />
          <h3 className="text-base font-bold text-[#252525]">
            Booking Not Found
          </h3>
          <p className="text-sm text-[#77746F] mt-1">{error}</p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <Link
              to="/customer/bookings"
              className="px-4 py-2 border border-[#E8E6E0] rounded-lg text-sm font-medium text-[#252525] hover:bg-[#FAF9F6] transition-colors"
            >
              Back to Bookings
            </Link>
            <button
              onClick={fetchBooking}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#748873] hover:bg-[#5E705D] text-white rounded-lg text-sm font-semibold transition-colors"
            >
              <FaSyncAlt size={12} />
              <span>Try Again</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isCompleted = booking.bookingStatus === "Completed";
  const isInProgress = booking.bookingStatus === "In Progress" || isCompleted;
  const isConfirmed = booking.bookingStatus === "Confirmed" || isInProgress;
  const isPaid = booking.paymentStatus === "Paid";
  const isCancelled = booking.bookingStatus === "Cancelled";
  const isRejected = booking.bookingStatus === "Rejected";

  const timelineSteps = [
    { label: "Booking Request Placed", completed: true },
    {
      label: "Provider Confirmed",
      completed: isConfirmed && !isCancelled && !isRejected,
    },
    {
      label: "Service In Progress",
      completed: isInProgress && !isCancelled && !isRejected,
    },
    {
      label: "Service Completed",
      completed: isCompleted && !isCancelled && !isRejected,
    },
  ];

  const serviceName =
    booking.service?.name || booking.serviceName || "Home Service Booking";
  const category = booking.service?.category || booking.category || "Service";
  const providerName =
    booking.provider?.name || booking.providerName || "Assigned Provider";
  const providerPhone =
    booking.provider?.phone || booking.providerPhone || "Not specified";
  const providerProfession = booking.provider?.profession || "";

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Back button */}
      <Link
        to="/customer/bookings"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#77746F] hover:text-[#748873] transition-colors"
      >
        <FaArrowLeft />
        <span>Back to My Bookings</span>
      </Link>

      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <span className="text-xs font-mono text-[#77746F] block">
            Booking ID:{" "}
            <span className="text-[#252525] font-semibold">{booking._id}</span>
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-[#252525] mt-1">
            {serviceName}
          </h1>
          <p className="text-xs text-[#748873] font-semibold mt-0.5">
            {category}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge status={booking.paymentStatus} type="payment" />
          <StatusBadge status={booking.bookingStatus} type="booking" />
        </div>
      </div>

      {/* Cancelled / Rejected Notification Banner */}
      {isCancelled && (
        <div className="rounded-xl border border-[#EFCFCF] bg-[#FBF2F2] p-4 text-xs sm:text-sm text-[#9E3D3D] flex items-center gap-2.5">
          <FaExclamationCircle className="text-[#9E3D3D] shrink-0 text-base" />
          <span>
            This booking has been cancelled. If you need service, please place a new booking.
          </span>
        </div>
      )}

      {isRejected && (
        <div className="rounded-xl border border-[#EFCFCF] bg-[#FBF2F2] p-4 text-xs sm:text-sm text-[#9E3D3D] flex items-center gap-2.5">
          <FaExclamationCircle className="text-[#9E3D3D] shrink-0 text-base" />
          <span>
            This booking was declined by the provider. Please browse other available professionals for your service.
          </span>
        </div>
      )}

      {/* Status Timeline (when active) */}
      {!isCancelled && !isRejected && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 space-y-4 shadow-xs">
          <h2 className="text-sm font-bold text-[#252525]">
            Booking Status Progress
          </h2>

          <div className="space-y-4 pl-2">
            {timelineSteps.map((step, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 text-xs sm:text-sm"
              >
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                    step.completed
                      ? "bg-[#748873] text-white"
                      : "bg-[#F1F4F0] text-[#77746F]"
                  }`}
                >
                  {step.completed ? "✓" : idx + 1}
                </span>
                <span
                  className={
                    step.completed
                      ? "font-semibold text-[#252525]"
                      : "text-[#77746F]"
                  }
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Customer Review Section (for completed bookings) */}
      {isCompleted && review && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between gap-3 flex-wrap border-b border-[#E8E6E0] pb-4">
            <div className="flex items-center gap-2">
              <FaStar className="text-[#C88A32] text-lg" />
              <h2 className="text-sm font-bold text-[#252525]">
                Your Service Review
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7]">
              <FaCheckCircle className="text-[#4F7355]" size={11} />
              <span>Verified Customer Review</span>
            </span>
          </div>

          <div className="bg-[#FAF9F6] rounded-xl p-4 border border-[#E8E6E0] space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-3">
                <StarRating rating={review.rating} size={18} />
                <span className="text-xs font-bold text-[#252525]">
                  {RATING_LABELS[review.rating] || `${review.rating} / 5 Stars`}
                </span>
              </div>
              {review.createdAt && (
                <span className="text-xs text-[#77746F]">
                  Reviewed on{" "}
                  {new Date(review.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              )}
            </div>

            {review.comment ? (
              <p className="text-xs sm:text-sm text-[#252525] italic bg-white p-3 rounded-lg border border-[#E8E6E0]">
                "{review.comment}"
              </p>
            ) : (
              <p className="text-xs text-[#77746F] italic">
                No written comment provided.
              </p>
            )}

            <div className="text-[11px] text-[#77746F] flex items-center justify-between pt-1">
              <span>
                Professional: <strong className="text-[#252525]">{providerName}</strong>
              </span>
              <span>
                Service: <strong className="text-[#252525]">{serviceName}</strong>
              </span>
            </div>
          </div>
        </div>
      )}

      {isCompleted && !review && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 shadow-xs space-y-4">
          {!showReviewForm ? (
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E6E0]">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#FAF6EE] text-[#8C6420] flex items-center justify-center shrink-0">
                    <FaStar size={14} />
                  </div>
                  <h3 className="text-sm font-bold text-[#252525]">
                    How was your service experience?
                  </h3>
                </div>
                <p className="text-xs text-[#77746F] pl-10">
                  Your feedback helps {providerName} and assists other Fixora customers in finding trusted professionals.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowReviewForm(true);
                  setReviewError("");
                }}
                className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 bg-[#748873] hover:bg-[#5E705D] text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
              >
                <FaStar className="text-[#FAF6EE]" size={13} />
                <span>Write a Review</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E8E6E0]">
                <div>
                  <h3 className="text-sm font-bold text-[#252525] flex items-center gap-2">
                    <FaStar className="text-[#C88A32]" />
                    <span>Write a Review for {providerName}</span>
                  </h3>
                  <p className="text-xs text-[#77746F] mt-0.5">
                    Service: <strong className="text-[#252525]">{serviceName}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowReviewForm(false);
                    setReviewError("");
                  }}
                  className="text-xs text-[#77746F] hover:text-[#252525] font-medium"
                >
                  Cancel
                </button>
              </div>

              {reviewError && (
                <div className="rounded-xl bg-[#FBF2F2] border border-[#EFCFCF] p-3 text-xs text-[#9E3D3D] flex items-center gap-2">
                  <FaExclamationCircle className="text-[#9E3D3D] shrink-0" />
                  <span>{reviewError}</span>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold text-[#252525] block">
                  Select Rating <span className="text-[#9E3D3D]">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <StarRating
                    rating={rating}
                    onRatingChange={(newVal) => {
                      setRating(newVal);
                      if (reviewError) setReviewError("");
                    }}
                    size={26}
                  />
                  <span className="text-xs font-semibold text-[#252525] bg-[#FAF9F6] border border-[#E8E6E0] px-2.5 py-1 rounded-lg">
                    {RATING_LABELS[rating] || `${rating} Stars`}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#252525] block">
                    Your Comments & Feedback
                  </label>
                  <span className="text-[11px] text-[#77746F]">
                    {comment.length} / 1000
                  </span>
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  maxLength={1000}
                  rows={4}
                  placeholder="Share details about the service quality, punctuality, and your overall experience..."
                  className="w-full text-xs sm:text-sm p-3 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowReviewForm(false);
                    setReviewError("");
                  }}
                  className="px-4 py-2 border border-[#E8E6E0] text-[#77746F] hover:bg-[#FAF9F6] rounded-xl text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#748873] hover:bg-[#5E705D] text-white rounded-xl text-xs font-semibold shadow-xs transition-all disabled:opacity-50"
                >
                  {reviewSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Submitting Review...</span>
                    </>
                  ) : (
                    <>
                      <FaPaperPlane size={11} />
                      <span>Submit Review</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Booking Details Grid */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 space-y-6 text-xs sm:text-sm shadow-xs">
        {/* Service Details */}
        <div className="space-y-2 pb-4 border-b border-[#E8E6E0]">
          <h3 className="font-bold text-[#252525] text-sm flex items-center gap-2">
            <FaTools className="text-[#748873]" />
            <span>Service Details</span>
          </h3>
          <p className="text-[#77746F]">
            Service:{" "}
            <strong className="text-[#252525]">{serviceName}</strong>
          </p>
          <p className="text-[#77746F]">
            Category: <strong className="text-[#252525]">{category}</strong>
          </p>
        </div>

        {/* Provider Details */}
        <div className="space-y-2 pb-4 border-b border-[#E8E6E0]">
          <h3 className="font-bold text-[#252525] text-sm flex items-center gap-2">
            <FaUser className="text-[#748873]" />
            <span>Assigned Professional</span>
          </h3>
          <p className="text-[#77746F]">
            Provider Name:{" "}
            <strong className="text-[#252525]">{providerName}</strong>
            {providerProfession && (
              <span className="text-xs text-[#748873] ml-1.5 font-medium">
                ({providerProfession})
              </span>
            )}
          </p>
          <p className="text-[#77746F] flex items-center gap-1.5">
            <FaPhoneAlt className="text-[#77746F]" size={11} />
            <span>Contact: {providerPhone}</span>
          </p>
        </div>

        {/* Date & Time */}
        <div className="space-y-2 pb-4 border-b border-[#E8E6E0]">
          <h3 className="font-bold text-[#252525] text-sm flex items-center gap-2">
            <FaCalendarAlt className="text-[#748873]" />
            <span>Schedule</span>
          </h3>
          <p className="text-[#77746F]">
            Date: <strong className="text-[#252525]">{booking.date}</strong>
          </p>
          <p className="text-[#77746F]">
            Time Slot: <strong className="text-[#252525]">{booking.time}</strong>
          </p>
        </div>

        {/* Service Address */}
        <div className="space-y-2 pb-4 border-b border-[#E8E6E0]">
          <h3 className="font-bold text-[#252525] text-sm flex items-center gap-2">
            <FaMapMarkerAlt className="text-[#748873]" />
            <span>Service Address</span>
          </h3>
          <p className="text-[#252525] font-semibold">
            {booking.address?.fullName || "Customer"}
            {booking.address?.phone ? ` (${booking.address.phone})` : ""}
          </p>
          <p className="text-[#77746F]">
            {[
              booking.address?.house,
              booking.address?.street,
              booking.address?.city,
              booking.address?.pincode,
            ]
              .filter(Boolean)
              .join(", ") || "Address on record"}
          </p>
          {booking.customerNotes && (
            <p className="text-[#77746F] italic mt-1 bg-[#FAF9F6] p-2.5 rounded-xl border border-[#E8E6E0]">
              Customer Note: "{booking.customerNotes}"
            </p>
          )}
        </div>

        {/* Payment Details */}
        <div className="space-y-2">
          <h3 className="font-bold text-[#252525] text-sm">Payment Summary</h3>
          <div className="flex justify-between text-[#77746F]">
            <span>Service Charge:</span>
            <span className="font-semibold text-[#252525]">
              ₹{booking.serviceCharge ?? (booking.totalAmount - (booking.platformFee || 49))}
            </span>
          </div>
          <div className="flex justify-between text-[#77746F]">
            <span>Platform Fee:</span>
            <span className="font-semibold text-[#252525]">
              ₹{booking.platformFee ?? 49}
            </span>
          </div>
          <div className="flex justify-between text-[#252525] font-bold pt-2 border-t border-[#E8E6E0] text-base">
            <span>Total Payable Amount:</span>
            <span className="text-[#748873]">₹{booking.totalAmount}</span>
          </div>
          <p className="text-[#77746F] pt-1">
            Payment Method:{" "}
            <strong className="text-[#252525]">
              {booking.paymentMethod || "Cash After Service"}
            </strong>
          </p>
          <p className="text-[#77746F]">
            Payment Status:{" "}
            <strong
              className={
                isPaid ? "text-[#4F7355] font-bold" : "text-[#8C6420] font-bold"
              }
            >
              {booking.paymentStatus || "Pending"}
            </strong>
          </p>
        </div>

        {/* Action Controls */}
        <div className="pt-4 border-t border-[#E8E6E0] flex items-center justify-between gap-3 flex-wrap">
          <Link
            to="/services"
            className="text-xs font-semibold text-[#748873] hover:text-[#5E705D]"
          >
            + Book Another Service
          </Link>

          {!isCancelled && !isCompleted && !isRejected && (
            <button
              type="button"
              disabled={actionLoading}
              onClick={handleCancel}
              className="px-4 py-2 border border-[#EFCFCF] text-[#9E3D3D] hover:bg-[#FBF2F2] rounded-xl text-xs font-medium transition-colors disabled:opacity-50"
            >
              {actionLoading ? "Processing..." : "Cancel Booking"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
