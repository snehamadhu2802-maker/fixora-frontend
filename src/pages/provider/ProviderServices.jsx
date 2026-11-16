import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { addService, updateService, deleteService } from '../../redux/slices/serviceSlice.js';
import { addNotification } from '../../redux/slices/authSlice.js';
import { FaPlus, FaEdit, FaTrash, FaTimes, FaCheck, FaTools, FaClock } from 'react-icons/fa';

export default function ProviderServices() {
  const dispatch = useDispatch();
  const services = useSelector(state => state.services.services);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const [form, setForm] = useState({
    name: '',
    category: 'Plumbing',
    shortDesc: '',
    description: '',
    startingPrice: 349,
    duration: '45 - 90 mins'
  });

  const handleOpenAdd = () => {
    setEditingService(null);
    setForm({
      name: '',
      category: 'Plumbing',
      shortDesc: '',
      description: '',
      startingPrice: 349,
      duration: '45 - 90 mins'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (service) => {
    setEditingService(service);
    setForm({
      name: service.name,
      category: service.category,
      shortDesc: service.shortDesc,
      description: service.description,
      startingPrice: service.startingPrice,
      duration: service.duration
    });
    setModalOpen(true);
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete service "${name}" from your active offerings?`)) {
      dispatch(deleteService(id));
      dispatch(addNotification({
        message: `Service "${name}" deleted.`,
        type: 'warning'
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingService) {
      dispatch(updateService({
        id: editingService.id,
        ...form,
        startingPrice: Number(form.startingPrice)
      }));
      dispatch(addNotification({
        message: `Service "${form.name}" updated successfully.`,
        type: 'success'
      }));
    } else {
      dispatch(addService({
        ...form,
        startingPrice: Number(form.startingPrice)
      }));
      dispatch(addNotification({
        message: `New service "${form.name}" added to catalog.`,
        type: 'success'
      }));
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Service Offerings</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Manage Your Services</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Add, update pricing, or remove trade services offered to homeowners.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <FaPlus size={12} />
          <span>Add New Service</span>
        </button>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map(s => (
          <div
            key={s.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                  {s.category}
                </span>
                <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                  <FaClock size={11} /> {s.duration}
                </span>
              </div>

              <h3 className="font-bold text-slate-900 text-base">{s.name}</h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{s.shortDesc}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block font-medium">Starting Fee</span>
                <span className="text-lg font-bold text-slate-900">₹{s.startingPrice}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEdit(s)}
                  className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-blue-600 transition-colors"
                  title="Edit Service"
                >
                  <FaEdit size={14} />
                </button>
                <button
                  onClick={() => handleDelete(s.id, s.name)}
                  className="p-2 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                  title="Delete Service"
                >
                  <FaTrash size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {editingService ? 'Edit Service' : 'Add New Service'}
                </h3>
                <p className="text-xs text-slate-500">Provide service details, price, and turnaround time.</p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <FaTimes size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Service Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Sanitary Tap & Valve Repair"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50 text-slate-700"
                  >
                    <option value="Plumbing">Plumbing</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Cleaning">Cleaning</option>
                    <option value="Carpentry">Carpentry</option>
                    <option value="AC Repair">AC Repair</option>
                    <option value="Painting">Painting</option>
                    <option value="Appliance Repair">Appliance Repair</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    min={99}
                    value={form.startingPrice}
                    onChange={(e) => setForm({ ...form, startingPrice: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Estimated Duration</label>
                <input
                  type="text"
                  required
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  placeholder="e.g. 45 - 90 mins"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Short Description</label>
                <textarea
                  rows={2}
                  required
                  value={form.shortDesc}
                  onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
                  placeholder="Brief summary of service for cards..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 shadow-sm"
                >
                  {editingService ? 'Save Updates' : 'Add Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
