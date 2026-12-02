import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  updateBookingDraft,
  updateDraftAddress
} from '../../redux/slices/bookingSlice.js';
import { TIME_SLOTS } from '../../data/dummyData.js';
import { serviceAPI, providerAPI, getAvatarUrl } from '../../api/api.js';
import {
  FaCheck,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaClipboardList,
  FaArrowRight,
  FaArrowLeft,
  FaShieldAlt,
  FaClock,
  FaUser,
  FaPhoneAlt,
  FaCheckCircle
} from 'react-icons/fa';

// Provider Avatar with onError fallback to initials
function ProviderAvatar({ avatar, name, size = "w-14 h-14", textSize = "text-lg" }) {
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
      className={`${size} rounded-full bg-[#F1F4F0] text-[#748873] flex items-center justify-center font-bold ${textSize} ring-1 ring-[#E8E6E0] shrink-0`}
    >
      {initial}
    </div>
  );
}

// Experience formatter helper
function formatExperience(exp) {
  if (exp === undefined || exp === null || exp === "") return null;
  const str = String(exp).trim();
  if (!str) return null;
  if (/year|yr/i.test(str)) return str;
  return `${str} years experience`;
}

export default function BookingFlow() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const draft = useSelector(state => state.bookings.currentBookingDraft);
  const currentUser = useSelector(state => state.auth.user);
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);

  // Track if service and provider were directly preselected from a provider card
  const [isPreselected, setIsPreselected] = useState(
    Boolean(location.state?.serviceId || (draft.serviceId && draft.providerId))
  );

  const today = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(draft.date || today);
  const [selectedTime, setSelectedTime] = useState(draft.time || TIME_SLOTS[0]);

  const [addressForm, setAddressForm] = useState({
    fullName: currentUser?.name || draft.address?.fullName || '',
    phone: currentUser?.phone || draft.address?.phone || '',
    house: draft.address?.house || '',
    street: draft.address?.street || '',
    city: currentUser?.city || draft.address?.city || '',
    pincode: draft.address?.pincode || '',
    notes: draft.address?.notes || ''
  });

  // Pre-fill address when logged-in customer info is loaded
  useEffect(() => {
    if (currentUser) {
      setAddressForm((prev) => ({
        fullName: prev.fullName || currentUser.name || draft.address?.fullName || '',
        phone: prev.phone || currentUser.phone || draft.address?.phone || '',
        house: prev.house || draft.address?.house || '',
        street: prev.street || draft.address?.street || '',
        city: prev.city || currentUser.city || draft.address?.city || '',
        pincode: prev.pincode || draft.address?.pincode || '',
        notes: prev.notes || draft.address?.notes || ''
      }));
    }
  }, [currentUser, draft.address]);

  useEffect(() => {
    let active = true;
    async function loadBookingOptions() {
      try {
        setLoadingOptions(true);
        setLoadError('');
        const [serviceResponse, providerResponse] = await Promise.all([
          serviceAPI.getAll(),
          providerAPI.getAll()
        ]);
        if (!active) return;
        const serviceList = serviceResponse.services || [];
        const providerList = providerResponse.providers || [];
        setServices(serviceList);
        setProviders(providerList);

        if (serviceList.length) {
          const targetServiceId = location.state?.serviceId || draft.serviceId;
          const targetProviderId = location.state?.providerId || draft.providerId;

          const selectedService =
            serviceList.find((item) => item._id === targetServiceId) ||
            serviceList[0];
          const selectedProvider =
            providerList.find((item) => item._id === targetProviderId) ||
            providerList[0];

          if (location.state?.serviceId && location.state?.providerId) {
            setIsPreselected(true);
          }

          dispatch(
            updateBookingDraft({
              serviceId: selectedService._id,
              serviceName: selectedService.name,
              category: selectedService.category,
              duration: selectedService.duration || draft.duration || "45 - 60 mins",
              serviceCharge: Number(selectedService.price || 0),
              platformFee: 49,
              totalAmount: Number(selectedService.price || 0) + 49,
              ...(selectedProvider
                ? {
                    providerId: selectedProvider._id,
                    providerName: selectedProvider.name,
                    providerPhone: selectedProvider.phone || "",
                    providerAvatar: selectedProvider.avatar || "",
                    providerProfession:
                      selectedProvider.profession ||
                      selectedService.category ||
                      "Professional",
                    providerCity: selectedProvider.city || "",
                    providerExperience: selectedProvider.experience || "",
                  }
                : {}),
            })
          );
        }
      } catch (error) {
        if (active) setLoadError(error.message || 'Could not load services and providers.');
      } finally {
        if (active) setLoadingOptions(false);
      }
    }
    loadBookingOptions();
    return () => { active = false; };
  }, []);

  const handleServiceChange = (serviceId) => {
    const service = services.find(item => item._id === serviceId);
    if (!service) return;
    dispatch(updateBookingDraft({
      serviceId: service._id,
      serviceName: service.name,
      category: service.category,
      duration: service.duration || "45 - 60 mins",
      serviceCharge: Number(service.price || 0),
      platformFee: 49,
      totalAmount: Number(service.price || 0) + 49
    }));
  };

  const handleProviderChange = (providerId) => {
    const provider = providers.find(item => item._id === providerId);
    if (!provider) return;
    dispatch(updateBookingDraft({
      providerId: provider._id,
      providerName: provider.name,
      providerPhone: provider.phone || '',
      providerAvatar: provider.avatar || '',
      providerProfession: provider.profession || draft.category || 'Professional',
      providerCity: provider.city || '',
      providerExperience: provider.experience || ''
    }));
  };

  // Step transitions
  const handleContinueFromStep1 = () => {
    setCurrentStep(2);
  };

  const handleContinueFromStep2 = () => {
    dispatch(updateBookingDraft({
      date: selectedDate,
      time: selectedTime
    }));
    setCurrentStep(3);
  };

  const handleContinueFromStep3 = (e) => {
    e.preventDefault();
    dispatch(updateDraftAddress(addressForm));
    setCurrentStep(4);
  };

  const handleProceedToPayment = () => {
    navigate('/booking/payment');
  };

  const steps = [
    { number: 1, title: 'Select Service', icon: <FaClipboardList /> },
    { number: 2, title: 'Date & Time', icon: <FaCalendarAlt /> },
    { number: 3, title: 'Service Address', icon: <FaMapMarkerAlt /> },
    { number: 4, title: 'Summary', icon: <FaCheck /> }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Title */}
      <div className="text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">Booking Wizard</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525]">Book Your Home Service</h1>
        <p className="text-xs sm:text-sm text-[#77746F]">
          Complete the simple 4-step scheduling flow to confirm your professional technician.
        </p>
      </div>

      {/* Stepper Progress Bar */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 shadow-xs">
        <div className="grid grid-cols-4 gap-2 text-center">
          {steps.map(step => {
            const isCompleted = currentStep > step.number;
            const isCurrent = currentStep === step.number;

            return (
              <div
                key={step.number}
                className={`flex flex-col sm:flex-row items-center justify-center gap-2 p-2 rounded-xl transition-all ${
                  isCurrent
                    ? 'bg-[#F1F4F0] text-[#748873] font-bold'
                    : isCompleted
                    ? 'text-[#4F7355] font-semibold'
                    : 'text-[#77746F]'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                    isCompleted
                      ? 'bg-[#4F7355] text-white'
                      : isCurrent
                      ? 'bg-[#748873] text-white'
                      : 'bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0]'
                  }`}
                >
                  {isCompleted ? <FaCheck size={10} /> : step.number}
                </div>
                <span className="text-[11px] sm:text-xs truncate">{step.title}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content Card */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 sm:p-8 shadow-xs">
        {/* STEP 1: SELECT SERVICE & PROVIDER */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-xl font-bold text-[#252525]">Step 1: Select Service & Professional</h2>
              <p className="text-xs text-[#77746F] mt-1">
                {isPreselected && draft.serviceId && draft.providerId
                  ? "Your chosen service and verified technician are preselected below."
                  : "Review or select the service type and preferred technician."}
              </p>
            </div>

            {loadingOptions && (
              <div className="py-4 flex items-center gap-2 text-sm text-[#748873]">
                <div className="w-4 h-4 border-2 border-[#748873] border-t-transparent rounded-full animate-spin" />
                <span>Loading available services and verified professionals...</span>
              </div>
            )}
            {loadError && <p className="text-sm text-[#9E3D3D]">{loadError}</p>}
            {!loadingOptions && services.length === 0 && (
              <p className="text-sm text-[#9E3D3D]">No active services are available. Please contact the administrator.</p>
            )}
            {!loadingOptions && services.length > 0 && providers.length === 0 && (
              <p className="text-sm text-[#8C6420]">No approved professionals are available yet. An administrator must approve a provider before booking.</p>
            )}

            {isPreselected && draft.serviceId && draft.providerId ? (
              /* COMPACT READ-ONLY SUMMARY CARD FOR PRESELECTED BOOKINGS */
              <div className="border border-[#E8E6E0] bg-[#FAF9F6] rounded-2xl p-5 sm:p-7 space-y-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E6E0] pb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#748873] bg-[#F1F4F0] border border-[#E8E6E0] px-2.5 py-1 rounded-lg">
                      {draft.category || "Home Service"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4F7355] bg-[#F0F6F2] border border-[#C2DBC7] px-2.5 py-0.5 rounded-lg">
                      <FaShieldAlt size={10} />
                      Verified Selection
                    </span>
                  </div>

                  {draft.duration && (
                    <span className="text-xs text-[#77746F] flex items-center gap-1.5 font-medium">
                      <FaClock className="text-[#77746F]" />
                      Duration: {draft.duration}
                    </span>
                  )}
                </div>

                {/* Service & Provider Two-Column Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Service Details */}
                  <div className="bg-white border border-[#E8E6E0] rounded-xl p-4 sm:p-5 flex flex-col justify-between shadow-xs">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#77746F] block">
                        Service Selected
                      </span>
                      <h3 className="text-lg font-bold text-[#252525] mt-1">
                        {draft.serviceName}
                      </h3>
                      <p className="text-xs text-[#77746F] mt-1">
                        Category: <span className="font-semibold text-[#252525]">{draft.category}</span>
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E8E6E0] flex items-center gap-1.5 text-xs text-[#4F7355] font-medium">
                      <FaCheckCircle className="shrink-0" />
                      <span>30-Day FIXORA service warranty included</span>
                    </div>
                  </div>

                  {/* Provider Card */}
                  <div className="bg-white border border-[#E8E6E0] rounded-xl p-4 sm:p-5 flex items-center gap-4 shadow-xs">
                    <ProviderAvatar
                      avatar={draft.providerAvatar}
                      name={draft.providerName}
                      size="w-14 h-14"
                      textSize="text-lg"
                    />

                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#77746F] block">
                        Assigned Professional
                      </span>
                      <h4 className="font-bold text-[#252525] text-base truncate mt-0.5">
                        {draft.providerName}
                      </h4>
                      <p className="text-xs font-semibold text-[#748873] truncate">
                        {draft.providerProfession || draft.category || "Professional"}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-[#77746F] mt-1 flex-wrap">
                        {draft.providerCity && (
                          <span>{draft.providerCity}</span>
                        )}
                        {draft.providerCity && draft.providerExperience && (
                          <span>•</span>
                        )}
                        {draft.providerExperience && (
                          <span>{formatExperience(draft.providerExperience)}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Price Breakdown Banner */}
                <div className="bg-white border border-[#E8E6E0] rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-[#77746F] block font-medium">
                      Pricing Breakdown
                    </span>
                    <div className="flex items-center gap-2 text-xs sm:text-sm text-[#77746F] mt-1">
                      <span>Visiting Fee: <strong className="text-[#252525]">₹{draft.serviceCharge}</strong></span>
                      <span className="text-[#E8E6E0]">•</span>
                      <span>Platform Fee: <strong className="text-[#252525]">₹{draft.platformFee || 49}</strong></span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-[#77746F] block font-medium">Total Amount</span>
                    <span className="text-2xl font-black text-[#748873]">
                      ₹{Number(draft.serviceCharge || 0) + Number(draft.platformFee || 49)}
                    </span>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPreselected(false)}
                    className="text-xs text-[#77746F] hover:text-[#748873] font-semibold underline transition-colors"
                  >
                    Change service or professional
                  </button>

                  <button
                    type="button"
                    disabled={loadingOptions || !draft.serviceId || !draft.providerId}
                    onClick={handleContinueFromStep1}
                    className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-bold text-sm shadow-xs transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                  >
                    <span>Continue to Date & Time</span>
                    <FaArrowRight size={12} />
                  </button>
                </div>
              </div>
            ) : (
              /* GENERAL EDITABLE DROPDOWNS FLOW */
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Service Select */}
                  <div>
                    <label className="block text-xs font-bold text-[#252525] mb-1.5">Choose Service</label>
                    <select
                      disabled={loadingOptions || services.length === 0}
                      value={draft.serviceId || ''}
                      onChange={(e) => handleServiceChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] text-sm bg-[#FAF9F6] text-[#252525] font-medium"
                    >
                      {services.map(service => (
                        <option key={service._id} value={service._id}>
                          {service.name} - ₹{service.price}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Provider Select */}
                  <div>
                    <label className="block text-xs font-bold text-[#252525] mb-1.5">Assigned Professional</label>
                    <select
                      disabled={loadingOptions || providers.length === 0}
                      value={draft.providerId || ''}
                      onChange={(e) => handleProviderChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] text-sm bg-[#FAF9F6] text-[#252525] font-medium"
                    >
                      {providers.map(provider => (
                        <option key={provider._id} value={provider._id}>
                          {provider.name} ({provider.profession || 'Service Professional'})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Selected Card preview */}
                <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#E8E6E0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <ProviderAvatar
                      avatar={draft.providerAvatar}
                      name={draft.providerName}
                      size="w-14 h-14"
                      textSize="text-lg"
                    />
                    <div>
                      <h4 className="font-bold text-[#252525] text-base">{draft.serviceName}</h4>
                      <p className="text-xs text-[#748873] font-semibold">Specialist: {draft.providerName}</p>
                      <p className="text-[11px] text-[#77746F] mt-0.5">30-Day Service Guarantee included</p>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[11px] text-[#77746F] block font-medium">Visiting Service Fee</span>
                    <span className="text-2xl font-extrabold text-[#252525]">₹{draft.serviceCharge}</span>
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-[#E8E6E0]">
                  <button
                    type="button"
                    disabled={loadingOptions || !draft.serviceId || !draft.providerId || services.length === 0 || providers.length === 0}
                    onClick={handleContinueFromStep1}
                    className="px-6 py-3 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-bold text-sm shadow-xs transition-all flex items-center gap-2 active:scale-[0.98]"
                  >
                    <span>Continue to Date & Time</span>
                    <FaArrowRight size={12} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: SELECT DATE AND TIME */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-xl font-bold text-[#252525]">Step 2: Select Date and Time Slot</h2>
              <p className="text-xs text-[#77746F] mt-1">Pick a convenient day and arrival window for the service.</p>
            </div>

            <div className="space-y-4">
              {/* Date Input */}
              <div>
                <label className="block text-xs font-bold text-[#252525] mb-1.5">
                  Preferred Date
                </label>
                <div className="relative max-w-sm">
                  <input
                    type="date"
                    value={selectedDate}
                    min={today}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] text-sm bg-[#FAF9F6] text-[#252525] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873]"
                  />
                </div>
              </div>

              {/* Time Slots Grid */}
              <div>
                <label className="block text-xs font-bold text-[#252525] mb-2">
                  Select Available Time Slot
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {TIME_SLOTS.map(slot => {
                    const isSelected = selectedTime === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedTime(slot)}
                        className={`py-3 px-4 rounded-xl text-xs font-bold border transition-all text-center flex items-center justify-center gap-2 ${
                          isSelected
                            ? 'bg-[#748873] text-white border-[#748873] shadow-xs scale-[1.02]'
                            : 'bg-white text-[#252525] border-[#E8E6E0] hover:border-[#748873]/40 hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <FaClock size={12} className={isSelected ? 'text-[#FAF9F6]' : 'text-[#77746F]'} />
                        <span>{slot}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected slot indicator */}
              <div className="p-3.5 bg-[#FAF9F6] rounded-xl border border-[#E8E6E0] text-xs text-[#77746F] flex items-center gap-2">
                <FaCheckCircle className="text-[#4F7355]" />
                <span>
                  Technician scheduled for: <strong className="text-[#252525]">{selectedDate}</strong> at <strong className="text-[#252525]">{selectedTime}</strong>.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#E8E6E0]">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="px-5 py-2.5 rounded-xl border border-[#E8E6E0] text-[#77746F] font-semibold text-xs hover:text-[#252525] hover:bg-[#FAF9F6] transition-colors flex items-center gap-1.5"
              >
                <FaArrowLeft size={11} />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleContinueFromStep2}
                className="px-6 py-3 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-bold text-sm shadow-xs transition-all flex items-center gap-2 active:scale-[0.98]"
              >
                <span>Continue to Service Address</span>
                <FaArrowRight size={12} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: SERVICE ADDRESS */}
        {currentStep === 3 && (
          <form onSubmit={handleContinueFromStep3} className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-xl font-bold text-[#252525]">Step 3: Service Address & Contact</h2>
              <p className="text-xs text-[#77746F] mt-1">Provide the exact location where repair work will be done.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-[#252525] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={addressForm.fullName}
                  onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#252525] mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={addressForm.phone}
                  onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                  placeholder="Enter your phone number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#252525] mb-1">Flat / House / Building</label>
                <input
                  type="text"
                  required
                  value={addressForm.house}
                  onChange={(e) => setAddressForm({ ...addressForm, house: e.target.value })}
                  placeholder="Flat / house / building"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#252525] mb-1">Street / Landmark</label>
                <input
                  type="text"
                  required
                  value={addressForm.street}
                  onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                  placeholder="Street / landmark"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#252525] mb-1">City</label>
                <input
                  type="text"
                  required
                  value={addressForm.city}
                  onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                  placeholder="Your city"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#252525] mb-1">Pincode</label>
                <input
                  type="text"
                  required
                  value={addressForm.pincode}
                  onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                  placeholder="PIN code"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#252525] mb-1 text-xs sm:text-sm">
                Additional Notes / Instructions for Fixer (Optional)
              </label>
              <textarea
                rows={3}
                value={addressForm.notes}
                onChange={(e) => setAddressForm({ ...addressForm, notes: e.target.value })}
                placeholder="e.g. Please check the kitchen sink leakage under the counter."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-xs sm:text-sm text-[#252525] placeholder-[#A09D96]"
              ></textarea>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#E8E6E0]">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-5 py-2.5 rounded-xl border border-[#E8E6E0] text-[#77746F] font-semibold text-xs hover:text-[#252525] hover:bg-[#FAF9F6] transition-colors flex items-center gap-1.5"
              >
                <FaArrowLeft size={11} />
                <span>Back</span>
              </button>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-bold text-sm shadow-xs transition-all flex items-center gap-2 active:scale-[0.98]"
              >
                <span>Review Booking Summary</span>
                <FaArrowRight size={12} />
              </button>
            </div>
          </form>
        )}

        {/* STEP 4: BOOKING SUMMARY */}
        {currentStep === 4 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-xl font-bold text-[#252525]">Step 4: Booking Summary</h2>
              <p className="text-xs text-[#77746F] mt-1">Verify details before proceeding to payment selection.</p>
            </div>

            <div className="border border-[#E8E6E0] rounded-2xl p-6 space-y-5 bg-[#FAF9F6]">
              {/* Service & Provider */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-[#E8E6E0]">
                <div>
                  <span className="text-[11px] text-[#77746F] font-semibold uppercase tracking-wider block">Service</span>
                  <p className="text-base font-bold text-[#252525] mt-0.5">{draft.serviceName}</p>
                  <p className="text-xs text-[#77746F]">{draft.category}</p>
                </div>
                <div className="flex items-center gap-3.5">
                  <ProviderAvatar
                    avatar={draft.providerAvatar}
                    name={draft.providerName}
                    size="w-12 h-12"
                    textSize="text-base"
                  />
                  <div className="min-w-0">
                    <span className="text-[11px] text-[#77746F] font-semibold uppercase tracking-wider block">Assigned Provider</span>
                    <p className="text-base font-bold text-[#252525] mt-0.5 truncate">{draft.providerName}</p>
                    <p className="text-xs text-[#748873] font-medium truncate">{draft.providerProfession || draft.providerPhone || "Verified Professional"}</p>
                  </div>
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-[#E8E6E0]">
                <div>
                  <span className="text-[11px] text-[#77746F] font-semibold uppercase tracking-wider block">Date</span>
                  <p className="text-base font-bold text-[#252525] mt-0.5">{draft.date || selectedDate}</p>
                </div>
                <div>
                  <span className="text-[11px] text-[#77746F] font-semibold uppercase tracking-wider block">Time Slot</span>
                  <p className="text-base font-bold text-[#252525] mt-0.5">{draft.time || selectedTime}</p>
                </div>
              </div>

              {/* Address */}
              <div className="pb-5 border-b border-[#E8E6E0]">
                <span className="text-[11px] text-[#77746F] font-semibold uppercase tracking-wider block">Service Address</span>
                <p className="text-sm font-semibold text-[#252525] mt-1">
                  {draft.address?.fullName} ({draft.address?.phone})
                </p>
                <p className="text-xs text-[#77746F] mt-0.5">
                  {draft.address?.house}, {draft.address?.street}, {draft.address?.city} - {draft.address?.pincode}
                </p>
                {draft.address?.notes && (
                  <p className="text-xs text-[#77746F] mt-1.5 italic bg-white p-2.5 rounded-lg border border-[#E8E6E0]">
                    "{draft.address?.notes}"
                  </p>
                )}
              </div>

              {/* Price Calculation breakdown */}
              <div className="space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-[#77746F]">
                  <span>Service Charge:</span>
                  <span className="font-semibold text-[#252525]">₹{draft.serviceCharge}</span>
                </div>
                <div className="flex justify-between text-[#77746F]">
                  <span>Platform Fee:</span>
                  <span className="font-semibold text-[#252525]">₹{draft.platformFee || 49}</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-[#252525] pt-3 border-t border-[#E8E6E0]">
                  <span>Total Amount:</span>
                  <span className="text-[#748873]">₹{Number(draft.serviceCharge || 0) + Number(draft.platformFee || 49)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#E8E6E0]">
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="px-5 py-2.5 rounded-xl border border-[#E8E6E0] text-[#77746F] font-semibold text-xs hover:text-[#252525] hover:bg-[#FAF9F6] transition-colors flex items-center gap-1.5"
              >
                <FaArrowLeft size={11} />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleProceedToPayment}
                className="px-7 py-3.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-bold text-sm shadow-xs transition-all flex items-center gap-2 active:scale-[0.98]"
              >
                <span>Proceed to Payment</span>
                <FaArrowRight size={12} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
