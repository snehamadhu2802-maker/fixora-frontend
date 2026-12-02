
import React, { useState, useEffect } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../redux/slices/authSlice.js";
import { getAvatarUrl } from "../../api/api.js";
import Navbar from "../common/Navbar.jsx";
import NotificationToast from "../common/NotificationToast.jsx";

import {
  FaTachometerAlt,
  FaCalendarAlt,
  FaTools,
  FaCreditCard,
  FaUsers,
  FaUserTie,
  FaStar,
  FaUserCircle,
  FaSignOutAlt,
  FaBars,
  FaTimes,
} from "react-icons/fa";

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { user, role } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Redirect unauthenticated visitors attempting to access portal routes
    if (!user) {
      const targetRole = location.pathname.startsWith("/admin")
        ? "admin"
        : location.pathname.startsWith("/provider")
        ? "provider"
        : "customer";
      navigate(`/login?role=${targetRole}`, { replace: true });
      return;
    }

    // Guard provider portal: Pending or unapproved providers must not access provider dashboard
    if (location.pathname.startsWith("/provider")) {
      if (user.role !== "provider") {
        navigate("/login?role=provider", { replace: true });
        return;
      }

      const isApproved =
        user.isApproved === true &&
        (!user.approvalStatus || user.approvalStatus === "approved");

      if (!isApproved) {
        dispatch(logout());
        navigate("/login?role=provider", {
          replace: true,
          state: {
            error:
              user.approvalStatus === "rejected"
                ? user.rejectionReason
                  ? `Application rejected: ${user.rejectionReason}`
                  : "Your provider application was rejected by administrator."
                : "Registration successful. Your account is waiting for admin approval.",
          },
        });
      }
    }
  }, [user, location.pathname, navigate, dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  const customerLinks = [
    { to: "/customer/dashboard", label: "Dashboard", icon: <FaTachometerAlt /> },
    { to: "/services", label: "Services", icon: <FaTools /> },
    { to: "/customer/bookings", label: "My Bookings", icon: <FaCalendarAlt /> },
    { to: "/customer/profile", label: "My Profile", icon: <FaUserCircle /> },
  ];

  const providerLinks = [
    { to: "/provider/dashboard", label: "Dashboard", icon: <FaTachometerAlt /> },
    { to: "/provider/bookings", label: "Booking Requests", icon: <FaCalendarAlt /> },
    { to: "/provider/services", label: "My Services", icon: <FaTools /> },
    { to: "/provider/reviews", label: "Reviews", icon: <FaStar /> },
    { to: "/provider/profile", label: "Profile", icon: <FaUserCircle /> },
  ];

  const adminLinks = [
    { to: "/admin/dashboard", label: "Dashboard", icon: <FaTachometerAlt /> },
    { to: "/admin/payments", label: "Payments", icon: <FaCreditCard /> },
    { to: "/admin/bookings", label: "Bookings", icon: <FaCalendarAlt /> },
    { to: "/admin/customers", label: "Customers", icon: <FaUsers /> },
    { to: "/admin/providers", label: "Providers", icon: <FaUserTie /> },
    { to: "/admin/services", label: "Services", icon: <FaTools /> },
    { to: "/admin/reviews", label: "Reviews", icon: <FaStar /> },
  ];

  const currentLinks =
    role === "admin"
      ? adminLinks
      : role === "provider"
      ? providerLinks
      : customerLinks;

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? "bg-[#748873] text-white shadow-xs"
        : "text-[#252525] hover:bg-[#F3F1EC] hover:text-[#748873]"
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#252525]">
      <NotificationToast />
      <Navbar />

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 top-[64px] bg-black/25 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* Fixed Sidebar */}
      <aside
        className={`fixed top-[64px] bottom-0 left-0 z-50 w-64 bg-white border-r border-[#E8E6E0] shadow-xs overflow-y-auto transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-5">

          {/* User Profile */}
          <div className="flex items-center gap-3 pb-5 border-b border-[#E8E6E0]/60">
            {user?.avatar ? (
              <img
                src={getAvatarUrl(user.avatar)}
                alt={user?.name || "User"}
                className="w-10 h-10 rounded-full object-cover ring-1 ring-[#E8E6E0]"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  if (e.currentTarget.nextElementSibling) {
                    e.currentTarget.nextElementSibling.style.display = "flex";
                  }
                }}
              />
            ) : null}
            <div
              className={`w-10 h-10 rounded-full bg-[#F1F4F0] text-[#748873] items-center justify-center font-bold text-sm ${
                user?.avatar ? "hidden" : "flex"
              }`}
            >
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="min-w-0">
              <h3 className="font-bold text-sm text-[#252525] truncate">
                {user?.name || "User"}
              </h3>
              <p className="text-xs text-[#77746F] truncate">
                {user?.email}
              </p>
              <span className="text-xs font-semibold text-[#748873] capitalize">
                {role}
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#77746F] px-3.5 mb-2.5">
              Main Menu
            </p>

            <nav className="space-y-1">
              {currentLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end
                  onClick={() => setSidebarOpen(false)}
                  className={navClass}
                >
                  <span className="text-base shrink-0">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Logout */}
          <div className="mt-8 pt-5 border-t border-[#E8E6E0]/60">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#9E3D3D] hover:bg-[#FBF2F2] transition-colors"
            >
              <FaSignOutAlt />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div
        className={`flex-1 min-w-0 transition-all duration-300 ${
          sidebarOpen ? "lg:ml-64" : "ml-0"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

          {/* Sidebar Toggle */}
          <div className="mb-6">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-[#E8E6E0] rounded-xl shadow-xs text-[#252525] hover:bg-[#F3F1EC] hover:text-[#748873] transition-colors"
            >
              {sidebarOpen ? <FaTimes size={14} /> : <FaBars size={14} />}
              <span className="text-sm font-medium">
                {sidebarOpen ? "Close Menu" : "Open Menu"}
              </span>
            </button>
          </div>

          <main>
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
