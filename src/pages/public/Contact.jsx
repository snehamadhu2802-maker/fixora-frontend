import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addNotification } from '../../redux/slices/authSlice.js';
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaCheckCircle, FaQuestionCircle } from 'react-icons/fa';

export default function Contact() {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: 'General Query', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    dispatch(addNotification({
      message: 'Thank you! Your message has been sent to the FIXORA support desk.',
      type: 'success'
    }));
    setForm({ name: '', email: '', phone: '', subject: 'General Query', message: '' });
  };

  const faqs = [
    {
      q: 'How does FIXORA verify service professionals?',
      a: 'All technicians undergo government ID validation, residential background checks, and trade skill certifications before approval.'
    },
    {
      q: 'Can I pay in cash after the service is completed?',
      a: 'Yes! You can choose "Cash After Service" during checkout and hand over cash directly to the professional after inspecting the completed repair.'
    },
    {
      q: 'What if the problem is not fixed properly?',
      a: 'FIXORA covers every standard booking with our 30-Day Service Guarantee. We provide a free re-visit or issue an immediate refund.'
    },
    {
      q: 'Can I cancel or reschedule my booking?',
      a: 'Yes, you can easily cancel or reschedule through your Customer Dashboard under "My Bookings" with no cancellation penalties.'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">Need Assistance?</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#252525]">We're Here to Help You</h1>
        <p className="text-sm text-[#77746F]">
          Have questions about bookings, provider onboarding, or payments? Contact our dedicated support team.
        </p>
      </div>

      {/* Contact Cards & Form Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Contact Info */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 space-y-6 shadow-xs">
            <h3 className="font-bold text-[#252525] text-base">Contact Information</h3>

            <div className="space-y-4 text-sm text-[#77746F]">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center shrink-0">
                  <FaPhoneAlt size={14} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#252525]">Phone Support</p>
                  <p className="text-xs text-[#77746F]">+91 98765 00000</p>
                  <span className="text-[11px] text-[#4F7355] font-medium">Mon - Sun (8:00 AM - 9:00 PM)</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center shrink-0">
                  <FaEnvelope size={14} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#252525]">Email Address</p>
                  <p className="text-xs text-[#77746F]">support@fixora.com</p>
                  <span className="text-[11px] text-[#77746F] font-medium">Responses within 2 business hours</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center shrink-0">
                  <FaMapMarkerAlt size={14} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#252525]">HQ Address</p>
                  <p className="text-xs text-[#77746F] leading-snug">
                    FIXORA Technologies Pvt Ltd, Infopark Phase 2, Kakkanad, Kochi, Kerala - 682030
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#F0F6F2] border border-[#C2DBC7] rounded-2xl p-6 text-xs text-[#2E4A33] space-y-2">
            <h4 className="font-bold flex items-center gap-1.5 text-[#2E4A33]">
              <FaCheckCircle className="text-[#748873]" />
              <span>Emergency Repair Helpline</span>
            </h4>
            <p className="text-[#77746F] leading-relaxed">
              Facing a critical water pipe burst or electrical short-circuit hazard? You can directly call our priority line for dispatch under 30 minutes.
            </p>
          </div>
        </div>

        {/* Right: Message Form */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 sm:p-8 shadow-xs space-y-6">
            <h3 className="font-bold text-[#252525] text-lg">Send Us a Message</h3>

            {submitted && (
              <div className="p-4 rounded-xl bg-[#F0F6F2] border border-[#C2DBC7] text-[#4F7355] text-xs flex items-center gap-2">
                <FaCheckCircle className="text-[#4F7355] text-sm" />
                <span>Your query has been logged. Our executive will reach out shortly.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[#252525] mb-1.5">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Antony George"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#252525] mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="antony@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[#252525] mb-1.5">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 11223"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#252525] mb-1.5">Subject</label>
                  <select
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525]"
                  >
                    <option value="General Query">General Query</option>
                    <option value="Booking Issue">Booking Issue</option>
                    <option value="Provider Partner Inquiry">Provider Partner Inquiry</option>
                    <option value="Payment / Refund Status">Payment / Refund Status</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#252525] mb-1.5">Your Message</label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="How can we assist you with your home service?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96] resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-medium text-sm transition-all shadow-xs"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* FAQ Accordion Section */}
      <div className="bg-[#FAF9F6] rounded-2xl p-8 border border-[#E8E6E0] space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-bold text-[#252525]">Frequently Asked Questions</h2>
          <p className="text-xs sm:text-sm text-[#77746F] mt-1">Quick answers to common questions about FIXORA.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
          {faqs.map((faq, idx) => (
            <div key={idx} className="bg-white p-5 rounded-2xl border border-[#E8E6E0] space-y-2 shadow-xs">
              <h4 className="font-bold text-[#252525] text-sm flex items-start gap-2">
                <FaQuestionCircle className="text-[#748873] shrink-0 mt-0.5" />
                <span>{faq.q}</span>
              </h4>
              <p className="text-xs text-[#77746F] leading-relaxed pl-6">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
