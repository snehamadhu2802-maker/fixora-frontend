
import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../redux/slices/authSlice.js";
import {
  FaWrench, FaBars, FaTimes, FaUserCircle, FaSignOutAlt,
  FaCalendarAlt, FaTachometerAlt, FaTools, FaCreditCard,
  FaShieldAlt, FaChevronDown, FaUsers, FaStar, FaCog
} from "react-icons/fa";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, role, isAuthenticated } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  };

  const handleLogout = () => {
    dispatch(logout());
    closeMenus();
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? "text-blue-600 font-semibold" : "text-slate-600 hover:text-blue-600"
    }`;

  const dashboardPath = role === "admin"
    ? "/admin/dashboard"
    : role === "provider"
      ? "/provider/dashboard"
      : "/customer/dashboard";

  const publicLinks = [
    { to: "/", label: "Home" },
    { to: "/services", label: "Services" },
    { to: "/providers", label: "Providers" },
    { to: "/about", label: "About" },
    { to: "/contact", label: "Contact" }
  ];

  const roleLinks = {
    customer: [
      { to: "/customer/dashboard", label: "Dashboard", icon: FaTachometerAlt },
      { to: "/customer/bookings", label: "My Bookings", icon: FaCalendarAlt },
      { to: "/customer/profile", label: "My Profile", icon: FaUserCircle }
    ],
    provider: [
      { to: "/provider/dashboard", label: "Dashboard", icon: FaTachometerAlt },
      { to: "/provider/bookings", label: "My Jobs", icon: FaCalendarAlt },
      { to: "/provider/services", label: "My Services", icon: FaTools },
      { to: "/provider/profile", label: "My Profile", icon: FaUserCircle }
    ],
    admin: [
      { to: "/admin/dashboard", label: "Dashboard", icon: FaShieldAlt },
      { to: "/admin/customers", label: "Customers", icon: FaUsers },
      { to: "/admin/providers", label: "Providers", icon: FaUserCircle },
      { to: "/admin/services", label: "Services", icon: FaTools },
      { to: "/admin/bookings", label: "Bookings", icon: FaCalendarAlt },
      { to: "/admin/payments", label: "Payments", icon: FaCreditCard },
      { to: "/admin/reviews", label: "Reviews", icon: FaStar }
    ]
  };

  const currentLinks = roleLinks[role] || [];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" onClick={closeMenus} className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white">
            <FaWrench size={16} />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            FIX<span className="text-blue-600">ORA</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          {!isAuthenticated ? (
            publicLinks.map(item => (
              <NavLink key={item.to} to={item.to} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))
          ) : (
            currentLinks.map(item => (
              <NavLink key={item.to} to={item.to} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && user ? (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50"
                >
                  <img
                    src={user.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"}
                    alt={user.name || "User"}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                  <span className="text-left text-xs">
                    <span className="font-semibold text-slate-800 block max-w-[110px] truncate">
                      {user.name}
                    </span>
                    <span className="text-slate-500 capitalize">{role}</span>
                  </span>
                  <FaChevronDown size={10} className="text-slate-400" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs text-slate-400">Signed in as</p>
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {user.email}
                      </p>
                      <p className="text-xs text-blue-600 capitalize mt-1">{role}</p>
                    </div>
                    {currentLinks.map(item => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={closeMenus}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <Icon className="text-slate-400" />
                          {item.label}
                        </Link>
                      );
                    })}
                    <div className="border-t border-slate-100 my-1" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50"
                    >
                      <FaSignOutAlt /> Sign Out
                    </button>
                  </div>
                )}
              </div>
              {role === "customer" && (
                <Link to="/booking" className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800">
                  Book Service
                </Link>
              )}
            </>
          ) : (
            <>
              <Link to="/login" className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-blue-600">
                Login
              </Link>
              <Link to="/register" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-slate-600 rounded-lg hover:bg-slate-100"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 py-4 space-y-2">
          {!isAuthenticated ? (
            <>
              {publicLinks.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={closeMenus}
                  className={({ isActive }) =>
                    `block px-3 py-2.5 rounded-lg text-sm font-medium ${
                      isActive ? "bg-blue-50 text-blue-600" : "text-slate-700 hover:bg-slate-50"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="border-t border-slate-100 pt-3 flex gap-2">
                <Link to="/login" onClick={closeMenus} className="flex-1 text-center py-2 border border-slate-200 rounded-lg text-sm">
                  Login
                </Link>
                <Link to="/register" onClick={closeMenus} className="flex-1 text-center py-2 bg-blue-600 text-white rounded-lg text-sm">
                  Get Started
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="px-3 py-2 border-b border-slate-100 mb-2">
                <p className="font-semibold text-sm text-slate-800">{user?.name}</p>
                <p className="text-xs text-blue-600 capitalize">{role}</p>
              </div>
              {currentLinks.map(item => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={closeMenus}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <Icon className="text-slate-400" />
                    {item.label}
                  </Link>
                );
              })}
              {role === "customer" && (
                <Link
                  to="/booking"
                  onClick={closeMenus}
                  className="block px-3 py-2.5 rounded-lg text-sm font-semibold bg-blue-600 text-white text-center"
                >
                  Book Service
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-rose-600 hover:bg-rose-50"
              >
                <FaSignOutAlt /> Sign Out
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
