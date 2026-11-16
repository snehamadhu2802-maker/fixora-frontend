import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  setSelectedCategory,
  setSearchQuery,
  setPriceFilter,
  setSortBy
} from '../../redux/slices/serviceSlice.js';
import { setBookingDraft } from '../../redux/slices/bookingSlice.js';
import { INITIAL_PROVIDERS } from '../../data/dummyData.js';
import { FaSearch, FaStar, FaArrowRight, FaCheckCircle, FaWrench, FaBolt, FaBroom, FaHammer, FaSnowflake, FaPaintRoller } from 'react-icons/fa';

export default function Services() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { services, selectedCategory, searchQuery, priceFilter, sortBy } = useSelector(
    state => state.services
  );

  const categories = ['All', 'Plumbing', 'Electrical', 'Cleaning', 'Carpentry', 'AC Repair', 'Painting', 'Appliance Repair'];

  const serviceIcons = {
    'Plumbing': <FaWrench className="text-blue-600" />,
    'Electrical': <FaBolt className="text-amber-500" />,
    'Cleaning': <FaBroom className="text-emerald-500" />,
    'Carpentry': <FaHammer className="text-orange-500" />,
    'AC Repair': <FaSnowflake className="text-cyan-500" />,
    'Painting': <FaPaintRoller className="text-indigo-500" />,
    'Appliance Repair': <FaWrench className="text-purple-500" />
  };

  // Filter services
  const filteredServices = services.filter(service => {
    const matchesCategory =
      selectedCategory === 'All' || service.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch =
      service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.shortDesc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.category.toLowerCase().includes(searchQuery.toLowerCase());

    let matchesPrice = true;
    if (priceFilter === 'under300') matchesPrice = service.startingPrice <= 300;
    else if (priceFilter === '300to500') matchesPrice = service.startingPrice > 300 && service.startingPrice <= 500;
    else if (priceFilter === 'above500') matchesPrice = service.startingPrice > 500;

    return matchesCategory && matchesSearch && matchesPrice;
  }).sort((a, b) => {
    if (sortBy === 'priceLow') return a.startingPrice - b.startingPrice;
    if (sortBy === 'priceHigh') return b.startingPrice - a.startingPrice;
    if (sortBy === 'rating') return b.rating - a.rating;
    return b.reviewCount - a.reviewCount; // popular
  });

  const handleBookService = (service) => {
    const provider = INITIAL_PROVIDERS.find(p => p.category === service.category) || INITIAL_PROVIDERS[0];
    dispatch(setBookingDraft({
      serviceId: service.id,
      serviceName: service.name,
      category: service.category,
      providerId: provider.id,
      providerName: provider.name,
      providerPhone: provider.phone,
      providerAvatar: provider.avatar,
      serviceCharge: service.startingPrice,
      platformFee: 49,
      totalAmount: service.startingPrice + 49
    }));
    navigate('/booking');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Home Care Catalog</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">Find the Right Service</h1>
        <p className="text-sm text-slate-500 mt-1">
          Explore guaranteed professional home maintenance and repair services at transparent upfront prices.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        {/* Search input & filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 relative">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
              placeholder="Search services (e.g. leak, AC wash, wiring, sofa)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={priceFilter}
              onChange={(e) => dispatch(setPriceFilter(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50 text-slate-700"
            >
              <option value="all">All Prices</option>
              <option value="under300">Under ₹300</option>
              <option value="300to500">₹300 - ₹500</option>
              <option value="above500">Above ₹500</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => dispatch(setSortBy(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50 text-slate-700"
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="priceLow">Price: Low to High</option>
              <option value="priceHigh">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pill Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-semibold">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => dispatch(setSelectedCategory(cat))}
              className={`px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Services Grid */}
      {filteredServices.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => {
            const providerCount = INITIAL_PROVIDERS.filter(p => p.category === service.category).length || 2;

            return (
              <div
                key={service.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden card-hover flex flex-col justify-between"
              >
                <div>
                  {/* Service Image banner */}
                  <div className="relative h-44 overflow-hidden bg-slate-100">
                    <img
                      src={service.image}
                      alt={service.name}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-800 flex items-center gap-1.5 shadow-sm">
                      {serviceIcons[service.category]}
                      <span>{service.category}</span>
                    </div>
                    <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] font-bold text-white flex items-center gap-1">
                      <FaStar className="text-amber-400" size={11} />
                      <span>{service.rating}</span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <h3 className="text-lg font-bold text-slate-900">{service.name}</h3>
                      <span className="text-xs font-medium text-slate-400">{service.duration}</span>
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                      {service.shortDesc}
                    </p>

                    <div className="space-y-1 text-xs text-slate-600 pt-1">
                      {service.includes.slice(0, 2).map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <FaCheckCircle className="text-emerald-500 shrink-0 text-[11px]" />
                          <span className="truncate">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer / Actions */}
                <div className="p-5 pt-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-medium block">Starting from</span>
                    <span className="text-base font-bold text-slate-900">₹{service.startingPrice}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/services/${service.id}`}
                      className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors"
                    >
                      Details
                    </Link>
                    <button
                      onClick={() => handleBookService(service)}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm shadow-blue-500/20"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 mx-auto flex items-center justify-center text-2xl">
            <FaSearch />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No Services Found</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            We couldn't find any services matching your search or filters. Try resetting the category or search keywords.
          </p>
          <button
            onClick={() => {
              dispatch(setSelectedCategory('All'));
              dispatch(setSearchQuery(''));
              dispatch(setPriceFilter('all'));
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
}
