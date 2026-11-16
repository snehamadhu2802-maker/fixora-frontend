import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  updateBookingDraft,
  updateDraftAddress
} from '../../redux/slices/bookingSlice.js';
import { INITIAL_SERVICES, INITIAL_PROVIDERS, TIME_SLOTS } from '../../data/dummyData.js';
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

export default function BookingFlow() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const draft = useSelector(state => state.bookings.currentBookingDraft);
  const services = useSelector(state => state.services.services);

  const [currentStep, setCurrentStep] = useState(1);

  // Step 2 local states
  const [selectedDate, setSelectedDate] = useState(draft.date || '2026-11-20');
  const [selectedTime, setSelectedTime] = useState(draft.time || '10:00 AM');

  // Step 3 address local state
  const [addressForm, setAddressForm] = useState({
    fullName: draft.address?.fullName || 'Antony George',
    phone: draft.address?.phone || '+91 98765 11223',
    house: draft.address?.house || 'Flat 402, Green Valley Apts',
    street: draft.address?.street || 'Kakkanad Infopark Road',
    city: draft.address?.city || 'Kochi',
    pincode: draft.address?.pincode || '682030',
    notes: draft.address?.notes || 'Please check the kitchen sink leakage under the counter.'
  });

  // Step 1: Change service or provider
  const handleServiceChange = (serviceId) => {
    const srv = services.find(s => s.id === serviceId) || services[0];
    const prov = INITIAL_PROVIDERS.find(p => p.category === srv.category) || INITIAL_PROVIDERS[0];
    dispatch(updateBookingDraft({
      serviceId: srv.id,
      serviceName: srv.name,
      category: srv.category,
      providerId: prov.id,
      providerName: prov.name,
      providerPhone: prov.phone,
      providerAvatar: prov.avatar,
      serviceCharge: srv.startingPrice,
      totalAmount: srv.startingPrice + (draft.platformFee || 49)
    }));
  };

  const handleProviderChange = (providerId) => {
    const prov = INITIAL_PROVIDERS.find(p => p.id === providerId);
    if (prov) {
      dispatch(updateBookingDraft({
        providerId: prov.id,
        providerName: prov.name,
        providerPhone: prov.phone,
        providerAvatar: prov.avatar,
        serviceCharge: prov.startingPrice,
        totalAmount: prov.startingPrice + (draft.platformFee || 49)
      }));
    }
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
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Booking Wizard</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Book Your Home Service</h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Complete the simple 4-step scheduling flow to confirm your professional technician.
        </p>
      </div>

      {/* Stepper Progress Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
        <div className="grid grid-cols-4 gap-2 text-center">
          {steps.map(step => {
            const isCompleted = currentStep > step.number;
            const isCurrent = currentStep === step.number;

            return (
              <div
                key={step.number}
                className={`flex flex-col sm:flex-row items-center justify-center gap-2 p-2 rounded-xl transition-all ${
                  isCurrent
                    ? 'bg-blue-50 text-blue-700 font-bold'
                    : isCompleted
                    ? 'text-emerald-700 font-semibold'
                    : 'text-slate-400'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                    isCompleted
                      ? 'bg-emerald-500 text-white'
                      : isCurrent
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-200 text-slate-600'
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
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        {/* STEP 1: SELECT SERVICE & PROVIDER */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Step 1: Select Service & Professional</h2>
              <p className="text-xs text-slate-500 mt-1">Review or adjust the service type and preferred technician.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Service Select */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Choose Service</label>
                <select
                  value={draft.serviceId}
                  onChange={(e) => handleServiceChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 text-slate-800 font-medium"
                >
                  {services.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} - ₹{s.startingPrice}
                    </option>
                  ))}
                </select>
              </div>

              {/* Provider Select */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Assigned Professional</label>
                <select
                  value={draft.providerId}
                  onChange={(e) => handleProviderChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 text-slate-800 font-medium"
                >
                  {INITIAL_PROVIDERS.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.profession} - ₹{p.startingPrice})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Selected Card preview */}
            <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={draft.providerAvatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80'}
                  alt={draft.providerName}
                  className="w-14 h-14 rounded-full object-cover ring-2 ring-blue-500/20"
                />
                <div>
                  <h4 className="font-bold text-slate-900 text-base">{draft.serviceName}</h4>
                  <p className="text-xs text-blue-700 font-semibold">Specialist: {draft.providerName}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">30-Day Service Guarantee included</p>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-[11px] text-slate-400 block font-medium">Visiting Service Fee</span>
                <span className="text-2xl font-extrabold text-slate-900">₹{draft.serviceCharge}</span>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={handleContinueFromStep1}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all flex items-center gap-2"
              >
                <span>Continue to Date & Time</span>
                <FaArrowRight size={12} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: SELECT DATE AND TIME */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Step 2: Select Date and Time Slot</h2>
              <p className="text-xs text-slate-500 mt-1">Pick a convenient day and arrival window for the service.</p>
            </div>

            <div className="space-y-4">
              {/* Date Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Preferred Date
                </label>
                <div className="relative max-w-sm">
                  <input
                    type="date"
                    value={selectedDate}
                    min="2026-11-18"
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Time Slots Grid */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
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
                            ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20 scale-[1.02]'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <FaClock size={12} className={isSelected ? 'text-blue-200' : 'text-slate-400'} />
                        <span>{slot}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected slot indicator */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
                <FaCheckCircle className="text-emerald-500" />
                <span>
                  Technician scheduled for: <strong>{selectedDate}</strong> at <strong>{selectedTime}</strong>.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5"
              >
                <FaArrowLeft size={11} />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleContinueFromStep2}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all flex items-center gap-2"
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
              <h2 className="text-xl font-bold text-slate-900">Step 3: Service Address & Contact</h2>
              <p className="text-xs text-slate-500 mt-1">Provide the exact location where repair work will be done.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={addressForm.fullName}
                  onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                  placeholder="Antony George"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={addressForm.phone}
                  onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                  placeholder="+91 98765 11223"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Flat / House / Building</label>
                <input
                  type="text"
                  required
                  value={addressForm.house}
                  onChange={(e) => setAddressForm({ ...addressForm, house: e.target.value })}
                  placeholder="e.g. Flat 402, Green Valley Apts"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Street / Landmark</label>
                <input
                  type="text"
                  required
                  value={addressForm.street}
                  onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                  placeholder="Kakkanad Infopark Road"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  required
                  value={addressForm.city}
                  onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                  placeholder="Kochi"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Pincode</label>
                <input
                  type="text"
                  required
                  value={addressForm.pincode}
                  onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                  placeholder="682030"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1 text-xs sm:text-sm">
                Additional Notes / Instructions for Fixer (Optional)
              </label>
              <textarea
                rows={3}
                value={addressForm.notes}
                onChange={(e) => setAddressForm({ ...addressForm, notes: e.target.value })}
                placeholder="e.g. Please check the kitchen sink leakage under the counter."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50 text-xs sm:text-sm"
              ></textarea>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5"
              >
                <FaArrowLeft size={11} />
                <span>Back</span>
              </button>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all flex items-center gap-2"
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
              <h2 className="text-xl font-bold text-slate-900">Step 4: Booking Summary</h2>
              <p className="text-xs text-slate-500 mt-1">Verify details before proceeding to payment selection.</p>
            </div>

            <div className="border border-slate-200 rounded-2xl p-6 space-y-5 bg-slate-50/40">
              {/* Service & Provider */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-slate-200">
                <div>
                  <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">Service</span>
                  <p className="text-base font-bold text-slate-900 mt-0.5">{draft.serviceName}</p>
                  <p className="text-xs text-slate-500">{draft.category}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">Assigned Provider</span>
                  <p className="text-base font-bold text-slate-900 mt-0.5">{draft.providerName}</p>
                  <p className="text-xs text-blue-600 font-medium">{draft.providerPhone}</p>
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-slate-200">
                <div>
                  <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">Date</span>
                  <p className="text-base font-bold text-slate-900 mt-0.5">{draft.date || selectedDate}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">Time Slot</span>
                  <p className="text-base font-bold text-slate-900 mt-0.5">{draft.time || selectedTime}</p>
                </div>
              </div>

              {/* Address */}
              <div className="pb-5 border-b border-slate-200">
                <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider block">Service Address</span>
                <p className="text-sm font-semibold text-slate-800 mt-1">
                  {draft.address?.fullName} ({draft.address?.phone})
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {draft.address?.house}, {draft.address?.street}, {draft.address?.city} - {draft.address?.pincode}
                </p>
                {draft.address?.notes && (
                  <p className="text-xs text-slate-500 mt-1.5 italic bg-white p-2.5 rounded-lg border border-slate-200">
                    "{draft.address?.notes}"
                  </p>
                )}
              </div>

              {/* Price Calculation breakdown */}
              <div className="space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Service Charge:</span>
                  <span className="font-semibold text-slate-900">₹{draft.serviceCharge}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Platform Fee:</span>
                  <span className="font-semibold text-slate-900">₹{draft.platformFee || 49}</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-slate-900 pt-3 border-t border-slate-200">
                  <span>Total Amount:</span>
                  <span className="text-blue-600">₹{draft.serviceCharge + (draft.platformFee || 49)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5"
              >
                <FaArrowLeft size={11} />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleProceedToPayment}
                className="px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all flex items-center gap-2"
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
