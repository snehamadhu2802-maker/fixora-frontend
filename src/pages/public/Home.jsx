import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { serviceAPI, providerAPI, reviewAPI, getAvatarUrl } from '../../api/api.js';
import StarRating from '../../components/common/StarRating.jsx';
import {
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
  FaStar,
  FaUserCheck,
  FaCreditCard,
  FaHandshake,
  FaArrowRight
} from 'react-icons/fa';

export default function Home() {
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState('');

  const [approvedProviders, setApprovedProviders] = useState([]);
  const [providersLoading, setProvidersLoading] = useState(true);

  const [realReviews, setRealReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadHomeData = async () => {
      // 1. Fetch real active services from database
      try {
        setServicesLoading(true);
        setServicesError('');
        const res = await serviceAPI.getAll();
        if (active) {
          const list = Array.isArray(res?.services)
            ? res.services.filter((s) => s.isActive !== false)
            : [];
          setServices(list);
        }
      } catch (err) {
        if (active) setServicesError(err.message || 'Unable to load services.');
      } finally {
        if (active) setServicesLoading(false);
      }

      // 2. Fetch real approved providers
      try {
        setProvidersLoading(true);
        const res = await providerAPI.getAll();
        if (active) {
          const list = Array.isArray(res?.providers)
            ? res.providers.filter(
                (p) =>
                  p.isApproved === true &&
                  p.isActive !== false &&
                  p.approvalStatus !== 'rejected'
              )
            : [];
          setApprovedProviders(list);
        }
      } catch {
        if (active) setApprovedProviders([]);
      } finally {
        if (active) setProvidersLoading(false);
      }

      // 3. Fetch genuine customer reviews
      try {
        setReviewsLoading(true);
        const res = await reviewAPI.getAll();
        if (active) {
          const list = Array.isArray(res?.reviews)
            ? res.reviews.filter((r) => r.comment && r.rating)
            : [];
          setRealReviews(list);
        }
      } catch {
        if (active) setRealReviews([]);
      } finally {
        if (active) setReviewsLoading(false);
      }
    };

    loadHomeData();

    return () => {
      active = false;
    };
  }, []);

  const serviceIcons = {
    Plumbing: <FaWrench className="text-[#748873] text-xl" />,
    Electrical: <FaBolt className="text-[#748873] text-xl" />,
    Cleaning: <FaBroom className="text-[#748873] text-xl" />,
    Carpentry: <FaHammer className="text-[#748873] text-xl" />,
    'AC Repair': <FaSnowflake className="text-[#748873] text-xl" />,
    Painting: <FaPaintRoller className="text-[#748873] text-xl" />,
    'Appliance Repair': <FaWrench className="text-[#748873] text-xl" />
  };

  return (
    <div className="space-y-16 lg:space-y-24 pb-16">
      {/* 1. HERO SECTION */}
      <section className="pt-12 lg:pt-18 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-6">
              <span className="inline-block px-3 py-1 rounded-lg bg-[#F1F4F0] text-[#748873] border border-[#E8E6E0] text-xs font-semibold">
                Verified Home Service Professionals
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#252525] tracking-tight leading-[1.12]">
                Your Home, Fixed the Easy Way.
              </h1>

              <p className="text-base sm:text-lg text-[#77746F] max-w-xl leading-relaxed">
                Find trusted professionals for all your home service needs. Book plumbers, electricians, cleaners, and more in just a few clicks.
              </p>

              {/* Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/services"
                  className="px-6 py-3 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-medium text-sm transition-all shadow-xs"
                >
                  Explore Services
                </Link>
                <Link
                  to="/register?role=provider"
                  className="px-6 py-3 rounded-xl bg-white hover:bg-[#FAF9F6] text-[#252525] border border-[#E8E6E0] font-medium text-sm transition-colors shadow-xs"
                >
                  Become a Provider
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="pt-8 border-t border-[#E8E6E0] grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-[#252525]">100%</p>
                  <p className="text-xs text-[#77746F]">Verified Providers</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-[#252525]">Upfront</p>
                  <p className="text-xs text-[#77746F]">Transparent Pricing</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-[#252525]">Fixora</p>
                  <p className="text-xs text-[#77746F]">Service Guarantee</p>
                </div>
              </div>
            </div>

            {/* Right Column Visual Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 shadow-xs space-y-4">
                <div className="rounded-xl overflow-hidden aspect-4/3 bg-[#FAF9F6]">
                  <img
                    src="https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=800&q=80"
                    alt="Home Service"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-3 bg-[#FAF9F6] rounded-xl border border-[#E8E6E0] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center shrink-0">
                      <FaShieldAlt size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#252525]">Verified Service Guarantee</p>
                      <p className="text-[11px] text-[#77746F]">Certified & background-checked specialists</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#4F7355] bg-[#F0F6F2] border border-[#C2DBC7] px-2.5 py-1 rounded-lg">
                    Fixora Assured
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR SERVICES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[#252525]">Popular Services</h2>
          <p className="text-sm text-[#77746F] mt-1">Book experienced professionals for everyday home repairs.</p>
        </div>

        {servicesLoading ? (
          <div className="py-12 text-center text-[#77746F] text-sm">
            <div className="w-8 h-8 border-3 border-[#E8E6E0] border-t-[#748873] rounded-full animate-spin mx-auto mb-3" />
            Loading active services...
          </div>
        ) : servicesError ? (
          <div className="p-4 rounded-xl bg-[#FBF2F2] border border-[#EFCFCF] text-[#9E3D3D] text-sm text-center">
            {servicesError}
          </div>
        ) : services.length === 0 ? (
          <div className="p-8 rounded-xl bg-white border border-[#E8E6E0] text-[#77746F] text-sm text-center">
            No active services currently available.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.slice(0, 6).map((service) => (
              <div
                key={service._id || service.id}
                className="bg-white rounded-2xl border border-[#E8E6E0] p-5 flex flex-col justify-between hover:border-[#748873]/50 transition-all shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-[#F1F4F0] border border-[#E8E6E0] flex items-center justify-center">
                      {serviceIcons[service.category] || <FaWrench className="text-[#748873]" />}
                    </div>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-lg bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0]">
                      {service.category}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#252525] mb-1.5">{service.name}</h3>
                  <p className="text-xs text-[#77746F] leading-relaxed mb-4 line-clamp-2">
                    {service.description || "Professional service provided by verified specialists."}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E8E6E0] flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-[#77746F] block">Service Charge</span>
                    <span className="text-sm font-bold text-[#252525]">₹{service.price}</span>
                  </div>
                  {service.duration && (
                    <span className="text-[11px] text-[#77746F]">
                      {service.duration}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. HOW IT WORKS */}
      <section className="bg-[#1E1D1B] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold">How It Works</h2>
            <p className="text-xs sm:text-sm text-[#A8A49D] mt-2">
              Book professional home services in four simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-[#282623] border border-[#3A3733] space-y-3">
              <span className="w-8 h-8 rounded-xl bg-[#748873] flex items-center justify-center font-bold text-sm text-white">
                1
              </span>
              <h3 className="text-base font-bold">Search</h3>
              <p className="text-xs text-[#A8A49D] leading-relaxed">
                Find the service you need.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#282623] border border-[#3A3733] space-y-3">
              <span className="w-8 h-8 rounded-xl bg-[#748873] flex items-center justify-center font-bold text-sm text-white">
                2
              </span>
              <h3 className="text-base font-bold">Choose</h3>
              <p className="text-xs text-[#A8A49D] leading-relaxed">
                Compare and select a trusted professional.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#282623] border border-[#3A3733] space-y-3">
              <span className="w-8 h-8 rounded-xl bg-[#748873] flex items-center justify-center font-bold text-sm text-white">
                3
              </span>
              <h3 className="text-base font-bold">Book</h3>
              <p className="text-xs text-[#A8A49D] leading-relaxed">
                Select your preferred date and time.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#282623] border border-[#3A3733] space-y-3">
              <span className="w-8 h-8 rounded-xl bg-[#748873] flex items-center justify-center font-bold text-sm text-white">
                4
              </span>
              <h3 className="text-base font-bold">Pay & Relax</h3>
              <p className="text-xs text-[#A8A49D] leading-relaxed">
                Make payment and get your service completed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE FIXORA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#252525]">Why Choose FIXORA</h2>
          <p className="text-xs sm:text-sm text-[#77746F] mt-2">Transparent, simple, and reliable home repairs.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-[#E8E6E0] space-y-2.5 shadow-xs hover:border-[#748873]/40 transition-all">
            <div className="w-9 h-9 rounded-xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center text-base">
              <FaUserCheck />
            </div>
            <h3 className="font-bold text-[#252525] text-sm">Trusted Professionals</h3>
            <p className="text-xs text-[#77746F] leading-relaxed">
              Every provider is vetted for background and relevant trade experience.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8E6E0] space-y-2.5 shadow-xs hover:border-[#748873]/40 transition-all">
            <div className="w-9 h-9 rounded-xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center text-base">
              <FaRegClock />
            </div>
            <h3 className="font-bold text-[#252525] text-sm">Easy Booking</h3>
            <p className="text-xs text-[#77746F] leading-relaxed">
              Select date, time slot, and address in a clean multi-step process.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8E6E0] space-y-2.5 shadow-xs hover:border-[#748873]/40 transition-all">
            <div className="w-9 h-9 rounded-xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center text-base">
              <FaHandshake />
            </div>
            <h3 className="font-bold text-[#252525] text-sm">Transparent Pricing</h3>
            <p className="text-xs text-[#77746F] leading-relaxed">
              Clear service charges upfront without unexpected extra fees.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8E6E0] space-y-2.5 shadow-xs hover:border-[#748873]/40 transition-all">
            <div className="w-9 h-9 rounded-xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center text-base">
              <FaCreditCard />
            </div>
            <h3 className="font-bold text-[#252525] text-sm">Secure Payments</h3>
            <p className="text-xs text-[#77746F] leading-relaxed">
              Pay via UPI, Card, or choose cash payment after your job is completed.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8E6E0] space-y-2.5 shadow-xs hover:border-[#748873]/40 transition-all">
            <div className="w-9 h-9 rounded-xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center text-base">
              <FaRegClock />
            </div>
            <h3 className="font-bold text-[#252525] text-sm">Flexible Scheduling</h3>
            <p className="text-xs text-[#77746F] leading-relaxed">
              Choose convenient morning or afternoon slots that match your schedule.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8E6E0] space-y-2.5 shadow-xs hover:border-[#748873]/40 transition-all">
            <div className="w-9 h-9 rounded-xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center text-base">
              <FaStar />
            </div>
            <h3 className="font-bold text-[#252525] text-sm">Ratings & Reviews</h3>
            <p className="text-xs text-[#77746F] leading-relaxed">
              Real customer feedback and ratings after each completed job.
            </p>
          </div>
        </div>
      </section>

      {/* 6. FEATURED PROVIDERS (Visible ONLY when real approved providers exist) */}
      {!providersLoading && approvedProviders.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-[#252525]">Featured Providers</h2>
              <p className="text-sm text-[#77746F] mt-1">Experienced and verified service professionals.</p>
            </div>
            <Link
              to="/services"
              className="text-sm font-semibold text-[#748873] hover:text-[#5E705D] inline-flex items-center gap-1.5"
            >
              <span>Browse All Professionals</span>
              <FaArrowRight size={11} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {approvedProviders.slice(0, 4).map((provider) => (
              <div
                key={provider._id || provider.id}
                className="bg-white rounded-2xl border border-[#E8E6E0] p-5 flex flex-col justify-between space-y-3 shadow-xs hover:border-[#748873]/40 transition-all"
              >
                <div className="space-y-2.5 text-center">
                  {provider.avatar ? (
                    <img
                      src={getAvatarUrl(provider.avatar)}
                      alt={provider.name}
                      className="w-16 h-16 rounded-2xl object-cover mx-auto ring-1 ring-[#E8E6E0]"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        if (e.currentTarget.nextElementSibling) {
                          e.currentTarget.nextElementSibling.style.display = 'flex';
                        }
                      }}
                    />
                  ) : null}
                  <div
                    className={`w-16 h-16 rounded-2xl bg-[#F1F4F0] text-[#748873] items-center justify-center font-bold text-xl mx-auto ring-1 ring-[#E8E6E0] ${
                      provider.avatar ? 'hidden' : 'flex'
                    }`}
                  >
                    {provider.name?.charAt(0)?.toUpperCase() || 'P'}
                  </div>

                  <div>
                    <h3 className="font-bold text-[#252525] text-sm">{provider.name}</h3>
                    <p className="text-xs text-[#748873] font-medium">
                      {provider.profession || "Service Professional"}
                    </p>
                  </div>

                  {provider.experience && (
                    <p className="text-xs text-[#77746F]">
                      {/year|yr/i.test(String(provider.experience))
                        ? provider.experience
                        : `${provider.experience} years experience`}
                    </p>
                  )}

                  {provider.city && (
                    <p className="text-xs text-[#77746F] flex items-center justify-center gap-1">
                      <FaMapMarkerAlt size={10} className="text-[#77746F]" />
                      <span>{provider.city}</span>
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E8E6E0] flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4F7355] bg-[#F0F6F2] border border-[#C2DBC7] px-2 py-0.5 rounded-lg">
                    <FaCheckCircle size={10} />
                    Verified Partner
                  </span>

                  <Link
                    to="/services"
                    className="px-3 py-1.5 rounded-xl text-xs font-medium bg-[#748873] text-white hover:bg-[#5E705D] transition-colors shadow-xs"
                  >
                    Book
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 7. TESTIMONIALS (Visible ONLY when genuine reviews exist) */}
      {!reviewsLoading && realReviews.length > 0 && (
        <section className="bg-[#FAF9F6] py-12 border-y border-[#E8E6E0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="text-2xl font-bold text-[#252525]">Customer Reviews</h2>
              <p className="text-xs sm:text-sm text-[#77746F] mt-1">What homeowners say about using FIXORA.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {realReviews.slice(0, 3).map((t) => (
                <div key={t._id || t.id} className="bg-white rounded-2xl border border-[#E8E6E0] p-5 space-y-3 shadow-xs">
                  <StarRating rating={t.rating || 5} size={14} />
                  <p className="text-xs sm:text-sm text-[#252525] leading-relaxed italic line-clamp-3">
                    "{t.comment}"
                  </p>
                  <div className="flex items-center gap-2.5 pt-2 border-t border-[#E8E6E0]">
                    <div className="w-8 h-8 rounded-xl bg-[#F1F4F0] text-[#748873] font-bold text-xs flex items-center justify-center shrink-0">
                      {(t.customer?.name || "C").charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-[#252525] truncate">
                        {t.customer?.name || "Verified Customer"}
                      </h4>
                      <p className="text-[10px] text-[#77746F] truncate">
                        {t.service?.name ? `${t.service.name}` : "Verified Home Service"}
                        {t.provider?.name ? ` • by ${t.provider.name}` : ""}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. CTA SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#252525] rounded-2xl p-8 sm:p-10 text-white text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 border border-[#3A3733]">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Need a Professional Today?
            </h2>
            <p className="text-[#A8A49D] text-sm leading-relaxed">
              Find the right expert and book your service in minutes.
            </p>
          </div>
          <div className="shrink-0 flex gap-3">
            <Link
              to="/services"
              className="px-5 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-medium text-sm transition-all shadow-xs"
            >
              Find a Service
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
