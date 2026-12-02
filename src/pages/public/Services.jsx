import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { updateBookingDraft } from "../../redux/slices/bookingSlice.js";
import { serviceAPI, providerAPI, getAvatarUrl } from "../../api/api.js";

import {
  FaSearch,
  FaWrench,
  FaBolt,
  FaBroom,
  FaHammer,
  FaSnowflake,
  FaPaintRoller,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaUser,
  FaArrowRight,
  FaBriefcase,
  FaClock,
  FaShieldAlt,
  FaExclamationCircle,
  FaSyncAlt,
} from "react-icons/fa";

// Provider Avatar with onError fallback to initials
function ProviderAvatar({ avatar, name, size = "w-12 h-12", textSize = "text-base" }) {
  const [error, setError] = useState(false);
  const initial = (name?.trim() || "P").charAt(0).toUpperCase();
  const avatarUrl = avatar ? getAvatarUrl(avatar) : "";

  if (avatarUrl && !error) {
    return (
      <img
        src={avatarUrl}
        alt={name || "Provider"}
        onError={() => setError(true)}
        className={`${size} rounded-full object-cover border border-[#E8E6E0] shrink-0 ring-1 ring-[#E8E6E0]`}
      />
    );
  }

  return (
    <div
      className={`${size} rounded-full bg-[#F1F4F0] text-[#748873] flex items-center justify-center font-bold ${textSize} shrink-0 ring-1 ring-[#E8E6E0]`}
    >
      {initial}
    </div>
  );
}

// Format experience helper
function formatExperience(exp) {
  if (exp === undefined || exp === null || exp === "") return null;
  const str = String(exp).trim();
  if (!str) return null;
  if (/year|yr/i.test(str)) return str;
  return `${str} years experience`;
}

