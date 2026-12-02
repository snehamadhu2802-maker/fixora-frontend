import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout.jsx';
import DashboardLayout from './components/layout/DashboardLayout.jsx';

// Public pages
import Home from './pages/public/Home.jsx';
import Services from './pages/public/Services.jsx';
import ServiceDetail from './pages/public/ServiceDetail.jsx';
import Providers from './pages/public/Providers.jsx';
import ProviderDetail from './pages/public/ProviderDetail.jsx';
import About from './pages/public/About.jsx';
import Contact from './pages/public/Contact.jsx';

// Auth pages
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import ForgotPassword from './pages/auth/ForgotPassword.jsx';

// Booking & Payment
import BookingFlow from './pages/booking/BookingFlow.jsx';
import PaymentPage from './pages/booking/PaymentPage.jsx';
import PaymentSuccess from './pages/booking/PaymentSuccess.jsx';
import PaymentFailed from './pages/booking/PaymentFailed.jsx';

// Customer pages
import CustomerDashboard from './pages/customer/CustomerDashboard.jsx';
import CustomerBookings from './pages/customer/CustomerBookings.jsx';
import BookingDetail from './pages/customer/BookingDetail.jsx';
import CustomerProfile from './pages/customer/CustomerProfile.jsx';

// Provider pages
import ProviderDashboard from './pages/provider/ProviderDashboard.jsx';
import ProviderServices from './pages/provider/ProviderServices.jsx';
import ProviderBookings from './pages/provider/ProviderBookings.jsx';
import ProviderReviews from './pages/provider/ProviderReviews.jsx';
import ProviderProfile from './pages/provider/ProviderProfile.jsx';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminCustomers from './pages/admin/AdminCustomers.jsx';
import AdminProviders from './pages/admin/AdminProviders.jsx';
import AdminServices from './pages/admin/AdminServices.jsx';
import AdminBookings from './pages/admin/AdminBookings.jsx';
import AdminPayments from './pages/admin/AdminPayments.jsx';
import AdminReviews from './pages/admin/AdminReviews.jsx';

// Scroll to top helper on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Public Website Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:id" element={<ServiceDetail />} />
          <Route path="/providers" element={<Providers />} />
          <Route path="/providers/:id" element={<ProviderDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Booking & Payment Flows */}
          <Route path="/booking" element={<BookingFlow />} />
          <Route path="/booking/payment" element={<PaymentPage />} />
          <Route path="/payment/success" element={<PaymentSuccess />} />
          <Route path="/payment/failed" element={<PaymentFailed />} />

        </Route>

        {/* Customer Portal (Protected/Dashboard Layout) */}
        <Route path="/customer" element={<DashboardLayout />}>
          <Route path="dashboard" element={<CustomerDashboard />} />
          <Route path="bookings" element={<CustomerBookings />} />
          <Route path="bookings/:id" element={<BookingDetail />} />
          <Route path="profile" element={<CustomerProfile />} />
        </Route>

        {/* Provider Portal */}
        <Route path="/provider" element={<DashboardLayout />}>
          <Route path="dashboard" element={<ProviderDashboard />} />
          <Route path="services" element={<ProviderServices />} />
          <Route path="bookings" element={<ProviderBookings />} />
          <Route path="reviews" element={<ProviderReviews />} />
          <Route path="profile" element={<ProviderProfile />} />
        </Route>

        {/* Admin Portal */}
        <Route path="/admin" element={<DashboardLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="providers" element={<AdminProviders />} />
          <Route path="services" element={<AdminServices />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="reviews" element={<AdminReviews />} />
        </Route>

        {/* Fallback to Home */}
        <Route path="*" element={<PublicLayout />}>
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
