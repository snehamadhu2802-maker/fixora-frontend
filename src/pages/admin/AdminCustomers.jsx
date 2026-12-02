import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { addNotification } from '../../redux/slices/authSlice.js';
import { adminAPI, getAvatarUrl } from '../../api/api.js';
import {
  FaSearch,
  FaSyncAlt,
  FaExclamationCircle,
  FaUsers,
  FaTimes,
  FaMapMarkerAlt,
} from 'react-icons/fa';

export default function AdminCustomers() {
  const dispatch = useDispatch();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminAPI.getCustomers();
      setCustomers(Array.isArray(response?.customers) ? response.customers : []);
    } catch (err) {
      setError(err.message || 'Unable to load registered customers.');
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
        const response = await adminAPI.getCustomers();
        if (active) {
          setCustomers(Array.isArray(response?.customers) ? response.customers : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load registered customers.');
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

  const toggleStatus = async (customer) => {
    const nextStatus = !customer.isActive;
    try {
      setActionLoadingId(customer._id);
      await adminAPI.setUserActive(customer._id, nextStatus);

      setCustomers((prev) =>
        prev.map((c) =>
          c._id === customer._id ? { ...c, isActive: nextStatus } : c
        )
      );

      dispatch(
        addNotification({
          message: `Customer "${customer.name}" account status updated to ${
            nextStatus ? 'Active' : 'Blocked'
          }.`,
          type: nextStatus ? 'success' : 'warning',
        })
      );
    } catch (err) {
      dispatch(
        addNotification({
          message: err.message || 'Failed to update account status.',
          type: 'danger',
        })
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      // Status filter
      if (statusFilter === 'Active' && !c.isActive) return false;
      if (statusFilter === 'Blocked' && c.isActive) return false;

      // Search term
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase().trim();

      const nameMatch = c.name?.toLowerCase().includes(term);
      const emailMatch = c.email?.toLowerCase().includes(term);
      const phoneMatch = c.phone?.toLowerCase().includes(term);
      const cityMatch = c.city?.toLowerCase().includes(term);
      const addressMatch = c.address?.toLowerCase().includes(term);

      return nameMatch || emailMatch || phoneMatch || cityMatch || addressMatch;
    });
  }, [customers, statusFilter, searchTerm]);

  const counts = useMemo(() => {
    return {
      all: customers.length,
      active: customers.filter((c) => c.isActive).length,
      blocked: customers.filter((c) => !c.isActive).length,
    };
  }, [customers]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">
            User Moderation
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] mt-1">
            Manage Customers
          </h1>
          <p className="text-xs sm:text-sm text-[#77746F] mt-1">
            Directory of registered homeowners, active booking counts, and account status controls.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchCustomers}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#E8E6E0] text-xs font-semibold text-[#77746F] bg-white hover:bg-[#FAF9F6] hover:text-[#252525] transition-colors disabled:opacity-50 shadow-xs"
            title="Refresh customer list"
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
              placeholder="Search by name, email, phone, city..."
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

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { label: 'All Customers', value: 'All', count: counts.all },
          { label: 'Active', value: 'Active', count: counts.active },
          { label: 'Blocked', value: 'Blocked', count: counts.blocked },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              statusFilter === tab.value
                ? 'bg-[#748873] text-white shadow-xs'
                : 'bg-white text-[#77746F] hover:bg-[#FAF9F6] hover:text-[#252525] border border-[#E8E6E0]'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                statusFilter === tab.value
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
            onClick={fetchCustomers}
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
          <p className="text-xs text-[#77746F] font-medium">Loading registered customers...</p>
        </div>
      )}

      {/* Main Content Table */}
      {!loading && !error && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] shadow-xs overflow-hidden">
          {filteredCustomers.length === 0 ? (
            <div className="p-12 text-center">
              <FaUsers className="mx-auto text-4xl text-[#77746F] mb-3" />
              <h3 className="text-sm font-bold text-[#252525]">
                {customers.length === 0
                  ? 'No customers registered yet'
                  : 'No customers match your filter'}
              </h3>
              <p className="text-xs text-[#77746F] mt-1 max-w-sm mx-auto">
                {customers.length === 0
                  ? 'Registered homeowners will appear here once they create an account.'
                  : 'Try adjusting your search query or status filter to find what you are looking for.'}
              </p>
              {(searchTerm || statusFilter !== 'All') && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('All');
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
                    <th className="py-3 px-4">Profile</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Email Address</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">City / Address</th>
                    <th className="py-3 px-4">Bookings</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E6E0]">
                  {filteredCustomers.map((c) => (
                    <tr key={c._id} className="hover:bg-[#FAF9F6] transition-colors">
                      {/* Avatar */}
                      <td className="py-3 px-4">
                        {c.avatar ? (
                          <img
                            src={getAvatarUrl(c.avatar)}
                            alt={c.name}
                            className="w-8 h-8 rounded-full object-cover border border-[#E8E6E0]"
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
                            c.avatar ? 'hidden' : 'flex'
                          }`}
                          title={c.name}
                        >
                          {(c.name || 'C').charAt(0).toUpperCase()}
                        </div>
                      </td>

                      {/* Name */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#252525]">{c.name}</div>
                        <div className="text-[10px] text-[#77746F]">
                          Joined {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'N/A'}
                        </div>
                      </td>

                      {/* Email */}
                      <td className="py-3 px-4 text-[#77746F]">{c.email}</td>

                      {/* Phone */}
                      <td className="py-3 px-4 text-[#77746F] font-mono text-[11px]">
                        {c.phone || '—'}
                      </td>

                      {/* City / Address */}
                      <td className="py-3 px-4 text-[#77746F]">
                        {c.city || c.address ? (
                          <div className="flex items-center gap-1.5">
                            <FaMapMarkerAlt className="text-[#77746F] shrink-0 text-[10px]" />
                            <span className="truncate max-w-[150px]" title={[c.city, c.address].filter(Boolean).join(', ')}>
                              {c.city || c.address}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[#77746F] italic">Not specified</span>
                        )}
                      </td>

                      {/* Real Bookings Count */}
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-[#FAF9F6] text-[#252525] border border-[#E8E6E0]">
                          {c.bookingsCount || 0} {c.bookingsCount === 1 ? 'booking' : 'bookings'}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                            c.isActive
                              ? 'bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7]'
                              : 'bg-[#FBF2F2] text-[#9E3D3D] border border-[#EFCFCF]'
                          }`}
                        >
                          {c.isActive ? 'Active' : 'Blocked'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => toggleStatus(c)}
                          disabled={actionLoadingId === c._id}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors disabled:opacity-50 ${
                            c.isActive
                              ? 'bg-[#FBF2F2] text-[#9E3D3D] border border-[#EFCFCF] hover:bg-[#F5E6E6]'
                              : 'bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7] hover:bg-[#E5F0E8]'
                          }`}
                        >
                          {actionLoadingId === c._id
                            ? 'Updating...'
                            : c.isActive
                            ? 'Block'
                            : 'Unblock'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
