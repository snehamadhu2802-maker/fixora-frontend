import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile, addNotification } from '../../redux/slices/authSlice.js';
import { FaUser, FaEnvelope, FaPhoneAlt, FaMapMarkerAlt, FaCamera, FaCheckCircle } from 'react-icons/fa';

export default function CustomerProfile() {
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);

  const [form, setForm] = useState({
    name: user?.name || 'Antony George',
    email: user?.email || 'antony@example.com',
    phone: user?.phone || '+91 98765 11223',
    city: user?.city || 'Kochi',
    address: user?.address || 'Flat 402, Green Valley Apts, Kakkanad, Kochi',
    avatar: user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(updateProfile(form));
    dispatch(addNotification({
      message: 'Your profile information has been saved successfully.',
      type: 'success'
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Account Settings</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Manage Profile</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Update your personal contact details, residential address, and profile photo.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <form onSubmit={handleSubmit} className="space-y-5 text-xs sm:text-sm">
          {/* Avatar preview */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={form.avatar}
                alt={form.name}
                className="w-20 h-20 rounded-2xl object-cover ring-2 ring-blue-500/20"
              />
              <span className="absolute bottom-0 right-0 p-1.5 rounded-lg bg-blue-600 text-white text-[10px] shadow-sm">
                <FaCamera />
              </span>
            </div>
            <div>
              <p className="font-bold text-slate-900 text-sm">{form.name}</p>
              <p className="text-xs text-slate-400">Customer Account</p>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Avatar Image URL</label>
            <input
              type="url"
              value={form.avatar}
              onChange={(e) => setForm({ ...form, avatar: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Primary Home Address</label>
            <textarea
              rows={3}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
            ></textarea>
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition-all flex items-center gap-2"
          >
            <FaCheckCircle size={14} />
            <span>Save Changes</span>
          </button>
        </form>
      </div>
    </div>
  );
}
