import React from 'react';
import { Link } from 'react-router-dom';
import { FaWrench, FaShieldAlt, FaPhoneAlt, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Col */}
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <FaWrench size={14} />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                FIX<span className="text-blue-500">ORA</span>
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Find. Book. Fix. An online platform that connects customers who need home services with professional service providers.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Services</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/services" className="hover:text-white transition-colors">Plumbing</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Electrical Work</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Cleaning</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Carpentry</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">AC Repair</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Painting</Link></li>
            </ul>
          </div>

          {/* Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Platform</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Services</Link></li>
              <li><Link to="/providers" className="hover:text-white transition-colors">Providers</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Contact</h4>
            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <FaEnvelope className="text-blue-500 shrink-0" />
                <span>support@fixora.com</span>
              </div>
              <div className="flex items-center gap-2">
                <FaPhoneAlt className="text-blue-500 shrink-0" />
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-start gap-2">
                <FaMapMarkerAlt className="text-blue-500 shrink-0 mt-0.5" />
                <span>Kochi, Kerala, India</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} FIXORA. All rights reserved.</p>
          <p>Find. Book. Fix.</p>
        </div>
      </div>
    </footer>
  );
}
