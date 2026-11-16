import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setBookingDraft } from '../../redux/slices/bookingSlice.js';
import { INITIAL_PROVIDERS } from '../../data/dummyData.js';
import {
  FaSearch,
  FaMapMarkerAlt,
  FaStar,
  FaShieldAlt,
  FaCheckCircle,
  FaRegClock
} from 'react-icons/fa';

export default function Providers() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [minRating, setMinRating] = useState('0');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['All', 'Plumbing', 'Electrical', 'Cleaning', 'Carpentry', 'AC Repair', 'Painting'];
  const cities = ['All', 'Chennai', 'Bengaluru', 'Kochi', 'Mumbai', 'Hyderabad', 'Delhi'];

  const filteredProviders = INITIAL_PROVIDERS.filter(provider => {
    const matchesCat = categoryFilter === 'All' || provider.category.toLowerCase() === categoryFilter.toLowerCase();
    const matchesCity = cityFilter === 'All' || provider.city.toLowerCase() === cityFilter.toLowerCase();
    const matchesRating = provider.rating >= Number(minRating);
    const matchesSearch =
      provider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      provider.profession.toLowerCase().includes(searchQuery.toLowerCase()) ||
      provider.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCat && matchesCity && matchesRating && matchesSearch;
  });

  const handleBookProvider = (provider) => {
    dispatch(setBookingDraft({
      serviceId: 'srv-1',
      serviceName: `${provider.category} Service`,
      category: provider.category,
      providerId: provider.id,
      providerName: provider.name,
      providerPhone: provider.phone,
      providerAvatar: provider.avatar,
      serviceCharge: provider.startingPrice,
      platformFee: 49,
      totalAmount: provider.startingPrice + 49
    }));
    navigate('/booking');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Expert Directory</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">Find Trusted Professionals</h1>
        <p className="text-sm text-slate-500 mt-1">
          Browse verified Indian home repair specialists, view verified customer reviews, and book directly.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-5 relative">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, skill, or trade..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50 text-slate-700"
            >
              {categories.map(c => (
                <option key={c} value={c}>{c === 'All' ? 'All Specialties' : c}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50 text-slate-700"
            >
              {cities.map(c => (
                <option key={c} value={c}>{c === 'All' ? 'All Cities' : c}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <select
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50 text-slate-700"
            >
              <option value="0">Any Rating</option>
              <option value="4.8">4.8+ Stars</option>
              <option value="4.9">4.9+ Stars</option>
            </select>
          </div>
        </div>
      </div>

      {/* Providers Grid */}
      {filteredProviders.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProviders.map(provider => (
            <div
              key={provider.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 card-hover flex flex-col justify-between space-y-5"
            >
              <div>
                {/* Header */}
                <div className="flex items-start gap-4">
                  <div className="relative shrink-0">
                    <img
                      src={provider.avatar}
                      alt={provider.name}
                      className="w-16 h-16 rounded-2xl object-cover ring-2 ring-slate-100"
                    />
                    <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white" title="Verified Provider"></span>
                  </div>

                  <div className="overflow-hidden flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-slate-900 text-base truncate">{provider.name}</h3>
                      <FaShieldAlt className="text-blue-500 text-xs shrink-0" title="Vetted Professional" />
                    </div>
                    <p className="text-xs font-semibold text-blue-600 truncate">{provider.profession}</p>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <FaMapMarkerAlt size={11} />
                      <span className="truncate">{provider.location}</span>
                    </p>
                  </div>
                </div>

                {/* Badges / Stats */}
                <div className="grid grid-cols-3 gap-2 my-4 py-2.5 px-3 bg-slate-50 rounded-xl text-center text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Rating</span>
                    <span className="font-bold text-slate-900 flex items-center justify-center gap-1">
                      <FaStar className="text-amber-400" size={11} /> {provider.rating}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Experience</span>
                    <span className="font-bold text-slate-900">{provider.experience}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Jobs Done</span>
                    <span className="font-bold text-slate-900">{provider.completedJobs}+</span>
                  </div>
                </div>

                {/* About Snippet */}
                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                  {provider.about}
                </p>

                {/* Skills tags */}
                <div className="flex flex-wrap gap-1.5 pt-3">
                  {provider.skills.slice(0, 3).map((skill, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-600"
                    >
                      {skill}
                    </span>
                  ))}
                  {provider.skills.length > 3 && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-400">
                      +{provider.skills.length - 3} more
                    </span>
                  )}
                </div>
              </div>

              {/* Action row */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Starting from</span>
                  <span className="text-base font-bold text-slate-900">₹{provider.startingPrice}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/providers/${provider.id}`}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors"
                  >
                    View Profile
                  </Link>
                  <button
                    onClick={() => handleBookProvider(provider)}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm shadow-blue-500/20"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <h3 className="text-lg font-bold text-slate-900">No Providers Found</h3>
          <p className="text-xs sm:text-sm text-slate-500">
            Try changing your search filters or clearing the city selection.
          </p>
          <button
            onClick={() => {
              setCategoryFilter('All');
              setCityFilter('All');
              setMinRating('0');
              setSearchQuery('');
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
