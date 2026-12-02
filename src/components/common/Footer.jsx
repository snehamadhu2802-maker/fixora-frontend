import React from 'react';
import { Link } from 'react-router-dom';
import { FaWrench, FaShieldAlt, FaPhoneAlt, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="bg-[#1E1D1B] text-[#A8A49D] border-t border-[#2F2C28] text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Col */}
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-xl bg-[#748873] flex items-center justify-center text-white shadow-xs group-hover:bg-[#5E705D] transition-colors">
                <FaWrench size={13} />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                FIX<span className="text-[#8FA68E]">ORA</span>
              </span>
            </Link>
            <p className="text-xs text-[#A8A49D] leading-relaxed max-w-sm">
              Find. Book. Fix. A modern platform connecting trusted home maintenance professionals with homeowners.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-[#F8F7F4] uppercase tracking-wider">Services</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/services" className="hover:text-[#F8F7F4] transition-colors">Plumbing</Link></li>
              <li><Link to="/services" className="hover:text-[#F8F7F4] transition-colors">Electrical Work</Link></li>
              <li><Link to="/services" className="hover:text-[#F8F7F4] transition-colors">Cleaning</Link></li>
              <li><Link to="/services" className="hover:text-[#F8F7F4] transition-colors">Carpentry</Link></li>
              <li><Link to="/services" className="hover:text-[#F8F7F4] transition-colors">AC Repair</Link></li>
              <li><Link to="/services" className="hover:text-[#F8F7F4] transition-colors">Painting</Link></li>
            </ul>
          </div>

          {/* Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-[#F8F7F4] uppercase tracking-wider">Platform</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/" className="hover:text-[#F8F7F4] transition-colors">Home</Link></li>
              <li><Link to="/services" className="hover:text-[#F8F7F4] transition-colors">Services</Link></li>
              <li><Link to="/providers" className="hover:text-[#F8F7F4] transition-colors">Providers</Link></li>
              <li><Link to="/about" className="hover:text-[#F8F7F4] transition-colors">About</Link></li>
              <li><Link to="/contact" className="hover:text-[#F8F7F4] transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-[#F8F7F4] uppercase tracking-wider">Contact</h4>
            <div className="space-y-2.5 text-xs text-[#A8A49D]">
              <div className="flex items-center gap-2.5">
                <FaEnvelope className="text-[#8FA68E] shrink-0" />
                <span>support@fixora.com</span>
              </div>
              <div className="flex items-center gap-2.5">
                <FaPhoneAlt className="text-[#8FA68E] shrink-0" />
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-start gap-2.5">
                <FaMapMarkerAlt className="text-[#8FA68E] shrink-0 mt-0.5" />
                <span>Kochi, Kerala, India</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-[#2F2C28] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#77746F]">
          <p>© {new Date().getFullYear()} FIXORA. All rights reserved.</p>
          <p>Find. Book. Fix.</p>
        </div>
      </div>
    </footer>
  );
}
