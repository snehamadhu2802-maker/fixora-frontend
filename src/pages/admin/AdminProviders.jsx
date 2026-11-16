import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { INITIAL_PROVIDERS } from '../../data/dummyData.js';
import { addNotification } from '../../redux/slices/authSlice.js';
import { FaUserTie, FaCheckCircle, FaBan, FaStar, FaSearch } from 'react-icons/fa';

export default function AdminProviders() {
  const dispatch = useDispatch();
  const [providers, setProviders] = useState(INITIAL_PROVIDERS);
  const [searchTerm, setSearchTerm] = useState('');

  const handleApprove = (id, name) => {
    setProviders(providers.map(p => p.id === id ? { ...p, status: 'Approved' } : p));
    dispatch(addNotification({
      message: `Provider ${name} verified and approved for marketplace listings.`,
      type: 'success'
    }));
  };

  const handleToggleBlock = (id, currentStatus, name) => {
    const newStatus = currentStatus === 'Blocked' ? 'Approved' : 'Blocked';
    setProviders(providers.map(p => p.id === id ? { ...p, status: newStatus } : p));
    dispatch(addNotification({
      message: `Provider ${name} marked as ${newStatus}.`,
      type: newStatus === 'Approved' ? 'success' : 'warning'
    }));
  };

  const filtered = providers.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.profession.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Partner Oversight</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Manage Service Providers</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review onboarding submissions, approve trade licenses, and block non-compliant technicians.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search providers..."
            className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-white"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[11px]">
              <tr>
                <th className="py-3 px-4">Profile</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Profession</th>
                <th className="py-3 px-4">Experience</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <img src={p.avatar} alt={p.name} className="w-8 h-8 rounded-full object-cover" />
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900">{p.name}</td>
                  <td className="py-3 px-4 text-blue-600 font-semibold">{p.profession}</td>
                  <td className="py-3 px-4 text-slate-600">{p.experience}</td>
                  <td className="py-3 px-4 text-slate-600">{p.location}</td>
                  <td className="py-3 px-4 font-bold text-slate-800">★ {p.rating}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      p.status === 'Approved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : p.status === 'Blocked'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}>
                      {p.status || 'Approved'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                    <Link
                      to={`/providers/${p.id}`}
                      className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px]"
                    >
                      View
                    </Link>

                    {p.status !== 'Approved' && (
                      <button
                        onClick={() => handleApprove(p.id, p.name)}
                        className="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-[11px]"
                      >
                        Approve
                      </button>
                    )}

                    <button
                      onClick={() => handleToggleBlock(p.id, p.status, p.name)}
                      className={`px-2 py-1 rounded font-semibold text-[11px] ${
                        p.status === 'Blocked'
                          ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                          : 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                      }`}
                    >
                      {p.status === 'Blocked' ? 'Unblock' : 'Block'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
