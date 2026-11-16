import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setBookingDraft } from '../../redux/slices/bookingSlice.js';
import { INITIAL_PROVIDERS, INITIAL_REVIEWS } from '../../data/dummyData.js';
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
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors"
      >
        <FaArrowLeft />
        <span>Back to Providers</span>
      </Link>

      {/* Main Profile Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="relative">
              <img
                src={provider.avatar}
                alt={provider.name}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover ring-4 ring-blue-500/10"
              />
              <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white" title="Verified"></span>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{provider.name}</h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <FaShieldAlt className="text-emerald-500 text-[10px]" />
                  <span>Approved Fixer</span>
                </span>
              </div>

              <p className="text-sm font-semibold text-blue-600">{provider.profession}</p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                <span className="flex items-center gap-1 font-bold text-amber-500">
                  <FaStar size={13} /> {provider.rating} ({provider.reviewsCount} reviews)
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <FaMapMarkerAlt className="text-slate-400" /> {provider.location}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <FaBriefcase className="text-slate-400" /> {provider.experience}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Book Box */}
          <div className="w-full md:w-auto p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center md:text-right space-y-3 shrink-0">
            <div>
              <span className="text-[11px] text-slate-400 block font-medium">Visiting Service Charge</span>
              <span className="text-2xl font-extrabold text-slate-900">₹{provider.startingPrice}</span>
            </div>
            <button
              onClick={handleBookNow}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all"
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
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">About the Professional</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {provider.about}
            </p>
          </div>

          {/* Section: Skills & Services Offered */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Services & Skills Offered</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-700">
              {provider.skills.map((skill, idx) => (
                <div key={idx} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <FaCheckCircle className="text-blue-600 shrink-0" />
                  <span className="font-medium text-slate-800">{skill}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Experience & Credentials */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Experience & Verification</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-xs text-slate-400 block font-medium">Industry Tenure</span>
                <p className="text-base font-bold text-slate-900">{provider.experience}</p>
                <p className="text-[11px] text-slate-500">Continuous field track record</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-xs text-slate-400 block font-medium">Completed Jobs</span>
                <p className="text-base font-bold text-slate-900">{provider.completedJobs}+</p>
                <p className="text-[11px] text-slate-500">98.5% on-time completion</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-xs text-slate-400 block font-medium">Response Time</span>
                <p className="text-base font-bold text-slate-900">{provider.responseTime}</p>
                <p className="text-[11px] text-slate-500">Average response to bookings</p>
              </div>
            </div>
          </div>

          {/* Section: Customer Reviews */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Customer Reviews</h2>
                <p className="text-xs text-slate-500">Verified feedback from past homeowners.</p>
              </div>
              <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <FaStar className="text-amber-400" />
                <span>{provider.rating} / 5.0</span>
              </div>
            </div>

            <div className="space-y-4">
              {reviews.length > 0 ? (
                reviews.map(rev => (
                  <div key={rev.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={rev.customerAvatar}
                          alt={rev.customerName}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-800">{rev.customerName}</p>
                          <span className="text-[10px] text-slate-400">{rev.date}</span>
                        </div>
                      </div>
                      <StarRating rating={rev.rating} size={12} />
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed italic">
                      "{rev.comment}"
                    </p>
                  </div>
                ))
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500 text-center">
                  Consistently rated 5.0 stars across all recent residential service requests.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Contact & Booking Sidebar */}
        <div className="lg:col-span-4 sticky top-24 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
            <h3 className="font-bold text-slate-900 text-base">Direct Booking Summary</h3>

            <div className="p-3.5 bg-blue-50/60 rounded-xl border border-blue-100 space-y-1 text-xs">
              <div className="flex justify-between font-semibold text-slate-800">
                <span>Base Service</span>
                <span>₹{provider.startingPrice}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Platform Guarantee Fee</span>
                <span>₹49</span>
              </div>
              <div className="flex justify-between font-bold text-blue-700 pt-1 border-t border-blue-200">
                <span>Initial Total</span>
                <span>₹{provider.startingPrice + 49}</span>
              </div>
            </div>

            <button
              onClick={handleBookNow}
              className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all"
            >
              Continue to Schedule Date & Time
            </button>

            <div className="space-y-2 text-xs text-slate-500 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <FaRegClock className="text-slate-400" />
                <span>Typical service time: 45 - 90 mins</span>
              </div>
              <div className="flex items-center gap-2">
                <FaShieldAlt className="text-slate-400" />
                <span>Covered by FIXORA 30-Day Guarantee</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
