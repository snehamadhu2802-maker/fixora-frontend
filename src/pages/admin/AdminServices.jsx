import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { adminAPI } from '../../api/api.js';
import { addNotification } from '../../redux/slices/authSlice.js';
import {
  FaTools,
  FaPlus,
  FaEdit,
  FaSyncAlt,
  FaExclamationCircle,
  FaTimes,
  FaSearch,
  FaCheckCircle,
  FaBan,
} from 'react-icons/fa';

export default function AdminServices() {
  const dispatch = useDispatch();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const [form, setForm] = useState({
    name: '',
    category: 'Home Repair',
    price: 349,
    duration: '45 - 60 mins',
    description: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminAPI.getServices();
      setServices(Array.isArray(response?.services) ? response.services : []);
    } catch (err) {
      setError(err.message || 'Unable to load platform services.');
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
        const response = await adminAPI.getServices();
        if (active) {
          setServices(Array.isArray(response?.services) ? response.services : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load platform services.');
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

  const handleToggleActive = async (service) => {
    const nextStatus = !service.isActive;
    const actionLabel = nextStatus ? 'activate' : 'deactivate';

    if (
      window.confirm(
        `Are you sure you want to ${actionLabel} service "${service.name}"?`
      )
    ) {
      try {
        setActionLoadingId(service._id);
        await adminAPI.setServiceActive(service._id, nextStatus);

        setServices((prev) =>
          prev.map((s) =>
            s._id === service._id ? { ...s, isActive: nextStatus } : s
          )
        );

        dispatch(
          addNotification({
            message: `Service "${service.name}" has been ${
              nextStatus ? 'activated' : 'deactivated'
            }.`,
            type: nextStatus ? 'success' : 'warning',
          })
        );
      } catch (err) {
        dispatch(
          addNotification({
            message: err.message || `Failed to ${actionLabel} service.`,
            type: 'danger',
          })
        );
      } finally {
        setActionLoadingId(null);
      }
    }
  };

  const handleOpenAdd = () => {
    setForm({
      name: '',
      category: 'Home Repair',
      price: 349,
      duration: '45 - 60 mins',
      description: '',
    });
    setModalError('');
    setAddModalOpen(true);
  };

  const handleOpenEdit = (service) => {
    setEditingService(service);
    setForm({
      name: service.name || '',
      category: service.category || 'Home Repair',
      price: service.price ?? 349,
      duration: service.duration || '45 - 60 mins',
      description: service.description || '',
    });
    setModalError('');
    setEditModalOpen(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setModalError('');
      const payload = {
        name: form.name.trim(),
        category: form.category.trim(),
        price: Number(form.price),
        duration: form.duration.trim() || '1 hour',
        description: form.description.trim(),
        isActive: true,
      };

      const response = await adminAPI.createService(payload);

      dispatch(
        addNotification({
          message: `Service "${payload.name}" created successfully.`,
          type: 'success',
        })
      );

      setAddModalOpen(false);
      fetchServices();
    } catch (err) {
      setModalError(err.message || 'Failed to create service.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingService) return;

    try {
      setSubmitting(true);
      setModalError('');
      const payload = {
        name: form.name.trim(),
        category: form.category.trim(),
        price: Number(form.price),
        duration: form.duration.trim() || '1 hour',
        description: form.description.trim(),
      };

      await adminAPI.updateService(editingService._id, payload);

      dispatch(
        addNotification({
          message: `Service "${payload.name}" updated successfully.`,
          type: 'success',
        })
      );

      setEditModalOpen(false);
      setEditingService(null);
      fetchServices();
    } catch (err) {
      setModalError(err.message || 'Failed to update service.');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = useMemo(() => {
    return services.filter((s) => {
      // Status filter
      if (statusFilter === 'Active' && !s.isActive) return false;
      if (statusFilter === 'Inactive' && s.isActive) return false;

      // Search term
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase().trim();

      const nameMatch = (s.name || '').toLowerCase().includes(term);
      const catMatch = (s.category || '').toLowerCase().includes(term);
      const descMatch = (s.description || '').toLowerCase().includes(term);

      return nameMatch || catMatch || descMatch;
    });
  }, [services, statusFilter, searchTerm]);

  // Statistics
  const stats = useMemo(() => {
    const total = services.length;
    const active = services.filter((s) => s.isActive).length;
    const inactive = services.filter((s) => !s.isActive).length;
    return { total, active, inactive };
  }, [services]);

  const filterTabs = [
    { label: 'All Services', value: 'All', count: stats.total },
    { label: 'Active', value: 'Active', count: stats.active },
    { label: 'Inactive', value: 'Inactive', count: stats.inactive },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">
            Platform Catalog
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] mt-1">
            Manage Platform Services
          </h1>
          <p className="text-xs sm:text-sm text-[#77746F] mt-1">
            Global catalog of service categories and pricing published across FIXORA.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={fetchServices}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E8E6E0] text-xs font-semibold text-[#77746F] bg-white hover:bg-[#FAF9F6] hover:text-[#252525] transition-colors disabled:opacity-50 shadow-xs"
            title="Refresh services"
          >
            <FaSyncAlt className={loading ? 'animate-spin text-[#748873]' : 'text-[#77746F]'} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-[#748873] hover:bg-[#5E705D] text-white rounded-xl font-bold text-xs shadow-xs flex items-center gap-1.5 transition-colors active:scale-[0.98]"
          >
            <FaPlus size={11} />
            <span>Add New Service</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#77746F] uppercase tracking-wider">
              Total Catalog Services
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F1F4F0] text-[#748873] border border-[#E8E6E0] flex items-center justify-center text-sm">
              <FaTools />
            </div>
          </div>
          <div className="text-2xl font-black text-[#252525] mt-2">
            {stats.total}
          </div>
          <p className="text-[11px] text-[#77746F] mt-1">
            Real MongoDB service records
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#77746F] uppercase tracking-wider">
              Active Services
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7] flex items-center justify-center text-sm">
              <FaCheckCircle />
            </div>
          </div>
          <div className="text-2xl font-black text-[#4F7355] mt-2">
            {stats.active}
          </div>
          <p className="text-[11px] text-[#77746F] mt-1">
            Published for live customer booking
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#77746F] uppercase tracking-wider">
              Inactive Services
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0] flex items-center justify-center text-sm">
              <FaBan />
            </div>
          </div>
          <div className="text-2xl font-black text-[#77746F] mt-2">
            {stats.inactive}
          </div>
          <p className="text-[11px] text-[#77746F] mt-1">
            Hidden from public customer search
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
        <div className="relative w-full sm:w-80">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77746F]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search service name, category..."
            className="w-full pl-10 pr-8 py-2 rounded-xl border border-[#E8E6E0] text-xs focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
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

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 text-xs">
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                statusFilter === tab.value
                  ? 'bg-[#748873] text-white shadow-xs'
                  : 'bg-white border border-[#E8E6E0] text-[#77746F] hover:bg-[#FAF9F6] hover:text-[#252525]'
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
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-xl bg-[#FBF2F2] border border-[#EFCFCF] text-[#9E3D3D] flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <FaExclamationCircle className="text-[#9E3D3D] shrink-0 text-base" />
            <span className="text-xs font-medium">{error}</span>
          </div>
          <button
            onClick={fetchServices}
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
          <p className="text-xs text-[#77746F] font-medium">Loading platform services...</p>
        </div>
      )}

      {/* Main Content Table */}
      {!loading && !error && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] shadow-xs overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <FaTools className="mx-auto text-4xl text-[#77746F] mb-3" />
              <h3 className="text-sm font-bold text-[#252525]">
                {services.length === 0
                  ? 'No services found in database'
                  : 'No services match your filter'}
              </h3>
              <p className="text-xs text-[#77746F] mt-1 max-w-sm mx-auto">
                {services.length === 0
                  ? 'Click "Add New Service" above to publish your first service offering.'
                  : 'Try adjusting your search query or status filter.'}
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
                    <th className="py-3 px-4">Service</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Duration</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E6E0]">
                  {filtered.map((s) => (
                    <tr key={s._id} className="hover:bg-[#FAF9F6] transition-colors">
                      {/* Name & Description */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#252525]">{s.name}</div>
                        {s.description && (
                          <div className="text-[11px] text-[#77746F] line-clamp-1 max-w-xs">
                            {s.description}
                          </div>
                        )}
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#F1F4F0] text-[#748873] font-semibold text-[10px] border border-[#E8E6E0]">
                          {s.category}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="py-3 px-4 font-black text-[#252525]">
                        ₹{s.price ?? s.startingPrice ?? 0}
                      </td>

                      {/* Duration */}
                      <td className="py-3 px-4 text-[#77746F]">
                        {s.duration || '1 hour'}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                            s.isActive
                              ? 'bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7]'
                              : 'bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0]'
                          }`}
                        >
                          {s.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => handleOpenEdit(s)}
                          className="px-2.5 py-1 rounded-lg bg-[#FAF9F6] hover:bg-[#F1F4F0] text-[#252525] border border-[#E8E6E0] font-semibold text-[11px] transition-colors inline-flex items-center gap-1 shadow-xs"
                          title="Edit Service"
                        >
                          <FaEdit size={11} />
                          <span>Edit</span>
                        </button>

                        <button
                          onClick={() => handleToggleActive(s)}
                          disabled={actionLoadingId === s._id}
                          className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-colors disabled:opacity-50 inline-flex items-center gap-1 shadow-xs ${
                            s.isActive
                              ? 'bg-[#FBF2F2] hover:bg-[#F5E6E6] text-[#9E3D3D] border border-[#EFCFCF]'
                              : 'bg-[#F0F6F2] hover:bg-[#E5F0E8] text-[#4F7355] border border-[#C2DBC7]'
                          }`}
                          title={s.isActive ? 'Deactivate service' : 'Activate service'}
                        >
                          {actionLoadingId === s._id ? (
                            'Updating...'
                          ) : s.isActive ? (
                            <>
                              <FaBan size={10} />
                              <span>Deactivate</span>
                            </>
                          ) : (
                            <>
                              <FaCheckCircle size={10} />
                              <span>Activate</span>
                            </>
                          )}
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

      {/* Add Service Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-3xl border border-[#E8E6E0] p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E8E6E0]">
              <h3 className="text-base font-bold text-[#252525]">Add Platform Service</h3>
              <button
                onClick={() => setAddModalOpen(false)}
                className="text-[#77746F] hover:text-[#252525] p-1"
              >
                <FaTimes size={16} />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-[#FBF2F2] text-[#9E3D3D] border border-[#EFCFCF] text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[#252525] mb-1">
                  Service Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Geyser & Water Heater Setup"
                  className="w-full px-3 py-2 rounded-xl border border-[#E8E6E0] bg-[#FAF9F6] focus:bg-white text-[#252525] placeholder-[#A09D96] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#252525] mb-1">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="e.g. Home Repair"
                    className="w-full px-3 py-2 rounded-xl border border-[#E8E6E0] bg-[#FAF9F6] focus:bg-white text-[#252525] placeholder-[#A09D96] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#252525] mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E8E6E0] bg-[#FAF9F6] focus:bg-white text-[#252525] placeholder-[#A09D96] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#252525] mb-1">
                  Estimated Duration
                </label>
                <input
                  type="text"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  placeholder="e.g. 45 - 60 mins"
                  className="w-full px-3 py-2 rounded-xl border border-[#E8E6E0] bg-[#FAF9F6] focus:bg-white text-[#252525] placeholder-[#A09D96] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#252525] mb-1">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe what is included in this service..."
                  className="w-full px-3 py-2 rounded-xl border border-[#E8E6E0] bg-[#FAF9F6] focus:bg-white text-[#252525] placeholder-[#A09D96] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E8E6E0]">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E8E6E0] bg-white text-[#252525] font-semibold hover:bg-[#FAF9F6] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-bold transition-colors disabled:opacity-50 shadow-xs"
                >
                  {submitting ? 'Creating...' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Service Modal */}
      {editModalOpen && editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-3xl border border-[#E8E6E0] p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E8E6E0]">
              <h3 className="text-base font-bold text-[#252525]">Edit Platform Service</h3>
              <button
                onClick={() => {
                  setEditModalOpen(false);
                  setEditingService(null);
                }}
                className="text-[#77746F] hover:text-[#252525] p-1"
              >
                <FaTimes size={16} />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-[#FBF2F2] text-[#9E3D3D] border border-[#EFCFCF] text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[#252525] mb-1">
                  Service Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8E6E0] bg-[#FAF9F6] focus:bg-white text-[#252525] placeholder-[#A09D96] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#252525] mb-1">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E8E6E0] bg-[#FAF9F6] focus:bg-white text-[#252525] placeholder-[#A09D96] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#252525] mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E8E6E0] bg-[#FAF9F6] focus:bg-white text-[#252525] placeholder-[#A09D96] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#252525] mb-1">
                  Estimated Duration
                </label>
                <input
                  type="text"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8E6E0] bg-[#FAF9F6] focus:bg-white text-[#252525] placeholder-[#A09D96] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#252525] mb-1">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8E6E0] bg-[#FAF9F6] focus:bg-white text-[#252525] placeholder-[#A09D96] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E8E6E0]">
                <button
                  type="button"
                  onClick={() => {
                    setEditModalOpen(false);
                    setEditingService(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-[#E8E6E0] bg-white text-[#252525] font-semibold hover:bg-[#FAF9F6] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-bold transition-colors disabled:opacity-50 shadow-xs"
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
