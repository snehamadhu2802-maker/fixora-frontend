import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../api/api.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import {
  FaSyncAlt,
  FaExclamationCircle,
  FaUsers,
  FaUserTie,
  FaTools,
  FaCalendarCheck,
  FaMoneyBillWave,
  FaReceipt,
  FaClock,
} from 'react-icons/fa';

export default function AdminDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminAPI.getDashboard();
      if (response?.success) {
        setDashboardData(response);
      } else {
        throw new Error(response?.message || 'Failed to load dashboard data.');
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await adminAPI.getDashboard();
        if (active) {
          if (response?.success) {
            setDashboardData(response);
          } else {
            setError(response?.message || 'Failed to load dashboard data.');
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to connect to server. Please try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, []);

  const stats = dashboardData?.stats || {};
  const recentBookings = dashboardData?.recentBookings || [];
  const recentPayments = dashboardData?.recentPayments || [];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">
            Control Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] mt-1">
            Admin Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-[#77746F] mt-1">
            Overview of customers, providers, services, bookings, and payments.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E8E6E0] text-xs font-semibold text-[#77746F] bg-white hover:bg-[#FAF9F6] hover:text-[#252525] transition-colors disabled:opacity-50 shadow-xs"
            title="Refresh dashboard stats"
          >
            <FaSyncAlt className={loading ? 'animate-spin text-[#748873]' : 'text-[#77746F]'} />
            <span>Refresh</span>
          </button>

          <Link
            to="/admin/payments"
            className="px-4 py-2 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-semibold text-xs sm:text-sm transition-colors shadow-xs"
          >
            Manage Payments
          </Link>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-[#FBF2F2] border border-[#EFCFCF] text-[#9E3D3D] flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <FaExclamationCircle className="text-[#9E3D3D] shrink-0 text-base" />
            <span className="text-xs font-medium">{error}</span>
          </div>
          <button
            onClick={fetchDashboard}
            className="px-3 py-1.5 rounded-lg bg-[#9E3D3D] hover:bg-[#833030] text-white text-xs font-bold transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Indicator */}
      {loading && !dashboardData && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-12 text-center shadow-xs">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#748873] border-t-transparent mb-3"></div>
          <p className="text-xs text-[#77746F] font-medium">Loading real dashboard data...</p>
        </div>
      )}

      {/* Main Content */}
      {dashboardData && (
        <>
          {/* 5 Core Metrics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
            <Link
              to="/admin/customers"
              className="bg-white p-4 rounded-2xl border border-[#E8E6E0] space-y-1 hover:border-[#748873]/40 transition-colors shadow-xs group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#77746F]">Total Customers</span>
                <FaUsers className="text-[#77746F] group-hover:text-[#748873] transition-colors text-sm" />
              </div>
              <p className="text-2xl font-black text-[#252525]">
                {stats.totalCustomers ?? 0}
              </p>
            </Link>

            <Link
              to="/admin/providers"
              className="bg-white p-4 rounded-2xl border border-[#E8E6E0] space-y-1 hover:border-[#748873]/40 transition-colors shadow-xs group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#77746F]">Total Providers</span>
                <FaUserTie className="text-[#77746F] group-hover:text-[#748873] transition-colors text-sm" />
              </div>
              <p className="text-2xl font-black text-[#252525]">
                {stats.totalProviders ?? 0}
              </p>
              {stats.pendingProviders > 0 && (
                <span className="text-[10px] text-[#8C6420] font-medium block">
                  {stats.pendingProviders} pending approval
                </span>
              )}
            </Link>

            <Link
              to="/admin/services"
              className="bg-white p-4 rounded-2xl border border-[#E8E6E0] space-y-1 hover:border-[#748873]/40 transition-colors shadow-xs group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#77746F]">Total Services</span>
                <FaTools className="text-[#77746F] group-hover:text-[#748873] transition-colors text-sm" />
              </div>
              <p className="text-2xl font-black text-[#252525]">
                {stats.totalServices ?? 0}
              </p>
            </Link>

            <Link
              to="/admin/bookings"
              className="bg-white p-4 rounded-2xl border border-[#E8E6E0] space-y-1 hover:border-[#748873]/40 transition-colors shadow-xs group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#77746F]">Total Bookings</span>
                <FaCalendarCheck className="text-[#77746F] group-hover:text-[#748873] transition-colors text-sm" />
              </div>
              <p className="text-2xl font-black text-[#748873]">
                {stats.totalBookings ?? 0}
              </p>
            </Link>

            <Link
              to="/admin/payments"
              className="col-span-2 lg:col-span-1 bg-white p-4 rounded-2xl border border-[#E8E6E0] space-y-1 hover:border-[#748873]/40 transition-colors shadow-xs group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#77746F]">Total Payments</span>
                <FaReceipt className="text-[#77746F] group-hover:text-[#4F7355] transition-colors text-sm" />
              </div>
              <p className="text-2xl font-black text-[#4F7355]">
                {stats.totalPayments ?? 0}
              </p>
            </Link>
          </div>

          {/* Booking Pipeline & Financial Summary Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Revenue Collected */}
            <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#77746F] uppercase tracking-wider">
                  Total Collected
                </span>
                <div className="w-8 h-8 rounded-full bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7] flex items-center justify-center text-sm">
                  <FaMoneyBillWave />
                </div>
              </div>
              <div className="text-2xl font-black text-[#252525] mt-2">
                ₹{(stats.paidPaymentAmount || 0).toLocaleString()}
              </div>
              <p className="text-[11px] text-[#77746F] mt-1">
                {stats.paidPaymentCount || 0} completed payments confirmed
              </p>
            </div>

            {/* Pending Collection */}
            <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#77746F] uppercase tracking-wider">
                  Pending Collection
                </span>
                <div className="w-8 h-8 rounded-full bg-[#FAF6EE] text-[#8C6420] border border-[#EADBCA] flex items-center justify-center text-sm">
                  <FaClock />
                </div>
              </div>
              <div className="text-2xl font-black text-[#252525] mt-2">
                ₹{(stats.pendingPaymentAmount || 0).toLocaleString()}
              </div>
              <p className="text-[11px] text-[#77746F] mt-1">
                {stats.pendingPaymentCount || 0} awaiting service or payment confirmation
              </p>
            </div>

            {/* Booking Status Breakdown */}
            <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 shadow-xs space-y-2">
              <span className="text-xs font-bold text-[#77746F] uppercase tracking-wider">
                Booking Status Pipeline
              </span>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="bg-[#FAF9F6] p-2 rounded-xl border border-[#E8E6E0]">
                  <span className="text-[10px] text-[#77746F] font-medium block">Pending</span>
                  <span className="text-sm font-bold text-[#252525]">{stats.pendingBookings || 0}</span>
                </div>
                <div className="bg-[#F1F4F0] p-2 rounded-xl border border-[#E8E6E0]">
                  <span className="text-[10px] text-[#748873] font-medium block">Confirmed</span>
                  <span className="text-sm font-bold text-[#748873]">{stats.confirmedBookings || 0}</span>
                </div>
                <div className="bg-[#FAF6EE] p-2 rounded-xl border border-[#EADBCA]">
                  <span className="text-[10px] text-[#8C6420] font-medium block">In Progress</span>
                  <span className="text-sm font-bold text-[#8C6420]">{stats.inProgressBookings || 0}</span>
                </div>
                <div className="bg-[#F0F6F2] p-2 rounded-xl border border-[#C2DBC7]">
                  <span className="text-[10px] text-[#4F7355] font-medium block">Completed</span>
                  <span className="text-sm font-bold text-[#4F7355]">{stats.completedBookings || 0}</span>
                </div>
                <div className="bg-[#FBF2F2] p-2 rounded-xl border border-[#EFCFCF]">
                  <span className="text-[10px] text-[#9E3D3D] font-medium block">Cancelled</span>
                  <span className="text-sm font-bold text-[#9E3D3D]">{stats.cancelledBookings || 0}</span>
                </div>
                <div className="bg-[#FAF9F6] p-2 rounded-xl border border-[#E8E6E0]">
                  <span className="text-[10px] text-[#77746F] font-medium block">Rejected</span>
                  <span className="text-sm font-bold text-[#252525]">{stats.rejectedBookings || 0}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tables Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Payments */}
            <div className="bg-white rounded-2xl border border-[#E8E6E0] p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[#252525]">Recent Payments</h2>
                  <p className="text-[11px] text-[#77746F]">Latest platform payment records</p>
                </div>
                <Link
                  to="/admin/payments"
                  className="text-xs font-semibold text-[#748873] hover:text-[#5E705D] transition-colors"
                >
                  View All
                </Link>
              </div>

              {recentPayments.length === 0 ? (
                <div className="py-8 text-center text-[#77746F] text-xs">
                  No payment records found in database.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E8E6E0] text-[#77746F] font-semibold uppercase text-[10px]">
                        <th className="pb-2">Payment ID</th>
                        <th className="pb-2">Customer</th>
                        <th className="pb-2">Amount</th>
                        <th className="pb-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E6E0]">
                      {recentPayments.map((p) => (
                        <tr key={p._id || p.paymentId} className="hover:bg-[#FAF9F6] transition-colors">
                          <td className="py-2.5 font-mono font-bold text-[#252525]" title={p.fullPaymentId || p.paymentId}>
                            {p.paymentId}
                          </td>
                          <td className="py-2.5 font-medium text-[#252525]">{p.customer}</td>
                          <td className="py-2.5 font-bold text-[#252525]">₹{p.amount}</td>
                          <td className="py-2.5">
                            <StatusBadge status={p.paymentStatus} type="payment" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Recent Bookings */}
            <div className="bg-white rounded-2xl border border-[#E8E6E0] p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[#252525]">Recent Bookings</h2>
                  <p className="text-[11px] text-[#77746F]">Latest customer appointments</p>
                </div>
                <Link
                  to="/admin/bookings"
                  className="text-xs font-semibold text-[#748873] hover:text-[#5E705D] transition-colors"
                >
                  View All
                </Link>
              </div>

              {recentBookings.length === 0 ? (
                <div className="py-8 text-center text-[#77746F] text-xs">
                  No bookings found in database.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E8E6E0] text-[#77746F] font-semibold uppercase text-[10px]">
                        <th className="pb-2">Booking ID</th>
                        <th className="pb-2">Service</th>
                        <th className="pb-2">Provider</th>
                        <th className="pb-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E6E0]">
                      {recentBookings.map((b) => (
                        <tr key={b._id || b.id} className="hover:bg-[#FAF9F6] transition-colors">
                          <td className="py-2.5 font-mono font-bold text-[#252525]" title={b._id}>
                            {b.id}
                          </td>
                          <td className="py-2.5 font-medium text-[#252525]">{b.serviceName}</td>
                          <td className="py-2.5 text-[#77746F]">{b.providerName}</td>
                          <td className="py-2.5">
                            <StatusBadge status={b.bookingStatus} type="booking" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
