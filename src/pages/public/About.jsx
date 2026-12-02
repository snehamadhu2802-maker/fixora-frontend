import React from 'react';
import { Link } from 'react-router-dom';
import { FaWrench, FaShieldAlt, FaUsers, FaCheckCircle } from 'react-icons/fa';

export default function About() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Intro Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#748873]">About Platform</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#252525] tracking-tight">
          Find. Book. Fix.
        </h1>
        <p className="text-base text-[#77746F] leading-relaxed">
          FIXORA is an online platform that connects customers who need home services with professional service providers. Customers can easily find plumbers, electricians, cleaners, carpenters, and technicians without searching through local contacts or uncertain recommendations.
        </p>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-[#E8E6E0] space-y-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center text-lg">
            <FaWrench />
          </div>
          <h3 className="text-base font-bold text-[#252525]">Verified Professionals</h3>
          <p className="text-xs sm:text-sm text-[#77746F] leading-relaxed">
            Connect with skilled professionals who specialize in plumbing, electrical work, cleaning, carpentry, painting, and AC repair.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#E8E6E0] space-y-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center text-lg">
            <FaShieldAlt />
          </div>
          <h3 className="text-base font-bold text-[#252525]">Transparent Pricing</h3>
          <p className="text-xs sm:text-sm text-[#77746F] leading-relaxed">
            Upfront service prices with no hidden charges. Check starting prices and fees before confirming your booking.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#E8E6E0] space-y-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-[#F1F4F0] text-[#748873] flex items-center justify-center text-lg">
            <FaUsers />
          </div>
          <h3 className="text-base font-bold text-[#252525]">Three Complete Modules</h3>
          <p className="text-xs sm:text-sm text-[#77746F] leading-relaxed">
            Dedicated interfaces for Customers to book, Service Providers to manage jobs, and Admins to manage the platform.
          </p>
        </div>
      </div>

      {/* Three Modules Breakdown */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-8 space-y-6 shadow-xs">
        <h2 className="text-xl font-bold text-[#252525]">Platform Modules</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm text-[#77746F]">
          <div className="p-5 rounded-xl bg-[#FAF9F6] border border-[#E8E6E0] space-y-2">
            <h4 className="font-bold text-[#252525]">1. Customer</h4>
            <p>Search services, compare providers, select date and time slots, enter address, choose payment methods, and track booking status.</p>
          </div>

          <div className="p-5 rounded-xl bg-[#FAF9F6] border border-[#E8E6E0] space-y-2">
            <h4 className="font-bold text-[#252525]">2. Service Provider</h4>
            <p>Manage profile, add and edit service catalog, view incoming requests, accept or reject jobs, and mark jobs as completed.</p>
          </div>

          <div className="p-5 rounded-xl bg-[#FAF9F6] border border-[#E8E6E0] space-y-2">
            <h4 className="font-bold text-[#252525]">3. Admin</h4>
            <p>Manage platform services, oversee customer and provider accounts, approve technicians, and monitor payments.</p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center space-y-3 pt-2">
        <h2 className="text-xl font-bold text-[#252525]">Ready to get started?</h2>
        <div className="flex justify-center gap-3">
          <Link
            to="/services"
            className="px-5.5 py-2.5 rounded-xl bg-[#748873] text-white font-medium text-sm hover:bg-[#5E705D] transition-all shadow-xs"
          >
            Explore Services
          </Link>
          <Link
            to="/contact"
            className="px-5.5 py-2.5 rounded-xl bg-white text-[#252525] border border-[#E8E6E0] font-medium text-sm hover:bg-[#FAF9F6] transition-colors shadow-xs"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
