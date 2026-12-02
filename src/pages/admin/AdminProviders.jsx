import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { addNotification } from '../../redux/slices/authSlice.js';
import { adminAPI, getAvatarUrl } from '../../api/api.js';
import {
  FaSearch,
  FaCheckCircle,
  FaTimesCircle,
  FaBan,
  FaExclamationCircle,
  FaSyncAlt,
  FaUserTie,
  FaTimes,
  FaMapMarkerAlt,
  FaBriefcase,
} from 'react-icons/fa';

export default function AdminProviders() {
  const dispatch = useDispatch();

  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Reject Modal State
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [rejectSubmitting, setRejectSubmitting] = useState(false);

  const fetchProviders = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminAPI.getProviders();
      setProviders(Array.isArray(response?.providers) ? response.providers : []);
    } catch (err) {
      setError(err.message || 'Unable to load service providers.');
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
        const response = await adminAPI.getProviders();
        if (active) {
          setProviders(Array.isArray(response?.providers) ? response.providers : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load service providers.');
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

  const getApprovalStatus = (provider) => {
    if (provider.approvalStatus) return provider.approvalStatus;
    return provider.isApproved ? 'approved' : 'pending';
  };

  const handleApprove = async (provider) => {
    try {
      setActionLoadingId(provider._id);
      const response = await adminAPI.approveProvider(provider._id);
      dispatch(
        addNotification({
          message: response?.message || `Provider ${provider.name} approved successfully.`,
          type: 'success',
        })
      );
      fetchProviders();
    } catch (err) {
      dispatch(
        addNotification({
          message: err.message || 'Failed to approve provider.',
          type: 'danger',
        })
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const openRejectModal = (provider) => {
    setSelectedProvider(provider);
    setRejectionReason('');
    setRejectError('');
    setRejectModalOpen(true);
  };

  const closeRejectModal = () => {
    setRejectModalOpen(false);
    setSelectedProvider(null);
    setRejectionReason('');
    setRejectError('');
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) {
      setRejectError('A rejection reason is required.');
      return;
    }

    try {
      setRejectSubmitting(true);
      setRejectError('');
      const response = await adminAPI.rejectProvider(selectedProvider._id, rejectionReason.trim());
      dispatch(
        addNotification({
          message: response?.message || `Provider ${selectedProvider.name} rejected.`,
          type: 'warning',
        })
      );
      closeRejectModal();
      fetchProviders();
    } catch (err) {
      setRejectError(err.message || 'Failed to reject provider.');
    } finally {
      setRejectSubmitting(false);
    }
  };

  const handleToggleActive = async (provider) => {
    const nextStatus = !provider.isActive;
    try {
      setActionLoadingId(provider._id);
      await adminAPI.setUserActive(provider._id, nextStatus);
      dispatch(
        addNotification({
          message: `Provider ${provider.name} marked as ${nextStatus ? 'Active' : 'Blocked'}.`,
          type: nextStatus ? 'success' : 'warning',
        })
      );
      fetchProviders();
    } catch (err) {
      dispatch(
        addNotification({
          message: err.message || 'Failed to update provider status.',
          type: 'danger',
        })
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const filterTabs = ['All', 'Pending', 'Approved', 'Rejected'];

  const filteredProviders = useMemo(() => {
    return providers.filter((p) => {
      const status = getApprovalStatus(p);

      const matchesStatus =
        statusFilter === 'All' || status.toLowerCase() === statusFilter.toLowerCase();

      const query = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !query ||
        (p.name && p.name.toLowerCase().includes(query)) ||
        (p.email && p.email.toLowerCase().includes(query)) ||
        (p.phone && p.phone.toLowerCase().includes(query)) ||
        (p.profession && p.profession.toLowerCase().includes(query)) ||
        (p.city && p.city.toLowerCase().includes(query));

      return matchesStatus && matchesSearch;
    });
  }, [providers, statusFilter, searchTerm]);

  const approvalBadgeClass = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7] rounded-lg';
      case 'rejected':
        return 'bg-[#FBF2F2] text-[#9E3D3D] border border-[#EFCFCF] rounded-lg';
      case 'pending':
      default:
        return 'bg-[#FAF6EE] text-[#8C6420] border border-[#EADBCA] rounded-lg';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">
            Partner Oversight
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] mt-1">
            Manage Service Providers
          </h1>
          <p className="text-xs sm:text-sm text-[#77746F] mt-1">
            Review real onboarding applications, verify trades, and approve or reject service professionals.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77746F]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, city..."
            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#E8E6E0] text-xs focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-white text-[#252525] placeholder-[#A09D96] shadow-xs"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {filterTabs.map((tab) => {
          const count =
            tab === 'All'
              ? providers.length
              : providers.filter(
                  (p) => getApprovalStatus(p).toLowerCase() === tab.toLowerCase()
                ).length;

          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === tab
                  ? 'bg-[#748873] text-white shadow-xs'
                  : 'bg-white border border-[#E8E6E0] text-[#77746F] hover:bg-[#FAF9F6] hover:text-[#252525]'
              }`}
            >
              <span>{tab}</span>
              <span className="ml-1.5 opacity-80">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-12 text-center shadow-xs">
          <div className="w-9 h-9 border-4 border-[#748873]/20 border-t-[#748873] rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-[#252525] mt-4">
            Loading service providers...
          </p>
          <p className="text-xs text-[#77746F] mt-1">
            Fetching provider records from the administrative API
          </p>
        </div>
      )}

      {/* Error State with In-Place Retry */}
      {!loading && error && (
        <div className="bg-white rounded-2xl border border-[#EFCFCF] p-8 text-center shadow-xs">
          <FaExclamationCircle className="text-3xl text-[#9E3D3D] mx-auto mb-2" />
          <h3 className="text-base font-bold text-[#252525]">
            Failed to load service providers
          </h3>
          <p className="text-sm text-[#9E3D3D] mt-1 max-w-md mx-auto">{error}</p>
          <button
            type="button"
            onClick={fetchProviders}
            className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white text-sm font-semibold transition-colors shadow-xs"
          >
            <FaSyncAlt size={12} />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredProviders.length === 0 && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-12 text-center shadow-xs">
          <div className="w-16 h-16 rounded-full bg-[#F1F4F0] text-[#748873] flex items-center justify-center mx-auto mb-4 border border-[#E8E6E0]">
            <FaUserTie size={24} />
          </div>

          <h3 className="text-lg font-bold text-[#252525]">
            {providers.length === 0
              ? 'No service providers registered'
              : `No ${statusFilter.toLowerCase()} providers found`}
          </h3>

          <p className="text-sm text-[#77746F] mt-2 max-w-md mx-auto">
            {providers.length === 0
              ? 'There are currently no provider accounts in the system. When providers register, they will appear here for review.'
              : `No providers match the "${statusFilter}" filter criteria or your current search.`}
          </p>

          {statusFilter !== 'All' && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter('All');
                setSearchTerm('');
              }}
              className="mt-5 px-5 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white text-xs font-semibold transition-colors shadow-xs"
            >
              Show All Providers
            </button>
          )}
        </div>
      )}

      {/* Providers Table */}
      {!loading && !error && filteredProviders.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF9F6] border-b border-[#E8E6E0] text-[#77746F] uppercase font-semibold text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">Provider</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Profession</th>
                  <th className="py-3.5 px-4">Experience</th>
                  <th className="py-3.5 px-4">City</th>
                  <th className="py-3.5 px-4">Approval Status</th>
                  <th className="py-3.5 px-4">Account</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E6E0]">
                {filteredProviders.map((p) => {
                  const status = getApprovalStatus(p);
                  const isActionLoading = actionLoadingId === p._id;

                  return (
                    <tr key={p._id} className="hover:bg-[#FAF9F6] transition-colors">
                      {/* Provider Name & Avatar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {p.avatar ? (
                            <img
                              src={getAvatarUrl(p.avatar)}
                              alt={p.name}
                              className="w-9 h-9 rounded-full object-cover border border-[#E8E6E0] shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-[#F1F4F0] text-[#748873] font-bold flex items-center justify-center shrink-0 border border-[#E8E6E0]">
                              {p.name?.charAt(0)?.toUpperCase() || 'P'}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-[#252525] truncate">{p.name}</p>
                            <span className="text-[10px] text-[#77746F] font-mono">
                              ID: {p._id.slice(-6)}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="py-3.5 px-4">
                        <p className="text-[#252525] font-medium">{p.email}</p>
                        <p className="text-[#77746F] text-[11px] mt-0.5">{p.phone}</p>
                      </td>

                      {/* Profession */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-[#748873] bg-[#F1F4F0] border border-[#E8E6E0] px-2.5 py-1 rounded-lg text-[11px]">
                          {p.profession || 'Trade Specialist'}
                        </span>
                      </td>

                      {/* Experience */}
                      <td className="py-3.5 px-4 text-[#77746F] font-medium">
                        <div className="flex items-center gap-1.5">
                          <FaBriefcase className="text-[#77746F] shrink-0" size={11} />
                          <span>
                            {p.experience
                              ? typeof p.experience === 'number'
                                ? `${p.experience} yrs`
                                : p.experience
                              : 'Not specified'}
                          </span>
                        </div>
                      </td>

                      {/* Location */}
                      <td className="py-3.5 px-4 text-[#77746F] font-medium">
                        <div className="flex items-center gap-1.5">
                          <FaMapMarkerAlt className="text-[#77746F] shrink-0" size={11} />
                          <span className="text-[#252525]">{p.city || 'Location on file'}</span>
                        </div>
                        {p.address && (
                          <p className="text-[10px] text-[#77746F] truncate max-w-[150px]">
                            {p.address}
                          </p>
                        )}
                      </td>

                      {/* Approval Status */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold capitalize ${approvalBadgeClass(
                              status
                            )}`}
                          >
                            {status === 'approved' && <FaCheckCircle size={10} />}
                            {status === 'rejected' && <FaTimesCircle size={10} />}
                            {status === 'pending' && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#8C6420] animate-pulse mr-0.5" />
                            )}
                            {status}
                          </span>

                          {status === 'rejected' && p.rejectionReason && (
                            <p
                              title={p.rejectionReason}
                              className="text-[10px] text-[#9E3D3D] italic truncate max-w-[140px]"
                            >
                              "{p.rejectionReason}"
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Active Account Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-lg text-[10px] font-semibold ${
                            p.isActive
                              ? 'bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7]'
                              : 'bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0]'
                          }`}
                        >
                          {p.isActive ? 'Active' : 'Blocked'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                        {/* Approve Action */}
                        {status !== 'approved' && (
                          <button
                            type="button"
                            disabled={isActionLoading}
                            onClick={() => handleApprove(p)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#4F7355] hover:bg-[#3E5C43] text-white font-semibold text-[11px] shadow-xs transition-colors disabled:opacity-50"
                          >
                            Approve
                          </button>
                        )}

                        {/* Reject Action */}
                        {status !== 'rejected' && (
                          <button
                            type="button"
                            disabled={isActionLoading}
                            onClick={() => openRejectModal(p)}
                            className="px-2.5 py-1.5 rounded-lg border border-[#EFCFCF] bg-[#FBF2F2] hover:bg-[#F5E6E6] text-[#9E3D3D] font-semibold text-[11px] transition-colors disabled:opacity-50"
                          >
                            Reject
                          </button>
                        )}

                        {/* Block / Unblock Toggle */}
                        <button
                          type="button"
                          disabled={isActionLoading}
                          onClick={() => handleToggleActive(p)}
                          className={`px-2.5 py-1.5 rounded-lg font-semibold text-[11px] transition-colors disabled:opacity-50 ${
                            p.isActive
                              ? 'border border-[#E8E6E0] text-[#77746F] hover:bg-[#FAF9F6]'
                              : 'bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7] hover:bg-[#E5F0E8]'
                          }`}
                        >
                          {p.isActive ? 'Block' : 'Unblock'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModalOpen && selectedProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl border border-[#E8E6E0] shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E6E0]">
              <div className="flex items-center gap-2 text-[#9E3D3D]">
                <FaTimesCircle size={18} />
                <h3 className="font-bold text-[#252525] text-base">Reject Provider Application</h3>
              </div>
              <button
                type="button"
                onClick={closeRejectModal}
                className="text-[#77746F] hover:text-[#252525] p-1"
              >
                <FaTimes size={14} />
              </button>
            </div>

            <div className="bg-[#FAF9F6] p-3 rounded-xl border border-[#E8E6E0] text-xs text-[#77746F] space-y-1">
              <p>
                <strong className="text-[#252525]">Provider:</strong> {selectedProvider.name}
              </p>
              <p>
                <strong className="text-[#252525]">Profession:</strong>{' '}
                {selectedProvider.profession || 'Specialist'}
              </p>
              <p>
                <strong className="text-[#252525]">Email:</strong> {selectedProvider.email}
              </p>
            </div>

            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#252525] mb-1.5">
                  Reason for Rejection <span className="text-[#9E3D3D]">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => {
                    setRejectionReason(e.target.value);
                    if (rejectError) setRejectError('');
                  }}
                  placeholder="e.g. Experience verification incomplete or unable to confirm trade credentials."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] text-xs focus:outline-none focus:ring-2 focus:ring-[#9E3D3D]/20 focus:border-[#9E3D3D] bg-white text-[#252525] placeholder-[#A09D96]"
                />
                <p className="text-[11px] text-[#77746F] mt-1">
                  This reason will be displayed to the provider on their application status page.
                </p>
              </div>

              {rejectError && (
                <div className="p-2.5 rounded-lg bg-[#FBF2F2] border border-[#EFCFCF] text-xs text-[#9E3D3D] flex items-center gap-1.5">
                  <FaExclamationCircle size={12} className="shrink-0" />
                  <span>{rejectError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeRejectModal}
                  disabled={rejectSubmitting}
                  className="px-4 py-2 rounded-xl border border-[#E8E6E0] text-[#252525] font-semibold text-xs hover:bg-[#FAF9F6] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={rejectSubmitting || !rejectionReason.trim()}
                  className="px-4 py-2 rounded-xl bg-[#9E3D3D] hover:bg-[#833030] text-white font-semibold text-xs shadow-xs transition-colors disabled:opacity-50"
                >
                  {rejectSubmitting ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
