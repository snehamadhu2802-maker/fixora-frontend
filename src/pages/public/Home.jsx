import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setSearchQuery, setSelectedCategory } from '../../redux/slices/serviceSlice.js';
import { setBookingDraft } from '../../redux/slices/bookingSlice.js';
import { INITIAL_PROVIDERS, TESTIMONIALS } from '../../data/dummyData.js';
import StarRating from '../../components/common/StarRating.jsx';
import {
  FaSearch,
  FaMapMarkerAlt,
  FaWrench,
  FaBolt,
  FaBroom,
  FaHammer,
  FaSnowflake,
  FaPaintRoller,
  FaShieldAlt,
  FaRegClock,
  FaCheckCircle,
  FaArrowRight,
  FaStar,
  FaUserCheck,
  FaCreditCard,
  FaHandshake
} from 'react-icons/fa';

export default function Home() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const services = useSelector(state => state.services.services);

  const [inputSearch, setInputSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const [locationInput, setLocationInput] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    dispatch(setSearchQuery(inputSearch));
    dispatch(setSelectedCategory(selectedCat));
    navigate('/services');
  };

  const serviceIcons = {
    'Plumbing': <FaWrench className="text-blue-600 text-xl" />,
    'Electrical': <FaBolt className="text-blue-600 text-xl" />,
    'Cleaning': <FaBroom className="text-blue-600 text-xl" />,
    'Carpentry': <FaHammer className="text-blue-600 text-xl" />,
    'AC Repair': <FaSnowflake className="text-blue-600 text-xl" />,
    'Painting': <FaPaintRoller className="text-blue-600 text-xl" />,
    'Appliance Repair': <FaWrench className="text-blue-600 text-xl" />
  };

  const handleQuickBook = (service) => {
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
    <div className="space-y-16 lg:space-y-24 pb-16">
      {/* 1. HERO SECTION */}
      <section className="pt-12 lg:pt-18 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-6">
              <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                Verified Home Service Professionals
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                Your Home, Fixed the Easy Way.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
                Find trusted professionals for all your home service needs. Book plumbers, electricians, cleaners, and more in just a few clicks.
              </p>

              {/* Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/services"
                  className="px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-colors"
                >
                  Explore Services
                </Link>
                <Link
                  to="/register?role=provider"
                  className="px-6 py-3 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-medium text-sm transition-colors"
                >
                  Become a Provider
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="pt-8 border-t border-slate-200 grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900">4.9/5</p>
                  <p className="text-xs text-slate-500">Customer Rating</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900">1,200+</p>
                  <p className="text-xs text-slate-500">Verified Providers</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900">100%</p>
                  <p className="text-xs text-slate-500">Service Guarantee</p>
                </div>
              </div>
            </div>

            {/* Right Column Visual Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4">
                <div className="rounded-xl overflow-hidden aspect-4/3 bg-slate-100">
                  <img
                    src="https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=800&q=80"
                    alt="Home Service"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80"
                      alt="Arun Kumar"
                      className="w-9 h-9 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-xs font-semibold text-slate-900">Arun Kumar</p>
                      <p className="text-[11px] text-slate-500">Plumbing Specialist • 8 yrs exp</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-blue-600 bg-white border border-slate-200 px-2 py-1 rounded">
                    From ₹299
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SERVICE SEARCH SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <div className="max-w-xl mb-4">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              What do you need help with?
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Search by service or location to find top-rated providers near you.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            {/* Search Input */}
            <div className="sm:col-span-5 relative">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={inputSearch}
                onChange={(e) => setInputSearch(e.target.value)}
                placeholder="Search for plumbers, electricians, cleaners…"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-blue-600 bg-slate-50"
              />
            </div>

            {/* Category Dropdown */}
            <div className="sm:col-span-3">
              <select
                value={selectedCat}
                onChange={(e) => setSelectedCat(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-blue-600 bg-slate-50 text-slate-700"
              >
                <option value="All">All Categories</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Electrical">Electrical</option>
                <option value="Cleaning">Cleaning</option>
                <option value="Carpentry">Carpentry</option>
                <option value="AC Repair">AC Repair</option>
                <option value="Painting">Painting</option>
              </select>
            </div>

            {/* Location Input */}
            <div className="sm:col-span-2 relative">
              <FaMapMarkerAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                placeholder="City (e.g. Kochi)"
                className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-blue-600 bg-slate-50"
              />
            </div>

            {/* Submit Button */}
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-colors flex items-center justify-center gap-2"
              >
                <FaSearch size={12} />
                <span>Search</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 3. POPULAR SERVICES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Popular Services</h2>
            <p className="text-sm text-slate-500 mt-1">Book experienced professionals for everyday home repairs.</p>
          </div>
          <Link
            to="/services"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1.5"
          >
            <span>View All Services</span>
            <FaArrowRight size={11} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.slice(0, 6).map((service) => (
            <div
              key={service.id}
              className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between hover:border-slate-300 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
                    {serviceIcons[service.category] || <FaWrench className="text-blue-600" />}
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    ★ {service.rating} ({service.reviewCount})
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 mb-1.5">{service.name}</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">{service.shortDesc}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-400 block">Starting from</span>
                  <span className="text-sm font-bold text-slate-900">₹{service.startingPrice}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleQuickBook(service)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-800 hover:bg-blue-600 hover:text-white transition-colors"
                >
                  Explore
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section className="bg-slate-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold">How It Works</h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Book professional home services in four simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-xl bg-slate-800/80 border border-slate-700 space-y-3">
              <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-sm text-white">
                1
              </span>
              <h3 className="text-base font-bold">Search</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Find the service you need.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-800/80 border border-slate-700 space-y-3">
              <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-sm text-white">
                2
              </span>
              <h3 className="text-base font-bold">Choose</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Compare and select a trusted professional.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-800/80 border border-slate-700 space-y-3">
              <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-sm text-white">
                3
              </span>
              <h3 className="text-base font-bold">Book</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Select your preferred date and time.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-800/80 border border-slate-700 space-y-3">
              <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-sm text-white">
                4
              </span>
              <h3 className="text-base font-bold">Pay & Relax</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Make payment and get your service completed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE FIXORA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Why Choose FIXORA</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">Transparent, simple, and reliable home repairs.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-base">
              <FaUserCheck />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Trusted Professionals</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Every provider is vetted for background and relevant trade experience.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-base">
              <FaRegClock />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Easy Booking</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Select date, time slot, and address in a clean multi-step process.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-base">
              <FaHandshake />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Transparent Pricing</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Clear service charges upfront without unexpected extra fees.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-base">
              <FaCreditCard />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Secure Payments</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Pay via UPI, Card, or choose cash payment after your job is completed.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-base">
              <FaRegClock />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Flexible Scheduling</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Choose convenient morning or afternoon slots that match your schedule.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-base">
              <FaStar />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Ratings & Reviews</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Real customer feedback and ratings after each completed job.
            </p>
          </div>
        </div>
      </section>

      {/* 6. FEATURED PROVIDERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Featured Providers</h2>
            <p className="text-sm text-slate-500 mt-1">Experienced and verified service professionals.</p>
          </div>
          <Link
            to="/providers"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1.5"
          >
            <span>View All Providers</span>
            <FaArrowRight size={11} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {INITIAL_PROVIDERS.slice(0, 4).map((provider) => (
            <div
              key={provider.id}
              className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2.5 text-center">
                <img
                  src={provider.avatar}
                  alt={provider.name}
                  className="w-16 h-16 rounded-full object-cover mx-auto"
                />

                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{provider.name}</h3>
                  <p className="text-xs text-blue-600 font-medium">{provider.profession}</p>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                  <span className="font-bold text-slate-800">★ {provider.rating}</span>
                  <span>•</span>
                  <span>{provider.experience}</span>
                </div>

                <p className="text-xs text-slate-500 flex items-center justify-center gap-1">
                  <FaMapMarkerAlt size={10} className="text-slate-400" />
                  <span>{provider.location}</span>
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block">Starts from</span>
                  <span className="text-xs font-bold text-slate-900">₹{provider.startingPrice}</span>
                </div>

                <Link
                  to={`/providers/${provider.id}`}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors"
                >
                  View Profile
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. TESTIMONIALS */}
      <section className="bg-slate-100/60 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Customer Testimonials</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">What homeowners say about using FIXORA.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                <StarRating rating={t.rating} size={13} />
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed italic">
                  "{t.text}"
                </p>
                <div className="flex items-center gap-2.5 pt-2 border-t border-slate-100">
                  <img
                    src={t.image}
                    alt={t.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{t.name}</h4>
                    <p className="text-[10px] text-slate-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CTA SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 rounded-2xl p-8 sm:p-10 text-white text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Need a Professional Today?
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Find the right expert and book your service in minutes.
            </p>
          </div>
          <div className="shrink-0 flex gap-3">
            <Link
              to="/services"
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-colors"
            >
              Find a Service
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
