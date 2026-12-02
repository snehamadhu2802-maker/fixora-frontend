import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { adminAPI } from '../../api/api.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import {
  FaSearch,
  FaSyncAlt,
  FaExclamationCircle,
  FaCalendarAlt,
  FaTimes,
  FaReceipt,
} from 'react-icons/fa';

const STATUS_OPTIONS = [
  'Pending',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled',
  'Rejected',
];

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminAPI.getBookings();
      setBookings(Array.isArray(response?.bookings) ? response.bookings : []);
    } catch (err) {
      setError(err.message || 'Unable to load platform bookings.');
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
        const response = await adminAPI.getBookings();
        if (active) {
          setBookings(Array.isArray(response?.bookings) ? response.bookings : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load platform bookings.');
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

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const matchesStatus =
        filterStatus === 'All' ||
        (b.bookingStatus || '').toLowerCase() === filterStatus.toLowerCase();

      if (!matchesStatus) return false;

      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase().trim();

      const bookingId = (b._id || b.id || '').toLowerCase();
      const customerName = (
        b.customer?.name ||
        b.address?.fullName ||
        ''
      ).toLowerCase();
      const providerName = (b.provider?.name || '').toLowerCase();
      const serviceName = (b.service?.name || '').toLowerCase();
      const customerEmail = (b.customer?.email || '').toLowerCase();
      const phone = (b.customer?.phone || b.address?.phone || '').toLowerCase();

      return (
        bookingId.includes(term) ||
        customerName.includes(term) ||
        providerName.includes(term) ||
        serviceName.includes(term) ||
        customerEmail.includes(term) ||
        phone.includes(term)
      );
    });
  }, [bookings, filterStatus, searchTerm]);

  const counts = useMemo(() => {
    const map = { All: bookings.length };
    STATUS_OPTIONS.forEach((st) => {
      map[st] = bookings.filter(
        (b) => (b.bookingStatus || '').toLowerCase() === st.toLowerCase()
      ).length;
    });
    return map;
  }, [bookings]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">
            Platform Orders
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] mt-1">
            Manage All Bookings
          </h1>
          <p className="text-xs sm:text-sm text-[#77746F] mt-1">
            Centralized dispatch view of all service appointments across customers and technicians.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchBookings}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E8E6E0] text-xs font-semibold text-[#77746F] bg-white hover:bg-[#FAF9F6] hover:text-[#252525] transition-colors disabled:opacity-50 shadow-xs"
            title="Refresh bookings list"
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
              placeholder="Search ID, customer, provider..."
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

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {['All', ...STATUS_OPTIONS].map((st) => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              filterStatus === st
                ? 'bg-[#748873] text-white shadow-xs'
                : 'bg-white border border-[#E8E6E0] text-[#77746F] hover:bg-[#FAF9F6] hover:text-[#252525]'
            }`}
          >
            <span>{st}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                filterStatus === st
                  ? 'bg-white/20 text-white'
                  : 'bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0]'
              }`}
            >
              {counts[st] || 0}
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
            onClick={fetchBookings}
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
          <p className="text-xs text-[#77746F] font-medium">Loading platform bookings...</p>
        </div>
      )}

      {/* Main Table */}
      {!loading && !error && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] shadow-xs overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <FaReceipt className="mx-auto text-4xl text-[#77746F] mb-3" />
              <h3 className="text-sm font-bold text-[#252525]">
                {bookings.length === 0
                  ? 'No platform bookings yet'
                  : 'No bookings match your filter'}
              </h3>
              <p className="text-xs text-[#77746F] mt-1 max-w-sm mx-auto">
                {bookings.length === 0
                  ? 'Customer bookings and appointments will appear here once booked.'
                  : 'Try adjusting your search query or status filter.'}
              </p>
              {(searchTerm || filterStatus !== 'All') && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setFilterStatus('All');
                  }}
                  className="mt-4 px-3.5 py-1.5 rounded-xl bg-[#F1F4F0] text-[#748873] border border-[#E8E6E0] hover:bg-[#FAF9F6] text-xs font-bold transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F6] border-b border-[#E8E6E0] text-[#77746F] uppercase font-semibold text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Booking ID</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Provider</th>
                    <th className="py-3 px-4">Service</th>
                    <th className="py-3 px-4">Scheduled</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E6E0]">
                  {filtered.map((b) => {
                    const bookingId = b._id || b.id;
                    const shortId = b._id ? `#${b._id.slice(-6).toUpperCase()}` : b.id;
                    const customerName = b.customer?.name || b.address?.fullName || 'Customer';
                    const providerName = b.provider?.name || 'Unassigned';
                    const serviceName = b.service?.name || 'Service';

                    return (
                      <tr key={bookingId} className="hover:bg-[#FAF9F6] transition-colors">
                        {/* Booking ID */}
                        <td className="py-3 px-4 font-mono font-bold text-[#252525]" title={bookingId}>
                          {shortId}
                        </td>

                        {/* Customer */}
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#252525]">{customerName}</div>
                          {(b.customer?.phone || b.address?.phone) && (
                            <div className="text-[10px] text-[#77746F] font-mono">
                              {b.customer?.phone || b.address?.phone}
                            </div>
                          )}
                        </td>

                        {/* Provider */}
                        <td className="py-3 px-4">
                          <div className="text-[#748873] font-medium">{providerName}</div>
                          {b.provider?.profession && (
                            <div className="text-[10px] text-[#77746F]">{b.provider.profession}</div>
                          )}
                        </td>

                        {/* Service */}
                        <td className="py-3 px-4">
                          <div className="text-[#252525] font-medium">{serviceName}</div>
                          {b.service?.category && (
                            <div className="text-[10px] text-[#77746F]">{b.service.category}</div>
                          )}
                        </td>

                        {/* Scheduled */}
                        <td className="py-3 px-4 text-[#77746F] text-[11px] whitespace-nowrap">
                          <div className="text-[#252525] font-medium">{b.date}</div>
                          <div className="text-[10px] text-[#77746F]">{b.time}</div>
                        </td>

                        {/* Amount */}
                        <td className="py-3 px-4 font-bold text-[#252525]">
                          ₹{b.totalAmount}
                        </td>

                        {/* Payment Status */}
                        <td className="py-3 px-4">
                          <div className="space-y-1">
                            <StatusBadge status={b.paymentStatus} type="payment" />
                            {b.paymentMethod && (
                              <div className="text-[10px] text-[#77746F]">
                                {b.paymentMethod}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Booking Status */}
                        <td className="py-3 px-4">
                          <StatusBadge status={b.bookingStatus} type="booking" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
