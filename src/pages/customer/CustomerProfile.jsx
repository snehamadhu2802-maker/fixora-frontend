import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile, addNotification } from '../../redux/slices/authSlice.js';
import { getAvatarUrl } from '../../api/api.js';
import { FaUser, FaEnvelope, FaPhoneAlt, FaMapMarkerAlt, FaCamera, FaCheckCircle } from 'react-icons/fa';

export default function CustomerProfile() {
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    city: user?.city || '',
    address: user?.address || '',
    avatar: user?.avatar || ''
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        city: user.city || '',
        address: user.address || '',
        avatar: user.avatar || ''
      });
    }
  }, [user]);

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
        <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">Account Settings</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] mt-1">Manage Profile</h1>
        <p className="text-xs sm:text-sm text-[#77746F] mt-1">
          Update your personal contact details, residential address, and profile photo.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 sm:p-8 shadow-xs space-y-6">
        <form onSubmit={handleSubmit} className="space-y-5 text-xs sm:text-sm">
          {/* Avatar preview */}
          <div className="flex items-center gap-4">
            <div className="relative">
              {form.avatar ? (
                <img
                  src={getAvatarUrl(form.avatar)}
                  alt={form.name || "Customer"}
                  className="w-20 h-20 rounded-2xl object-cover ring-1 ring-[#E8E6E0]"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    if (e.currentTarget.nextElementSibling) {
                      e.currentTarget.nextElementSibling.style.display = "flex";
                    }
                  }}
                />
              ) : null}
              <div
                className={`w-20 h-20 rounded-2xl bg-[#F1F4F0] text-[#748873] items-center justify-center font-bold text-2xl ring-1 ring-[#E8E6E0] ${
                  form.avatar ? "hidden" : "flex"
                }`}
              >
                {form.name?.charAt(0)?.toUpperCase() || "C"}
              </div>
            </div>
            <div>
              <p className="font-bold text-[#252525] text-base">{form.name || "Customer"}</p>
              <p className="text-xs text-[#748873] font-semibold capitalize">Customer Account</p>
              <p className="text-xs text-[#77746F] mt-0.5">{form.email}</p>
            </div>
          </div>

          <div>
            <label className="block font-medium text-[#252525] mb-1.5">Avatar Image URL</label>
            <input
              type="url"
              value={form.avatar}
              onChange={(e) => setForm({ ...form, avatar: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-[#252525] mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525]"
              />
            </div>
            <div>
              <label className="block font-medium text-[#252525] mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-[#252525] mb-1.5">Phone Number</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525]"
              />
            </div>
            <div>
              <label className="block font-medium text-[#252525] mb-1.5">City</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525]"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-[#252525] mb-1.5">Primary Home Address</label>
            <textarea
              rows={3}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] resize-none"
            ></textarea>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-medium text-xs sm:text-sm shadow-xs transition-all flex items-center gap-2"
          >
            <FaCheckCircle size={14} />
            <span>Save Changes</span>
          </button>
        </form>
      </div>
    </div>
  );
}
