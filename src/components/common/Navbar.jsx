
import React, { useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../redux/slices/authSlice.js";
import { getAvatarUrl } from "../../api/api.js";
import {
  FaWrench,
  FaBars,
  FaTimes,
  FaUserCircle,
  FaSignOutAlt,
  FaCalendarAlt,
  FaTachometerAlt,
  FaTools,
  FaCreditCard,
  FaShieldAlt,
  FaChevronDown,
  FaUsers,
  FaStar
} from "react-icons/fa";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const { user, role, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const isCustomer = isAuthenticated && role === "customer";
  const isDashboardRoute =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/provider") ||
    location.pathname.startsWith("/customer");

  const dashboardPath =
    role === "admin"
      ? "/admin/dashboard"
      : role === "provider"
      ? "/provider/dashboard"
      : "/customer/dashboard";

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
    `text-sm transition-all py-1.5 px-3 rounded-lg ${
      isActive
        ? "text-[#748873] bg-[#F1F4F0] font-semibold"
        : "text-[#77746F] hover:text-[#252525] hover:bg-[#F3F1EC] font-medium"
    }`;

  const publicLinks = [
    { to: "/", label: "Home" },
    { to: "/services", label: "Services" },
    { to: "/about", label: "About" },
    { to: "/contact", label: "Contact" }
  ];

  const roleLinks = {
    customer: [
      {
        to: "/customer/dashboard",
        label: "Dashboard",
        icon: FaTachometerAlt
      },
      {
        to: "/services",
        label: "Services",
        icon: FaTools
      },
      {
        to: "/customer/bookings",
        label: "My Bookings",
        icon: FaCalendarAlt
      },
      {
        to: "/customer/profile",
        label: "My Profile",
        icon: FaUserCircle
      }
    ],

    provider: [
      {
        to: "/provider/dashboard",
        label: "Dashboard",
        icon: FaTachometerAlt
      },
      {
        to: "/provider/bookings",
        label: "My Jobs",
        icon: FaCalendarAlt
      },
      {
        to: "/provider/services",
        label: "My Services",
        icon: FaTools
      },
      {
        to: "/provider/reviews",
        label: "Reviews",
        icon: FaStar
      },
      {
        to: "/provider/profile",
        label: "My Profile",
        icon: FaUserCircle
      }
    ],

    admin: [
      {
        to: "/admin/dashboard",
        label: "Dashboard",
        icon: FaShieldAlt
      },
      {
        to: "/admin/customers",
        label: "Customers",
        icon: FaUsers
      },
      {
        to: "/admin/providers",
        label: "Providers",
        icon: FaUserCircle
      },
      {
        to: "/admin/services",
        label: "Services",
        icon: FaTools
      },
      {
        to: "/admin/bookings",
        label: "Bookings",
        icon: FaCalendarAlt
      },
      {
        to: "/admin/payments",
        label: "Payments",
        icon: FaCreditCard
      },
      {
        to: "/admin/reviews",
        label: "Reviews",
        icon: FaStar
      }
    ]
  };

  const currentLinks = roleLinks[role] || [];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E8E6E0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" onClick={closeMenus} className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-[#748873] flex items-center justify-center text-white shadow-xs group-hover:bg-[#5E705D] transition-colors">
            <FaWrench size={15} />
          </div>

          <span className="text-xl font-bold tracking-tight text-[#252525]">
            FIX<span className="text-[#748873]">ORA</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5">
          {isAuthenticated && role && roleLinks[role] ? (
            roleLinks[role].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={
                  item.to === "/customer/dashboard" ||
                  item.to === "/services" ||
                  item.to === "/provider/dashboard" ||
                  item.to === "/admin/dashboard"
                }
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))
          ) : (
            publicLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))
          )}
        </nav>

        {/* Desktop User Menu */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-[#E8E6E0] hover:bg-[#F3F1EC] transition-colors"
              >
                {user.avatar ? (
                  <img
                    src={getAvatarUrl(user.avatar)}
                    alt={user.name || "User"}
                    className="w-7 h-7 rounded-full object-cover ring-1 ring-[#E8E6E0]"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      if (e.currentTarget.nextElementSibling) {
                        e.currentTarget.nextElementSibling.style.display = "flex";
                      }
                    }}
                  />
                ) : null}
                <div
                  className={`w-7 h-7 rounded-full bg-[#F1F4F0] text-[#748873] items-center justify-center font-bold text-xs ${
                    user.avatar ? "hidden" : "flex"
                  }`}
                >
                  {user.name?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <span className="text-left text-xs">
                  <span className="font-semibold text-[#252525] block max-w-[120px] truncate">
                    {user.name}
                  </span>
                  <span className="text-[#77746F] capitalize">
                    {role}
                  </span>
                </span>

                <FaChevronDown size={10} className="text-[#77746F]" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-lg border border-[#E8E6E0] py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-[#E8E6E0]/60 flex items-center gap-3">
                    {user.avatar ? (
                      <img
                        src={getAvatarUrl(user.avatar)}
                        alt={user.name || "User"}
                        className="w-9 h-9 rounded-full object-cover ring-1 ring-[#E8E6E0]"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          if (e.currentTarget.nextElementSibling) {
                            e.currentTarget.nextElementSibling.style.display = "flex";
                          }
                        }}
                      />
                    ) : null}
                    <div
                      className={`w-9 h-9 rounded-full bg-[#F1F4F0] text-[#748873] items-center justify-center font-bold text-sm shrink-0 ${
                        user.avatar ? "hidden" : "flex"
                      }`}
                    >
                      {user.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#252525] truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-[#77746F] truncate">
                        {user.email}
                      </p>
                      <p className="text-[11px] font-semibold text-[#748873] capitalize">
                        {role}
                      </p>
                    </div>
                  </div>

                  {(isCustomer ? roleLinks.customer : currentLinks).map((item) => {
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={closeMenus}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#252525] hover:bg-[#F3F1EC] transition-colors"
                      >
                        <Icon className="text-[#77746F]" />
                        {item.label}
                      </Link>
                    );
                  })}

                  <div className="border-t border-[#E8E6E0]/60 my-1" />

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#9E3D3D] hover:bg-[#FBF2F2] transition-colors"
                  >
                    <FaSignOutAlt /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-[#252525] hover:text-[#748873] transition-colors"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="px-4 py-2 text-sm font-medium text-white bg-[#748873] hover:bg-[#5E705D] rounded-xl shadow-xs transition-colors"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-[#252525] rounded-xl hover:bg-[#F3F1EC] transition-colors"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-[#E8E6E0] px-4 py-4 space-y-2">
          {isAuthenticated && user ? (
            <>
              <div className="px-3 py-2 border-b border-[#E8E6E0]/60 mb-2 flex items-center gap-3">
                {user.avatar ? (
                  <img
                    src={getAvatarUrl(user.avatar)}
                    alt={user.name || "User"}
                    className="w-9 h-9 rounded-full object-cover ring-1 ring-[#E8E6E0]"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      if (e.currentTarget.nextElementSibling) {
                        e.currentTarget.nextElementSibling.style.display = "flex";
                      }
                    }}
                  />
                ) : null}
                <div
                  className={`w-9 h-9 rounded-full bg-[#F1F4F0] text-[#748873] items-center justify-center font-bold text-sm shrink-0 ${
                    user.avatar ? "hidden" : "flex"
                  }`}
                >
                  {user.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#252525] truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-[#77746F] truncate">
                    {user.email}
                  </p>
                  <p className="text-[11px] font-semibold text-[#748873] capitalize">
                    {role}
                  </p>
                </div>
              </div>

              {(roleLinks[role] || []).map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={
                      item.to === "/customer/dashboard" ||
                      item.to === "/services" ||
                      item.to === "/provider/dashboard" ||
                      item.to === "/admin/dashboard"
                    }
                    onClick={closeMenus}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-[#F1F4F0] text-[#748873] font-semibold"
                          : "text-[#252525] hover:bg-[#F3F1EC]"
                      }`
                    }
                  >
                    <Icon className="text-[#77746F]" />
                    {item.label}
                  </NavLink>
                );
              })}

              <div className="border-t border-[#E8E6E0]/60 pt-2 mt-2">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#9E3D3D] hover:bg-[#FBF2F2] font-medium transition-colors"
                >
                  <FaSignOutAlt /> Sign Out
                </button>
              </div>
            </>
          ) : (
            <>
              {publicLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={closeMenus}
                  className={({ isActive }) =>
                    `block px-3 py-2.5 rounded-xl text-sm font-medium ${
                      isActive
                        ? "bg-[#F1F4F0] text-[#748873] font-semibold"
                        : "text-[#252525] hover:bg-[#F3F1EC]"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              {isAuthenticated ? (
                <>
                  <Link
                    to={dashboardPath}
                    onClick={closeMenus}
                    className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#748873] bg-[#F1F4F0]"
                  >
                    Go to {role ? `${role.charAt(0).toUpperCase() + role.slice(1)} ` : ""}Dashboard
                  </Link>

                  <div className="border-t border-[#E8E6E0]/60 pt-2">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-[#9E3D3D] hover:bg-[#FBF2F2]"
                    >
                      <FaSignOutAlt /> Sign Out
                    </button>
                  </div>
                </>
              ) : (
                <div className="border-t border-[#E8E6E0]/60 pt-3 flex gap-2">
                  <Link
                    to="/login"
                    onClick={closeMenus}
                    className="flex-1 text-center py-2 border border-[#E8E6E0] rounded-xl text-sm text-[#252525] font-medium hover:bg-[#F3F1EC]"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenus}
                    className="flex-1 text-center py-2 bg-[#748873] hover:bg-[#5E705D] text-white rounded-xl text-sm font-medium transition-colors shadow-xs"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </header>
  );
}
