import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { INITIAL_REVIEWS } from '../../data/dummyData.js';
import { addNotification } from '../../redux/slices/authSlice.js';
import StarRating from '../../components/common/StarRating.jsx';
import { FaTrash, FaStar, FaSearch } from 'react-icons/fa';

export default function AdminReviews() {
  const dispatch = useDispatch();
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [searchTerm, setSearchTerm] = useState('');

  const handleDelete = (id, customer) => {
    if (window.confirm(`Delete review submitted by ${customer}?`)) {
      setReviews(reviews.filter(r => r.id !== id));
      dispatch(addNotification({
        message: 'Review removed from platform listings.',
        type: 'warning'
      }));
    }
  };

  const filtered = reviews.filter(r =>
    r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.providerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.comment.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Feedback Quality</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Manage Customer Reviews</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Moderate ratings and customer comments to maintain high service standards.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search reviews..."
            className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map(r => (
          <div
            key={r.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row items-start justify-between gap-4"
          >
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2.5">
                <img
                  src={r.customerAvatar}
                  alt={r.customerName}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-bold text-slate-900 text-xs">{r.customerName}</h4>
                  <p className="text-[11px] text-slate-400">
                    Reviewed <strong>{r.providerName}</strong> ({r.serviceName}) • {r.date}
                  </p>
                </div>
              </div>

              <div className="pt-1">
                <StarRating rating={r.rating} size={12} />
              </div>

              <p className="text-xs text-slate-600 leading-relaxed italic bg-slate-50 p-3 rounded-xl border border-slate-100">
                "{r.comment}"
              </p>
            </div>

            <button
              onClick={() => handleDelete(r.id, r.customerName)}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shrink-0 self-end sm:self-start"
              title="Delete this review"
            >
              <FaTrash size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
