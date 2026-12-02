import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { adminAPI, getAvatarUrl } from '../../api/api.js';
import { addNotification } from '../../redux/slices/authSlice.js';
import StarRating from '../../components/common/StarRating.jsx';
import {
  FaTrash,
  FaStar,
  FaSearch,
  FaSyncAlt,
  FaExclamationCircle,
  FaTimes,
  FaComments,
  FaAward,
} from 'react-icons/fa';

export default function AdminReviews() {
  const dispatch = useDispatch();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [ratingFilter, setRatingFilter] = useState('All');
  const [deletingId, setDeletingId] = useState(null);

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminAPI.getReviews();
      setReviews(Array.isArray(response?.reviews) ? response.reviews : []);
    } catch (err) {
      setError(err.message || 'Unable to load customer reviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await adminAPI.getReviews();
        if (active) {
          setReviews(Array.isArray(response?.reviews) ? response.reviews : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load customer reviews.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (id, customerName) => {
    if (window.confirm(`Delete review submitted by ${customerName}?`)) {
      try {
        setDeletingId(id);
        await adminAPI.deleteReview(id);
        setReviews((prev) => prev.filter((r) => r._id !== id));
        dispatch(
          addNotification({
            message: `Review submitted by ${customerName} has been removed from platform listings.`,
            type: 'warning',
          })
        );
      } catch (err) {
        dispatch(
          addNotification({
            message: err.message || 'Failed to delete review.',
            type: 'danger',
          })
        );
      } finally {
        setDeletingId(null);
      }
    }
  };

  const filtered = useMemo(() => {
    return reviews.filter((r) => {
      // Rating filter
      if (ratingFilter !== 'All') {
        const requiredRating = Number(ratingFilter);
        if (Math.round(r.rating) !== requiredRating) return false;
      }

      // Search term
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase().trim();

      const customerName = (r.customer?.name || '').toLowerCase();
      const providerName = (r.provider?.name || '').toLowerCase();
      const serviceName = (r.service?.name || '').toLowerCase();
      const comment = (r.comment || '').toLowerCase();

      return (
        customerName.includes(term) ||
        providerName.includes(term) ||
        serviceName.includes(term) ||
        comment.includes(term)
      );
    });
  }, [reviews, ratingFilter, searchTerm]);

  // Review statistics
  const stats = useMemo(() => {
    const totalCount = reviews.length;
    const avgRating = totalCount > 0
      ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / totalCount).toFixed(1)
      : '0.0';

    const fiveStars = reviews.filter((r) => Math.round(r.rating) === 5).length;
    const fourStars = reviews.filter((r) => Math.round(r.rating) === 4).length;
    const threeStars = reviews.filter((r) => Math.round(r.rating) === 3).length;
    const twoStars = reviews.filter((r) => Math.round(r.rating) === 2).length;
    const oneStar = reviews.filter((r) => Math.round(r.rating) === 1).length;

    return {
      totalCount,
      avgRating,
      fiveStars,
      fourStars,
      threeStars,
      twoStars,
      oneStar,
    };
  }, [reviews]);

  const filterTabs = [
    { label: 'All Reviews', value: 'All', count: stats.totalCount },
    { label: '5 Stars', value: '5', count: stats.fiveStars },
    { label: '4 Stars', value: '4', count: stats.fourStars },
    { label: '3 Stars', value: '3', count: stats.threeStars },
    { label: '2 Stars', value: '2', count: stats.twoStars },
    { label: '1 Star', value: '1', count: stats.oneStar },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">
            Feedback Quality
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] mt-1">
            Manage Customer Reviews
          </h1>
          <p className="text-xs sm:text-sm text-[#77746F] mt-1">
            Moderate ratings and customer comments to maintain high service standards across the platform.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={fetchReviews}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E8E6E0] text-xs font-semibold text-[#77746F] bg-white hover:bg-[#FAF9F6] hover:text-[#252525] transition-colors disabled:opacity-50 shadow-xs"
            title="Refresh review records"
          >
            <FaSyncAlt className={loading ? 'animate-spin text-[#748873]' : 'text-[#77746F]'} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <div className="relative w-full sm:w-64">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77746F]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by customer, technician..."
              className="w-full pl-10 pr-8 py-2 rounded-xl border border-[#E8E6E0] text-xs focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-white text-[#252525] placeholder-[#A09D96]"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#77746F] hover:text-[#252525] p-0.5"
                title="Clear search"
              >
                <FaTimes className="text-xs" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#77746F] uppercase tracking-wider">
              Total Reviews
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F1F4F0] text-[#748873] border border-[#E8E6E0] flex items-center justify-center text-sm">
              <FaComments />
            </div>
          </div>
          <div className="text-2xl font-black text-[#252525] mt-2">
            {stats.totalCount}
          </div>
          <p className="text-[11px] text-[#77746F] mt-1">
            Submitted by verified homeowners
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#77746F] uppercase tracking-wider">
              Average Rating
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FAF6EE] text-[#8C6420] border border-[#EADBCA] flex items-center justify-center text-sm">
              <FaStar />
            </div>
          </div>
          <div className="text-2xl font-black text-[#252525] mt-2 flex items-center gap-2">
            <span>{stats.avgRating}</span>
            <span className="text-xs font-medium text-[#77746F]">/ 5.0</span>
          </div>
          <p className="text-[11px] text-[#77746F] mt-1">
            Overall service satisfaction score
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#77746F] uppercase tracking-wider">
              5-Star Ratings
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7] flex items-center justify-center text-sm">
              <FaAward />
            </div>
          </div>
          <div className="text-2xl font-black text-[#4F7355] mt-2">
            {stats.fiveStars}
          </div>
          <p className="text-[11px] text-[#77746F] mt-1">
            {stats.totalCount > 0 ? `${Math.round((stats.fiveStars / stats.totalCount) * 100)}% of total reviews` : 'Top score reviews'}
          </p>
        </div>
      </div>

      {/* Rating Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setRatingFilter(tab.value)}
            className={`px-3 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              ratingFilter === tab.value
                ? 'bg-[#748873] text-white shadow-xs'
                : 'bg-white border border-[#E8E6E0] text-[#77746F] hover:bg-[#FAF9F6] hover:text-[#252525]'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                ratingFilter === tab.value
                  ? 'bg-white/20 text-white'
                  : 'bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0]'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-xl bg-[#FBF2F2] border border-[#EFCFCF] text-[#9E3D3D] flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <FaExclamationCircle className="text-[#9E3D3D] shrink-0 text-base" />
            <span className="text-xs font-medium">{error}</span>
          </div>
          <button
            onClick={fetchReviews}
            className="px-3 py-1.5 rounded-lg bg-[#9E3D3D] hover:bg-[#833030] text-white text-xs font-bold transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-12 text-center shadow-xs">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#748873] border-t-transparent mb-3"></div>
          <p className="text-xs text-[#77746F] font-medium">Loading real customer reviews...</p>
        </div>
      )}

      {/* Reviews List */}
      {!loading && !error && (
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E8E6E0] p-12 text-center shadow-xs">
              <FaComments className="mx-auto text-4xl text-[#77746F] mb-3" />
              <h3 className="text-sm font-bold text-[#252525]">
                {reviews.length === 0
                  ? 'No customer reviews submitted yet'
                  : 'No reviews match your filter'}
              </h3>
              <p className="text-xs text-[#77746F] mt-1 max-w-sm mx-auto">
                {reviews.length === 0
                  ? 'When customers complete service bookings and submit ratings, their reviews will appear here for moderation.'
                  : 'Try adjusting your search query or rating filter.'}
              </p>
              {(searchTerm || ratingFilter !== 'All') && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setRatingFilter('All');
                  }}
                  className="mt-4 px-3.5 py-1.5 rounded-xl bg-[#F1F4F0] text-[#748873] border border-[#E8E6E0] hover:bg-[#FAF9F6] text-xs font-bold transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            filtered.map((r) => {
              const customerName = r.customer?.name || 'Customer';
              const providerName = r.provider?.name || 'Provider';
              const serviceName = r.service?.name || 'Service';
              const formattedDate = r.createdAt
                ? new Date(r.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'Recent';

              return (
                <div
                  key={r._id}
                  className="bg-white rounded-2xl border border-[#E8E6E0] p-5 shadow-xs flex flex-col sm:flex-row items-start justify-between gap-4 hover:border-[#748873]/30 transition-colors"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2.5">
                      {r.customer?.avatar ? (
                        <img
                          src={getAvatarUrl(r.customer.avatar)}
                          alt={customerName}
                          className="w-8 h-8 rounded-full object-cover border border-[#E8E6E0] shrink-0"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            if (e.currentTarget.nextElementSibling) {
                              e.currentTarget.nextElementSibling.style.display = 'flex';
                            }
                          }}
                        />
                      ) : null}
                      <div
                        className={`w-8 h-8 rounded-full bg-[#F1F4F0] text-[#748873] font-bold items-center justify-center text-xs shrink-0 select-none border border-[#E8E6E0] ${
                          r.customer?.avatar ? 'hidden' : 'flex'
                        }`}
                      >
                        {customerName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-bold text-[#252525] text-xs">
                          {customerName}
                        </h4>
                        <p className="text-[11px] text-[#77746F]">
                          Reviewed <strong className="text-[#252525]">{providerName}</strong> ({serviceName}) • {formattedDate}
                        </p>
                      </div>
                    </div>

                    <div className="pt-0.5">
                      <StarRating rating={r.rating} size={13} />
                    </div>

                    <p className="text-xs text-[#252525] leading-relaxed italic bg-[#FAF9F6] p-3 rounded-xl border border-[#E8E6E0]">
                      "{r.comment || 'No written comment provided.'}"
                    </p>
                  </div>

                  <button
                    onClick={() => handleDelete(r._id, customerName)}
                    disabled={deletingId === r._id}
                    className="p-2 text-[#77746F] hover:text-[#9E3D3D] hover:bg-[#FBF2F2] rounded-lg transition-colors shrink-0 self-end sm:self-start disabled:opacity-50"
                    title="Delete this review"
                  >
                    <FaTrash size={14} className={deletingId === r._id ? 'animate-pulse' : ''} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
