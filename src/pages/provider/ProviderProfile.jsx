import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile, addNotification } from '../../redux/slices/authSlice.js';
import { FaUserTie, FaCheckCircle, FaTools, FaCamera } from 'react-icons/fa';

export default function ProviderProfile() {
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);

  const [form, setForm] = useState({
    name: user?.name || 'Arun Kumar',
    email: user?.email || 'arun.plumber@fixora.com',
    profession: user?.profession || 'Plumbing Specialist',
    phone: user?.phone || '+91 98765 43210',
    city: user?.city || 'Chennai',
    experience: user?.experience || '8 Years',
    avatar: user?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    about: 'Government certified master plumber with 8+ years of expertise in residential plumbing, CPVC leak repair, and water pump installations.'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(updateProfile(form));
    dispatch(addNotification({
      message: 'Provider profile updated successfully.',
      type: 'success'
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Professional Profile</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Provider Credentials</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Maintain your public listing info, experience, and trade skills shown to homeowners.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <form onSubmit={handleSubmit} className="space-y-5 text-xs sm:text-sm">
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
              <p className="font-bold text-slate-900 text-base">{form.name}</p>
              <p className="text-xs text-blue-600 font-semibold">{form.profession}</p>
              <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] bg-emerald-50 text-emerald-700 font-bold">
                ✓ Government Verified Fixer
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Your Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Trade / Profession</label>
              <input
                type="text"
                required
                value={form.profession}
                onChange={(e) => setForm({ ...form, profession: e.target.value })}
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
              <label className="block font-semibold text-slate-700 mb-1">Years of Experience</label>
              <input
                type="text"
                required
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Service City / Base Location</label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">About / Bio for Customer Profile</label>
            <textarea
              rows={3}
              value={form.about}
              onChange={(e) => setForm({ ...form, about: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
            ></textarea>
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition-all flex items-center gap-2"
          >
            <FaCheckCircle size={14} />
            <span>Save Profile</span>
          </button>
        </form>
      </div>
    </div>
  );
}
