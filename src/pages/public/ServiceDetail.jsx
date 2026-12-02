import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setBookingDraft } from '../../redux/slices/bookingSlice.js';
import { INITIAL_PROVIDERS } from '../../data/dummyData.js';
import { getAvatarUrl } from '../../api/api.js';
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
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#77746F] hover:text-[#748873] transition-colors"
      >
        <FaArrowLeft />
        <span>Back to All Services</span>
      </Link>

      {/* Service Header and Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Photos & Details */}
        <div className="lg:col-span-8 space-y-8">
          <div className="rounded-2xl overflow-hidden aspect-16/9 bg-[#FAF9F6] border border-[#E8E6E0] shadow-xs">
            <img
              src={service.image}
              alt={service.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 rounded-lg text-xs font-bold bg-[#F1F4F0] text-[#748873] border border-[#E8E6E0]">
                {service.category}
              </span>
              <div className="flex items-center gap-1.5 text-xs text-[#252525] font-semibold">
                <FaStar className="text-[#C88A32]" />
                <span>{service.rating}</span>
                <span className="text-[#77746F]">({service.reviewCount} customer ratings)</span>
              </div>
              <span className="text-xs text-[#77746F] flex items-center gap-1">
                <FaClock /> {service.duration}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#252525] tracking-tight">
              {service.name}
            </h1>

            <p className="text-sm sm:text-base text-[#77746F] leading-relaxed">
              {service.description}
            </p>
          </div>

          {/* What's Included */}
          <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 space-y-4 shadow-xs">
            <h3 className="text-base font-bold text-[#252525]">What is Included in This Service</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-[#252525]">
              {service.includes.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <FaCheckCircle className="text-[#4F7355] mt-0.5 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Trust Guarantees */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#F0F6F2] border border-[#C2DBC7] flex items-start gap-3">
              <FaShieldAlt className="text-[#748873] mt-1 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-[#252525]">30-Day Guarantee</h4>
                <p className="text-[11px] text-[#77746F]">Free re-work if issue recurs within 30 days.</p>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#F0F6F2] border border-[#C2DBC7] flex items-start gap-3">
              <FaCheckCircle className="text-[#4F7355] mt-1 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-[#252525]">Verified Pros</h4>
                <p className="text-[11px] text-[#77746F]">Government ID & background vetted technicians.</p>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF6EE] border border-[#EADBCA] flex items-start gap-3">
              <FaClock className="text-[#8C6420] mt-1 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-[#252525]">On-Time Arrival</h4>
                <p className="text-[11px] text-[#77746F]">Arrives promptly at your chosen slot.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Booking Card / Pricing Box */}
        <div className="lg:col-span-4 sticky top-24">
          <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 shadow-xs space-y-6">
            <div>
              <span className="text-xs font-semibold text-[#77746F] block uppercase tracking-wider">Service Fee</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-extrabold text-[#252525]">₹{service.startingPrice}</span>
                <span className="text-xs text-[#77746F]">per service call</span>
              </div>
              <p className="text-[11px] text-[#4F7355] font-semibold mt-1">
                ✓ No advance required • Pay online or Cash after service
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#E8E6E0] text-xs text-[#77746F]">
              <div className="flex justify-between">
                <span>Standard Consultation</span>
                <span className="font-semibold text-[#252525]">₹{service.startingPrice}</span>
              </div>
              <div className="flex justify-between">
                <span>Platform Convenience Fee</span>
                <span className="font-semibold text-[#252525]">₹49</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E8E6E0] text-sm font-bold text-[#252525]">
                <span>Estimated Total</span>
                <span className="text-[#748873]">₹{service.startingPrice + 49}</span>
              </div>
            </div>

            <button
              onClick={() => handleBookNow()}
              className="w-full py-3.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-bold text-sm shadow-xs transition-all flex items-center justify-center gap-2"
            >
              <span>Book This Service Now</span>
            </button>

            <p className="text-[11px] text-[#77746F] text-center">
              Flexible rescheduling • 100% cancellation refund policy
            </p>
          </div>
        </div>
      </div>

      {/* Available Providers for this service */}
      <div className="pt-8 border-t border-[#E8E6E0] space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#252525]">Available Providers for {service.name}</h2>
          <p className="text-xs sm:text-sm text-[#77746F]">
            Compare and choose your preferred service professional.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matchingProviders.map(provider => (
            <div
              key={provider.id}
              className="bg-white rounded-2xl border border-[#E8E6E0] p-5 shadow-xs hover:border-[#748873]/50 transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="flex items-start gap-3">
                {provider.avatar ? (
                  <img
                    src={getAvatarUrl(provider.avatar)}
                    alt={provider.name}
                    className="w-14 h-14 rounded-2xl object-cover ring-1 ring-[#E8E6E0] shrink-0"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      if (e.currentTarget.nextElementSibling) {
                        e.currentTarget.nextElementSibling.style.display = 'flex';
                      }
                    }}
                  />
                ) : null}
                <div
                  className={`w-14 h-14 rounded-2xl bg-[#F1F4F0] text-[#748873] items-center justify-center font-bold text-lg ring-1 ring-[#E8E6E0] shrink-0 ${
                    provider.avatar ? 'hidden' : 'flex'
                  }`}
                >
                  {provider.name?.charAt(0)?.toUpperCase() || 'P'}
                </div>
                <div>
                  <h4 className="font-bold text-[#252525] text-sm">{provider.name}</h4>
                  <p className="text-xs text-[#748873] font-medium">{provider.profession}</p>
                  <div className="flex items-center gap-1.5 text-xs text-[#77746F] mt-1">
                    <span className="font-bold text-[#C88A32] flex items-center gap-0.5">
                      ★ {provider.rating}
                    </span>
                    <span>({provider.reviewsCount})</span>
                    <span>•</span>
                    <span>{provider.experience}</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#77746F] line-clamp-2">
                {provider.about}
              </p>

              <div className="pt-3 border-t border-[#E8E6E0] flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#77746F] block font-medium">Charges from</span>
                  <span className="text-sm font-bold text-[#252525]">₹{provider.startingPrice}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/providers/${provider.id}`}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#252525] bg-[#FAF9F6] border border-[#E8E6E0] hover:bg-[#F1F4F0] transition-colors"
                  >
                    Profile
                  </Link>
                  <button
                    onClick={() => handleBookNow(provider)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#748873] text-white hover:bg-[#5E705D] transition-colors shadow-xs"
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
