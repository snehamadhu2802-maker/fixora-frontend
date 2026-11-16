import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setBookingDraft } from '../../redux/slices/bookingSlice.js';
import { INITIAL_PROVIDERS } from '../../data/dummyData.js';
import StarRating from '../../components/common/StarRating.jsx';
import {
  FaCheckCircle,
  FaShieldAlt,
  FaClock,
  FaArrowLeft,
  FaStar,
  FaMapMarkerAlt
} from 'react-icons/fa';

export default function ServiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const services = useSelector(state => state.services.services);

  const service = services.find(s => s.id === id) || services[0];
  const matchingProviders = INITIAL_PROVIDERS.filter(p => p.category === service.category);

  const handleBookNow = (selectedProvider = null) => {
    const provider = selectedProvider || matchingProviders[0] || INITIAL_PROVIDERS[0];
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Back button */}
      <Link
        to="/services"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors"
      >
        <FaArrowLeft />
        <span>Back to All Services</span>
      </Link>

      {/* Service Header and Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Photos & Details */}
        <div className="lg:col-span-8 space-y-8">
          <div className="rounded-3xl overflow-hidden aspect-16/9 bg-slate-100 border border-slate-200 shadow-xs">
            <img
              src={service.image}
              alt={service.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700">
                {service.category}
              </span>
              <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
                <FaStar className="text-amber-400" />
                <span>{service.rating}</span>
                <span className="text-slate-400">({service.reviewCount} customer ratings)</span>
              </div>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <FaClock /> {service.duration}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {service.name}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {service.description}
            </p>
          </div>

          {/* What's Included */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">What is Included in This Service</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-700">
              {service.includes.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <FaCheckCircle className="text-emerald-500 mt-0.5 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Trust Guarantees */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 flex items-start gap-3">
              <FaShieldAlt className="text-blue-600 mt-1 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-slate-900">30-Day Guarantee</h4>
                <p className="text-[11px] text-slate-500">Free re-work if issue recurs within 30 days.</p>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-100 flex items-start gap-3">
              <FaCheckCircle className="text-emerald-600 mt-1 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-slate-900">Verified Pros</h4>
                <p className="text-[11px] text-slate-500">Government ID & background vetted technicians.</p>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-100 flex items-start gap-3">
              <FaClock className="text-amber-600 mt-1 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-slate-900">On-Time Arrival</h4>
                <p className="text-[11px] text-slate-500">Arrives promptly at your chosen slot.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Booking Card / Pricing Box */}
        <div className="lg:col-span-4 sticky top-24">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-lg shadow-slate-100 space-y-6">
            <div>
              <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Service Fee</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-extrabold text-slate-900">₹{service.startingPrice}</span>
                <span className="text-xs text-slate-500">per service call</span>
              </div>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                ✓ No advance required • Pay online or Cash after service
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-100 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Standard Consultation</span>
                <span className="font-semibold text-slate-900">₹{service.startingPrice}</span>
              </div>
              <div className="flex justify-between">
                <span>Platform Convenience Fee</span>
                <span className="font-semibold text-slate-900">₹49</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100 text-sm font-bold text-slate-900">
                <span>Estimated Total</span>
                <span className="text-blue-600">₹{service.startingPrice + 49}</span>
              </div>
            </div>

            <button
              onClick={() => handleBookNow()}
              className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
            >
              <span>Book This Service Now</span>
            </button>

            <p className="text-[11px] text-slate-400 text-center">
              Flexible rescheduling • 100% cancellation refund policy
            </p>
          </div>
        </div>
      </div>

      {/* Available Providers for this service */}
      <div className="pt-8 border-t border-slate-200 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Available Providers for {service.name}</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Compare and choose your preferred service professional.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matchingProviders.map(provider => (
            <div
              key={provider.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 card-hover space-y-4 flex flex-col justify-between"
            >
              <div className="flex items-start gap-3">
                <img
                  src={provider.avatar}
                  alt={provider.name}
                  className="w-14 h-14 rounded-full object-cover ring-2 ring-slate-100 shrink-0"
                />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{provider.name}</h4>
                  <p className="text-xs text-blue-600 font-medium">{provider.profession}</p>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                    <span className="font-bold text-amber-500 flex items-center gap-0.5">
                      ★ {provider.rating}
                    </span>
                    <span>({provider.reviewsCount})</span>
                    <span>•</span>
                    <span>{provider.experience}</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-500 line-clamp-2">
                {provider.about}
              </p>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Charges from</span>
                  <span className="text-sm font-bold text-slate-900">₹{provider.startingPrice}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/providers/${provider.id}`}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                  >
                    Profile
                  </Link>
                  <button
                    onClick={() => handleBookNow(provider)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                  >
                    Select
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