export default function Services() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isAuthenticated, role } = useSelector((state) => state.auth);
  const [searchParams, setSearchParams] = useSearchParams();

  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [cityFilter, setCityFilter] = useState(searchParams.get("city") || "");
  const [priceFilter, setPriceFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const q = searchParams.get("search");
    const cat = searchParams.get("category");
    const city = searchParams.get("city");
    if (q !== null) setSearch(q);
    if (cat !== null) setCategory(cat);
    if (city !== null) setCityFilter(city);
  }, [searchParams]);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [serviceResponse, providerResponse] = await Promise.all([
        serviceAPI.getAll(),
        providerAPI.getAll(),
      ]);

      setServices(
        Array.isArray(serviceResponse?.services) ? serviceResponse.services : []
      );
      setProviders(
        Array.isArray(providerResponse?.providers)
          ? providerResponse.providers
          : []
      );
    } catch (err) {
      setError(err.message || "Unable to load services and professionals.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const fetchAll = async () => {
      try {
        setLoading(true);
        setError("");

        const [serviceResponse, providerResponse] = await Promise.all([
          serviceAPI.getAll(),
          providerAPI.getAll(),
        ]);

        if (active) {
          setServices(
            Array.isArray(serviceResponse?.services)
              ? serviceResponse.services
              : []
          );
          setProviders(
            Array.isArray(providerResponse?.providers)
              ? providerResponse.providers
              : []
          );
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load services and professionals.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchAll();

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(services.map((service) => service.category).filter(Boolean)),
    ];
  }, [services]);

  const getServicePrice = (service) => Number(service?.price || 0);

  // Match approved providers who have explicitly added this service in My Services
  const getMatchingProviders = (service) => {
    if (!service || !Array.isArray(providers)) return [];

    const serviceIdStr = service._id ? service._id.toString() : "";

    return providers.filter((provider) => {
      // Must be active and approved
      if (!provider || provider.isActive === false) return false;
      if (provider.isApproved !== true || provider.approvalStatus !== "approved") {
        return false;
      }

      // City filter if specified
      if (
        cityFilter &&
        provider.city &&
        !provider.city.toLowerCase().includes(cityFilter.toLowerCase().trim())
      ) {
        return false;
      }

      // Must be explicitly added in provider.services
      if (!Array.isArray(provider.services) || provider.services.length === 0) {
        return false;
      }

      return provider.services.some((s) => {
        const sId = (s && typeof s === "object" && s._id ? s._id : s)?.toString();
        return sId && sId === serviceIdStr;
      });
    });
  };

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const serviceName = (service.name || "").toLowerCase();
      const serviceCategory = (service.category || "").toLowerCase();
      const description = (service.description || "").toLowerCase();
      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        serviceName.includes(query) ||
        serviceCategory.includes(query) ||
        description.includes(query);

      const matchesCategory =
        category === "All" ||
        serviceCategory === category.toLowerCase() ||
        service.category === category;

      const price = Number(service.price || 0);

      let matchesPrice = true;
      if (priceFilter === "under300") matchesPrice = price < 300;
      if (priceFilter === "300to500")
        matchesPrice = price >= 300 && price <= 500;
      if (priceFilter === "above500") matchesPrice = price > 500;

      let matchesCity = true;
      if (cityFilter) {
        const matchingWithCity = getMatchingProviders(service);
        matchesCity = matchingWithCity.length > 0;
      }

      return matchesSearch && matchesCategory && matchesPrice && matchesCity;
    });
  }, [services, search, category, priceFilter, cityFilter, providers]);

  const serviceIcons = {
    Plumbing: <FaWrench />,
    Electrical: <FaBolt />,
    Cleaning: <FaBroom />,
    Carpentry: <FaHammer />,
    "AC Repair": <FaSnowflake />,
    Painting: <FaPaintRoller />,
    "Appliance Repair": <FaWrench />,
  };

  const handleBook = (service, provider) => {
    const serviceCharge = Number(service.price || 0);
    const platformFee = 49;
    const totalAmount = serviceCharge + platformFee;

    const bookingDraftData = {
      serviceId: service._id,
      serviceName: service.name,
      category: service.category,
      duration: service.duration || "45 - 60 mins",
      serviceCharge,
      platformFee,
      totalAmount,
      providerId: provider._id,
      providerName: provider.name,
      providerPhone: provider.phone || "",
      providerAvatar: provider.avatar || "",
      providerProfession: provider.profession || service.category || "Professional",
      providerCity: provider.city || "",
      providerExperience: provider.experience || "",
    };

    // If guest / unauthenticated:
    if (!isAuthenticated) {
      sessionStorage.setItem("fixora_pending_booking", JSON.stringify(bookingDraftData));
      navigate("/login?role=customer", {
        state: {
          message: "Please sign in to your customer account to complete your booking.",
        },
      });
      return;
    }

    // If logged in as non-customer (e.g. provider or admin):
    if (role !== "customer") {
      alert("Only customer accounts can book services. Please sign in with a customer account.");
      return;
    }

    // Authenticated customer:
    sessionStorage.removeItem("fixora_pending_booking");
    dispatch(updateBookingDraft(bookingDraftData));

    // Also pass state through navigate for route state consistency
    navigate("/booking", {
      state: {
        serviceId: service._id,
        providerId: provider._id,
      },
    });
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setCityFilter("");
    setPriceFilter("all");
    setSearchParams({});
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="w-10 h-10 border-3 border-[#E8E6E0] border-t-[#748873] rounded-full animate-spin mx-auto" />
        <h3 className="text-base font-semibold text-[#252525] mt-4">
          Loading services and professionals...
        </h3>
        <p className="text-sm text-[#77746F] mt-1">
          Please wait while we retrieve the latest verified services and providers.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="max-w-md mx-auto bg-white border border-[#EFCFCF] rounded-2xl p-8 shadow-xs">
          <FaExclamationCircle className="text-4xl text-[#9E3D3D] mx-auto mb-3" />
          <h3 className="text-lg font-bold text-[#252525]">
            Failed to load services
          </h3>
          <p className="text-sm text-[#77746F] mt-2">{error}</p>
          <button
            onClick={loadData}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white text-sm font-semibold transition-all shadow-xs"
          >
            <FaSyncAlt size={12} />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">

      {/* Page Heading */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">
          FIXORA Home Services
        </span>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#252525] mt-1">
          Services & Verified Professionals
        </h1>

        <p className="text-sm text-[#77746F] mt-2 max-w-2xl">
          Choose a home service, view transparent pricing including standard ₹49 platform fee, and book a verified, approved professional directly.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-5 space-y-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="relative">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77746F]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services by name, category, or description..."
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E8E6E0] text-sm outline-none focus:border-[#748873] focus:ring-2 focus:ring-[#748873]/15 bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96] transition-colors"
            />
          </div>

          <select
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value)}
            className="w-full px-3.5 py-3 rounded-xl border border-[#E8E6E0] text-sm outline-none focus:border-[#748873] focus:ring-2 focus:ring-[#748873]/15 bg-[#FAF9F6] text-[#252525] transition-colors"
          >
            <option value="all">All Prices</option>
            <option value="under300">Under ₹300</option>
            <option value="300to500">₹300 – ₹500</option>
            <option value="above500">Above ₹500</option>
          </select>
        </div>

        {/* Categories horizontal scroll */}
        <div className="flex gap-2 overflow-x-auto pb-1 pt-1">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                category === item
                  ? "bg-[#748873] text-white shadow-xs font-bold"
                  : "bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0] hover:text-[#252525]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Active City Filter Badge if applied */}
        {cityFilter && (
          <div className="flex items-center gap-2 pt-1 border-t border-[#E8E6E0]">
            <span className="text-xs text-[#77746F] font-medium">Location filter:</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#F1F4F0] text-[#748873] border border-[#E8E6E0]">
              <FaMapMarkerAlt size={10} className="text-[#748873]" />
              <span>{cityFilter}</span>
              <button
                type="button"
                onClick={() => {
                  setCityFilter("");
                  const next = new URLSearchParams(searchParams);
                  next.delete("city");
                  setSearchParams(next);
                }}
                className="ml-1 hover:text-[#5E705D] font-bold"
                title="Remove location filter"
              >
                ✕
              </button>
            </span>
          </div>
        )}
      </div>

      {/* Global Empty State (No services in database) */}
      {services.length === 0 ? (
        <div className="bg-white border border-[#E8E6E0] rounded-2xl p-12 text-center shadow-xs">
          <FaWrench className="text-4xl text-[#D8D5CD] mx-auto mb-3" />
          <h3 className="text-lg font-bold text-[#252525]">
            No Services Available
          </h3>
          <p className="text-sm text-[#77746F] mt-2">
            No active services are registered in the system at this time. Please check back later.
          </p>
        </div>
      ) : filteredServices.length === 0 ? (
        /* Search / Filter Empty State */
        <div className="bg-white border border-[#E8E6E0] rounded-2xl p-12 text-center shadow-xs">
          <FaSearch className="text-4xl text-[#D8D5CD] mx-auto mb-3" />
          <h3 className="text-lg font-bold text-[#252525]">
            No Matching Services Found
          </h3>
          <p className="text-sm text-[#77746F] mt-2 max-w-md mx-auto">
            We couldn't find any services matching your search or filter criteria. Try adjusting your query or resetting filters.
          </p>
          <button
            onClick={resetFilters}
            className="mt-5 px-5 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white text-sm font-semibold transition-all shadow-xs"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        /* Services List */
        <div className="space-y-8">
          {filteredServices.map((service) => {
            const matchingProviders = getMatchingProviders(service);
            const servicePrice = getServicePrice(service);
            const platformFee = 49;
            const totalPrice = servicePrice + platformFee;

            return (
              <section
                key={service._id}
                className="bg-white rounded-2xl border border-[#E8E6E0] overflow-hidden shadow-xs hover:border-[#748873]/50 transition-colors"
              >
                {/* Service Header / Media & Pricing Info */}
                <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E8E6E0]">
                  {/* Service Image / Icon */}
                  <div className="lg:col-span-4 bg-[#FAF9F6] border-b lg:border-b-0 lg:border-r border-[#E8E6E0] flex items-center justify-center overflow-hidden min-h-[200px] max-h-[280px]">
                    {service.image ? (
                      <img
                        src={service.image}
                        alt={service.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full min-h-[200px] bg-[#F1F4F0] flex items-center justify-center text-5xl text-[#748873]">
                        {serviceIcons[service.category] ||
                          serviceIcons[service.name] || <FaWrench />}
                      </div>
                    )}
                  </div>

                  {/* Service Info and Price Breakdown */}
                  <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#748873] bg-[#F1F4F0] border border-[#E8E6E0] px-2.5 py-1 rounded-lg">
                          {service.category || "Home Service"}
                        </span>

                        {service.duration && (
                          <span className="text-xs text-[#77746F] flex items-center gap-1 font-medium">
                            <FaClock className="text-[#77746F]" />
                            {service.duration}
                          </span>
                        )}
                      </div>

                      <h2 className="text-xl sm:text-2xl font-bold text-[#252525] mt-2">
                        {service.name}
                      </h2>

                      <p className="text-sm text-[#77746F] mt-2 leading-relaxed">
                        {service.description || "Reliable and high-quality home service delivered by certified professionals."}
                      </p>

                      {/* Included Items */}
                      {Array.isArray(service.includes) &&
                        service.includes.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-[#E8E6E0]">
                            <p className="text-xs font-semibold text-[#77746F] uppercase tracking-wider mb-2">
                              What's Included:
                            </p>
                            <div className="flex flex-wrap gap-2.5">
                              {service.includes.map((item, index) => (
                                <span
                                  key={index}
                                  className="text-xs text-[#252525] bg-[#FAF9F6] border border-[#E8E6E0] px-2.5 py-1 rounded-lg flex items-center gap-1.5"
                                >
                                  <FaCheckCircle className="text-[#4F7355] shrink-0" />
                                  <span>{item}</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                    </div>

                    {/* Price Breakdown Banner */}
                    <div className="mt-5 pt-4 border-t border-[#E8E6E0] flex flex-wrap items-center justify-between gap-4 bg-[#FAF9F6] -mx-5 -mb-5 sm:-mx-6 sm:-mb-6 p-4 sm:p-5">
                      <div>
                        <span className="text-xs text-[#77746F] block">
                          Transparent Pricing
                        </span>
                        <div className="flex items-baseline gap-2 mt-0.5">
                          <span className="text-2xl font-bold text-[#252525]">
                            ₹{servicePrice}
                          </span>
                          <span className="text-xs text-[#77746F]">
                            service charge
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-xs sm:text-sm">
                        <div className="bg-white border border-[#E8E6E0] px-3 py-1.5 rounded-lg text-[#77746F] font-medium">
                          + ₹{platformFee} platform fee
                        </div>
                        <div className="bg-[#F1F4F0] border border-[#E8E6E0] px-3 py-1.5 rounded-lg text-[#748873] font-bold">
                          Total: ₹{totalPrice}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Matching Providers Section */}
                <div className="p-5 sm:p-6 bg-white">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-[#252525] text-base">
                        Available Verified Professionals
                      </h3>
                      <p className="text-xs text-[#77746F] mt-0.5">
                        Approved service technicians matched to {service.name}
                      </p>
                    </div>

                    <span className="text-xs font-semibold px-2.5 py-1 bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0] rounded-lg">
                      {matchingProviders.length}{" "}
                      {matchingProviders.length === 1 ? "provider" : "providers"}{" "}
                      available
                    </span>
                  </div>

                  {matchingProviders.length === 0 ? (
                    <div className="bg-[#FAF9F6] border border-[#E8E6E0] rounded-xl p-6 text-center">
                      <FaUser className="text-3xl text-[#D8D5CD] mx-auto mb-2" />
                      <p className="text-sm font-semibold text-[#252525]">
                        No providers available
                      </p>
                      <p className="text-xs text-[#77746F] mt-1 max-w-md mx-auto">
                        Currently there are no approved technicians registered for this service.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {matchingProviders.map((provider) => {
                        const experienceText = formatExperience(provider.experience);
                        return (
                          <div
                            key={provider._id}
                            className="border border-[#E8E6E0] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-[#748873]/50 hover:shadow-xs transition-all bg-white"
                          >
                            <div className="flex items-start gap-3.5">
                              <ProviderAvatar
                                avatar={provider.avatar}
                                name={provider.name}
                                size="w-12 h-12"
                                textSize="text-base"
                              />

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <h4 className="font-bold text-[#252525] truncate text-base">
                                    {provider.name}
                                  </h4>
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4F7355] bg-[#F0F6F2] border border-[#C2DBC7] px-2.5 py-0.5 rounded-lg shrink-0">
                                    <FaShieldAlt size={10} />
                                    Verified Expert
                                  </span>
                                </div>

                                <p className="text-xs font-semibold text-[#748873] mt-0.5 truncate">
                                  {provider.profession || service.category || "Professional"}
                                </p>

                                <div className="flex items-center gap-3 text-xs text-[#77746F] mt-2 flex-wrap">
                                  <span className="flex items-center gap-1">
                                    <FaMapMarkerAlt className="text-[#77746F]" />
                                    <span>{provider.city || "Available locally"}</span>
                                  </span>

                                  <span className="flex items-center gap-1 font-medium">
                                    <FaBriefcase className="text-[#77746F]" />
                                    <span>{experienceText || "Experienced"}</span>
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="pt-3 border-t border-[#E8E6E0] flex items-center justify-between gap-3">
                              <div className="text-xs text-[#77746F] font-medium">
                                Direct professional booking
                              </div>

                              <button
                                type="button"
                                onClick={() => handleBook(service, provider)}
                                className="px-4 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white text-xs font-bold transition-all flex items-center gap-2 shadow-xs active:scale-[0.98]"
                              >
                                <span>Book Now</span>
                                <FaArrowRight size={10} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
