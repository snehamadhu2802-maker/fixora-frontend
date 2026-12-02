import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setBookingDraft } from '../../redux/slices/bookingSlice.js';
import { INITIAL_PROVIDERS, INITIAL_REVIEWS } from '../../data/dummyData.js';
import { getAvatarUrl } from '../../api/api.js';
import StarRating from '../../components/common/StarRating.jsx';
import {
  FaStar,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaShieldAlt,
  FaCheckCircle,
  FaArrowLeft,
  FaRegClock,
  FaBriefcase
} from 'react-icons/fa';

export default function ProviderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const provider = INITIAL_PROVIDERS.find(p => p.id === id) || INITIAL_PROVIDERS[0];
  const reviews = INITIAL_REVIEWS.filter(r => r.providerName.toLowerCase().includes(provider.name.toLowerCase()));

  const handleBookNow = () => {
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Back button */}
      <Link
        to="/providers"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#77746F] hover:text-[#748873] transition-colors"
      >
        <FaArrowLeft />
        <span>Back to Providers</span>
      </Link>

      {/* Main Profile Header Card */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="relative">
              {provider.avatar ? (
                <img
                  src={getAvatarUrl(provider.avatar)}
                  alt={provider.name}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover ring-1 ring-[#E8E6E0]"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    if (e.currentTarget.nextElementSibling) {
                      e.currentTarget.nextElementSibling.style.display = 'flex';
                    }
                  }}
                />
              ) : null}
              <div
                className={`w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-[#F1F4F0] text-[#748873] items-center justify-center font-bold text-3xl ring-1 ring-[#E8E6E0] ${
                  provider.avatar ? 'hidden' : 'flex'
                }`}
              >
                {provider.name?.charAt(0)?.toUpperCase() || 'P'}
              </div>
              <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-[#4F7355] border-2 border-white" title="Verified"></span>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525]">{provider.name}</h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7]">
                  <FaShieldAlt className="text-[#4F7355] text-[10px]" />
                  <span>Approved Fixer</span>
                </span>
              </div>

              <p className="text-sm font-semibold text-[#748873]">{provider.profession}</p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#77746F] pt-1">
                <span className="flex items-center gap-1 font-bold text-[#C88A32]">
                  <FaStar size={13} /> {provider.rating} ({provider.reviewsCount} reviews)
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <FaMapMarkerAlt className="text-[#77746F]" /> {provider.location}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <FaBriefcase className="text-[#77746F]" /> {provider.experience}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Book Box */}
          <div className="w-full md:w-auto p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E6E0] text-center md:text-right space-y-3 shrink-0">
            <div>
              <span className="text-[11px] text-[#77746F] block font-medium">Visiting Service Charge</span>
              <span className="text-2xl font-extrabold text-[#252525]">₹{provider.startingPrice}</span>
            </div>
            <button
              onClick={handleBookNow}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-bold text-sm shadow-xs transition-all"
            >
              Book Now with {provider.name.split(' ')[0]}
            </button>
          </div>
        </div>
      </div>

      {/* Profile Details Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column */}
        <div className="lg:col-span-8 space-y-8">
          {/* Section: About */}
          <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 space-y-3 shadow-xs">
            <h2 className="text-lg font-bold text-[#252525]">About the Professional</h2>
            <p className="text-sm text-[#77746F] leading-relaxed">
              {provider.about}
            </p>
          </div>

          {/* Section: Skills & Services Offered */}
          <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 space-y-4 shadow-xs">
            <h2 className="text-lg font-bold text-[#252525]">Services & Skills Offered</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-[#252525]">
              {provider.skills.map((skill, idx) => (
                <div key={idx} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FAF9F6] border border-[#E8E6E0]">
                  <FaCheckCircle className="text-[#748873] shrink-0" />
                  <span className="font-medium text-[#252525]">{skill}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Experience & Credentials */}
          <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 space-y-4 shadow-xs">
            <h2 className="text-lg font-bold text-[#252525]">Experience & Verification</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E6E0] space-y-1">
                <span className="text-xs text-[#77746F] block font-medium">Industry Tenure</span>
                <p className="text-base font-bold text-[#252525]">{provider.experience}</p>
                <p className="text-[11px] text-[#77746F]">Continuous field track record</p>
              </div>
              <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E6E0] space-y-1">
                <span className="text-xs text-[#77746F] block font-medium">Completed Jobs</span>
                <p className="text-base font-bold text-[#252525]">{provider.completedJobs}+</p>
                <p className="text-[11px] text-[#77746F]">98.5% on-time completion</p>
              </div>
              <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E6E0] space-y-1">
                <span className="text-xs text-[#77746F] block font-medium">Response Time</span>
                <p className="text-base font-bold text-[#252525]">{provider.responseTime}</p>
                <p className="text-[11px] text-[#77746F]">Average response to bookings</p>
              </div>
            </div>
          </div>

          {/* Section: Customer Reviews */}
          <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#252525]">Customer Reviews</h2>
                <p className="text-xs text-[#77746F]">Verified feedback from past homeowners.</p>
              </div>
              <div className="flex items-center gap-1.5 text-sm font-bold text-[#252525]">
                <FaStar className="text-[#C88A32]" />
                <span>{provider.rating} / 5.0</span>
              </div>
            </div>

            <div className="space-y-4">
              {reviews.length > 0 ? (
                reviews.map(rev => (
                  <div key={rev.id} className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E6E0] space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={rev.customerAvatar}
                          alt={rev.customerName}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-xs font-bold text-[#252525]">{rev.customerName}</p>
                          <span className="text-[10px] text-[#77746F]">{rev.date}</span>
                        </div>
                      </div>
                      <StarRating rating={rev.rating} size={12} />
                    </div>
                    <p className="text-xs text-[#77746F] leading-relaxed italic">
                      "{rev.comment}"
                    </p>
                  </div>
                ))
              ) : (
                <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E6E0] text-xs text-[#77746F] text-center">
                  Consistently rated 5.0 stars across all recent residential service requests.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Contact & Booking Sidebar */}
        <div className="lg:col-span-4 sticky top-24 space-y-6">
          <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 shadow-xs space-y-5">
            <h3 className="font-bold text-[#252525] text-base">Direct Booking Summary</h3>

            <div className="p-3.5 bg-[#FAF9F6] rounded-xl border border-[#E8E6E0] space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-[#252525]">
                <span>Base Service</span>
                <span>₹{provider.startingPrice}</span>
              </div>
              <div className="flex justify-between text-[#77746F]">
                <span>Platform Guarantee Fee</span>
                <span>₹49</span>
              </div>
              <div className="flex justify-between font-bold text-[#748873] pt-1 border-t border-[#E8E6E0]">
                <span>Initial Total</span>
                <span>₹{provider.startingPrice + 49}</span>
              </div>
            </div>

            <button
              onClick={handleBookNow}
              className="w-full py-3.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-bold text-sm shadow-xs transition-all"
            >
              Continue to Schedule Date & Time
            </button>

            <div className="space-y-2 text-xs text-[#77746F] pt-2 border-t border-[#E8E6E0]">
              <div className="flex items-center gap-2">
                <FaRegClock className="text-[#77746F]" />
                <span>Typical service time: 45 - 90 mins</span>
              </div>
              <div className="flex items-center gap-2">
                <FaShieldAlt className="text-[#77746F]" />
                <span>Covered by FIXORA 30-Day Guarantee</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
