import React from 'react';
import { Link } from 'react-router-dom';
import { FaWrench, FaShieldAlt, FaUsers, FaCheckCircle } from 'react-icons/fa';

export default function About() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Intro Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">About Platform</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Find. Book. Fix.
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          FIXORA is an online platform that connects customers who need home services with professional service providers. Customers can easily find plumbers, electricians, cleaners, carpenters, and technicians without searching through local contacts or uncertain recommendations.
        </p>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-lg">
            <FaWrench />
          </div>
          <h3 className="text-base font-bold text-slate-900">Verified Professionals</h3>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Connect with skilled professionals who specialize in plumbing, electrical work, cleaning, carpentry, painting, and AC repair.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-lg">
            <FaShieldAlt />
          </div>
          <h3 className="text-base font-bold text-slate-900">Transparent Pricing</h3>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Upfront service prices with no hidden charges. Check starting prices and fees before confirming your booking.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-lg">
            <FaUsers />
          </div>
          <h3 className="text-base font-bold text-slate-900">Three Complete Modules</h3>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Dedicated interfaces for Customers to book, Service Providers to manage jobs, and Admins to manage the platform.
          </p>
        </div>
      </div>

      {/* Three Modules Breakdown */}
      <div className="bg-white rounded-xl border border-slate-200 p-8 space-y-6">
        <h2 className="text-xl font-bold text-slate-900">Platform Modules</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm text-slate-600">
          <div className="p-4 rounded-lg bg-slate-50 space-y-2">
            <h4 className="font-bold text-slate-900">1. Customer</h4>
            <p>Search services, compare providers, select date and time slots, enter address, choose payment methods, and track booking status.</p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 space-y-2">
            <h4 className="font-bold text-slate-900">2. Service Provider</h4>
            <p>Manage profile, add and edit service catalog, view incoming requests, accept or reject jobs, and mark jobs as completed.</p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 space-y-2">
            <h4 className="font-bold text-slate-900">3. Admin</h4>
            <p>Manage platform services, oversee customer and provider accounts, approve technicians, and monitor payments.</p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center space-y-3 pt-2">
        <h2 className="text-xl font-bold text-slate-900">Ready to get started?</h2>
        <div className="flex justify-center gap-3">
          <Link
            to="/services"
            className="px-5 py-2.5 rounded-lg bg-blue-600 text-white font-medium text-sm hover:bg-blue-700"
          >
            Explore Services
          </Link>
          <Link
            to="/contact"
            className="px-5 py-2.5 rounded-lg bg-slate-100 text-slate-700 font-medium text-sm hover:bg-slate-200"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
