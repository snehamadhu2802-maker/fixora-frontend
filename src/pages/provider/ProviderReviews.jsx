import React, { useState, useEffect, useCallback, useMemo } from "react";
import { providerAPI, getAvatarUrl } from "../../api/api.js";
import StarRating from "../../components/common/StarRating.jsx";
import {
  FaStar,
  FaComments,
  FaSyncAlt,
  FaExclamationCircle,
  FaWrench,
  FaCheckCircle,
  FaCalendarAlt,
  FaFilter,
} from "react-icons/fa";

export default function ProviderReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRating, setSelectedRating] = useState("All");

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await providerAPI.getReviews();
      if (response && response.success) {
        setReviews(Array.isArray(response.reviews) ? response.reviews : []);
      } else {
        throw new Error(response?.message || "Failed to load reviews.");
      }
    } catch (err) {
      setError(err.message || "Unable to load reviews. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // Summary Metrics
  const totalCount = reviews.length;
  const averageRating = useMemo(() => {
    if (totalCount === 0) return 0;
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
    return Number((sum / totalCount).toFixed(1));
  }, [reviews, totalCount]);

  // Star Distribution
  const ratingDistribution = useMemo(() => {
    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 0)));
      if (dist[star] !== undefined) dist[star] += 1;
    });
    return dist;
  }, [reviews]);

  // Filtered reviews
  const filteredReviews = useMemo(() => {
    if (selectedRating === "All") return reviews;
    const target = Number(selectedRating);
    return reviews.filter((r) => Math.round(Number(r.rating)) === target);
  }, [reviews, selectedRating]);

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return "Recently";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "Recently";
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">
            Service Provider Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] mt-1">
            Customer Reviews & Ratings
          </h1>
          <p className="text-xs sm:text-sm text-[#77746F] mt-1">
            Feedback and ratings from homeowners for your completed services.
          </p>
        </div>

        <button
          onClick={fetchReviews}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E8E6E0] bg-white hover:bg-[#FAF9F6] text-[#77746F] hover:text-[#252525] text-xs font-semibold shadow-xs transition-colors shrink-0"
        >
          <FaSyncAlt className={loading ? "animate-spin" : ""} size={12} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-12 text-center shadow-xs">
          <div className="w-9 h-9 border-3 border-[#748873] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-[#252525]">
            Loading your reviews...
          </p>
          <p className="text-xs text-[#77746F] mt-1">
            Retrieving customer feedback from completed service appointments.
          </p>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="bg-white rounded-2xl border border-[#EFCFCF] p-8 text-center space-y-4 max-w-md mx-auto shadow-xs">
          <div className="w-12 h-12 rounded-xl bg-[#FBF2F2] text-[#9E3D3D] flex items-center justify-center mx-auto">
            <FaExclamationCircle size={24} />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#252525]">
              Failed to load reviews
            </h2>
            <p className="text-xs text-[#77746F] mt-1">{error}</p>
          </div>
          <button
            onClick={fetchReviews}
            className="px-5 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white text-xs font-semibold transition-colors shadow-xs"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Content when loaded and no error */}
      {!loading && !error && (
        <>
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Average Rating Card */}
            <div className="md:col-span-4 bg-white rounded-2xl border border-[#E8E6E0] p-6 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-[#77746F] block">
                  Overall Rating
                </span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-4xl font-extrabold text-[#252525]">
                    {totalCount > 0 ? averageRating.toFixed(1) : "0.0"}
                  </span>
                  <span className="text-sm font-medium text-[#77746F]">/ 5.0</span>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <StarRating rating={averageRating} size={16} />
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-[#E8E6E0] flex items-center justify-between text-xs text-[#77746F]">
                <span>Based on verified jobs</span>
                <span className="font-semibold text-[#252525]">
                  {totalCount} {totalCount === 1 ? "review" : "reviews"}
                </span>
              </div>
            </div>

            {/* Total Reviews Card */}
            <div className="md:col-span-3 bg-white rounded-2xl border border-[#E8E6E0] p-6 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-[#77746F] block">
                  Total Reviews Received
                </span>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-4xl font-extrabold text-[#252525]">
                    {totalCount}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center">
                    <FaComments size={18} />
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-[#E8E6E0] text-xs text-[#77746F]">
                {totalCount > 0
                  ? "All reviews are from verified customers."
                  : "No customer reviews received yet."}
              </div>
            </div>

            {/* Rating Breakdown Card */}
            <div className="md:col-span-5 bg-white rounded-2xl border border-[#E8E6E0] p-6 shadow-xs">
              <span className="text-xs font-semibold text-[#77746F] block mb-3">
                Rating Breakdown
              </span>

              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((stars) => {
                  const count = ratingDistribution[stars] || 0;
                  const percent =
                    totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
                  return (
                    <div key={stars} className="flex items-center gap-2 text-xs">
                      <span className="w-12 font-medium text-[#77746F] flex items-center gap-1 shrink-0">
                        <span>{stars}</span>
                        <FaStar className="text-[#C88A32]" size={11} />
                      </span>

                      <div className="flex-1 bg-[#FAF9F6] border border-[#E8E6E0] h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[#748873] h-full rounded-full transition-all duration-300"
                          style={{ width: `${percent}%` }}
                        />
                      </div>

                      <span className="w-8 text-right font-semibold text-[#252525] shrink-0">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Star Filter Bar */}
          {totalCount > 0 && (
            <div className="bg-white rounded-xl border border-[#E8E6E0] p-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#252525]">
                <FaFilter className="text-[#77746F]" size={11} />
                <span>Filter by rating:</span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {["All", "5", "4", "3", "2", "1"].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setSelectedRating(star)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      selectedRating === star
                        ? "bg-[#748873] text-white font-semibold shadow-xs"
                        : "bg-[#FAF9F6] text-[#77746F] hover:bg-[#F1F4F0] hover:text-[#252525] border border-[#E8E6E0]"
                    }`}
                  >
                    {star === "All" ? "All Ratings" : `${star} Star${star !== "1" ? "s" : ""}`}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Empty State when 0 reviews in total */}
          {totalCount === 0 && (
            <div className="bg-white rounded-2xl border border-[#E8E6E0] p-12 text-center shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-[#F1F4F0] text-[#748873] border border-[#E8E6E0] flex items-center justify-center mx-auto mb-4">
                <FaComments size={28} />
              </div>
              <h2 className="text-lg font-bold text-[#252525]">
                You haven't received any reviews yet.
              </h2>
              <p className="text-xs sm:text-sm text-[#77746F] mt-2 max-w-md mx-auto leading-relaxed">
                When customers complete a service booking and share their feedback, their star ratings, comments, and experience details will appear here.
              </p>
            </div>
          )}

          {/* Empty State when filter yields 0 reviews */}
          {totalCount > 0 && filteredReviews.length === 0 && (
            <div className="bg-white rounded-2xl border border-[#E8E6E0] p-10 text-center shadow-xs">
              <FaStar className="text-3xl text-[#D8D5CD] mx-auto mb-3" />
              <h3 className="text-base font-bold text-[#252525]">
                No {selectedRating}-star reviews
              </h3>
              <p className="text-xs text-[#77746F] mt-1">
                You have not received any {selectedRating}-star ratings yet.
              </p>
              <button
                onClick={() => setSelectedRating("All")}
                className="mt-4 px-4 py-2 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white text-xs font-semibold transition-colors shadow-xs"
              >
                Show All Reviews
              </button>
            </div>
          )}

          {/* Reviews List */}
          {filteredReviews.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#252525]">
                  Customer Feedback ({filteredReviews.length})
                </h2>
                {selectedRating !== "All" && (
                  <button
                    onClick={() => setSelectedRating("All")}
                    className="text-xs text-[#748873] hover:text-[#5E705D] font-medium"
                  >
                    Reset Filter
                  </button>
                )}
              </div>

              <div className="space-y-3.5">
                {filteredReviews.map((review) => {
                  const customerName = review.customer?.name || "Customer";
                  const customerAvatar = review.customer?.avatar;
                  const serviceName = review.service?.name || "Home Service";
                  const initial = customerName.charAt(0).toUpperCase();

                  return (
                    <div
                      key={review._id}
                      className="bg-white rounded-2xl border border-[#E8E6E0] p-5 shadow-xs hover:border-[#748873]/30 transition-colors space-y-4"
                    >
                      {/* Top Row: Customer Info + Rating & Date */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {customerAvatar ? (
                            <img
                              src={getAvatarUrl(customerAvatar)}
                              alt={customerName}
                              className="w-11 h-11 rounded-full object-cover ring-1 ring-[#E8E6E0]"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                                if (e.currentTarget.nextElementSibling) {
                                  e.currentTarget.nextElementSibling.style.display =
                                    "flex";
                                }
                              }}
                            />
                          ) : null}
                          <div
                            className={`w-11 h-11 rounded-full bg-[#F1F4F0] text-[#748873] font-bold text-sm items-center justify-center ring-1 ring-[#E8E6E0] ${
                              customerAvatar ? "hidden" : "flex"
                            }`}
                          >
                            {initial}
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-[#252525] text-sm">
                                {customerName}
                              </h3>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7]">
                                <FaCheckCircle size={9} />
                                Verified Customer
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-xs text-[#77746F] mt-0.5">
                              <span className="flex items-center gap-1 font-medium text-[#252525]">
                                <FaWrench size={10} className="text-[#748873]" />
                                {serviceName}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Rating and Date */}
                        <div className="flex items-center sm:items-end flex-row sm:flex-col justify-between sm:justify-start gap-1">
                          <div className="flex items-center gap-1.5">
                            <StarRating rating={review.rating} size={13} />
                            <span className="text-xs font-bold text-[#8C6420] bg-[#FAF6EE] border border-[#EADBCA] px-1.5 py-0.5 rounded-md">
                              {Number(review.rating).toFixed(1)}
                            </span>
                          </div>

                          <span className="text-[11px] text-[#77746F] flex items-center gap-1">
                            <FaCalendarAlt size={10} />
                            {formatDate(review.createdAt)}
                          </span>
                        </div>
                      </div>

                      {/* Comment */}
                      <div className="pt-3 border-t border-[#E8E6E0]">
                        {review.comment ? (
                          <p className="text-xs sm:text-sm text-[#252525] leading-relaxed italic bg-[#FAF9F6] rounded-xl p-3.5 border border-[#E8E6E0]">
                            "{review.comment}"
                          </p>
                        ) : (
                          <p className="text-xs text-[#77746F] italic">
                            No written comment provided.
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
