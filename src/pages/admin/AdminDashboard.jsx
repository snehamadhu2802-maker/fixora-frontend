import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import StatusBadge from '../../components/common/StatusBadge.jsx';

export default function AdminDashboard() {
  const bookings = useSelector(state => state.bookings.bookings);
  const services = useSelector(state => state.services.services);
  const payments = useSelector(state => state.payments.payments);

  const totalCustomers = 4;
  const totalProviders = 6;
  const totalServices = services.length;
  const totalBookings = bookings.length;
  const totalPayments = payments.length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Admin Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Overview of customers, providers, services, bookings, and payments.
          </p>
        </div>

        <Link
          to="/admin/payments"
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs sm:text-sm transition-colors"
        >
          Manage Payments
        </Link>
      </div>

      {/* 5 Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1">
          <span className="text-xs font-medium text-slate-500">Total Customers</span>
          <p className="text-2xl font-bold text-slate-900">{totalCustomers}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1">
          <span className="text-xs font-medium text-slate-500">Total Providers</span>
          <p className="text-2xl font-bold text-slate-900">{totalProviders}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1">
          <span className="text-xs font-medium text-slate-500">Total Services</span>
          <p className="text-2xl font-bold text-slate-900">{totalServices}</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1">
          <span className="text-xs font-medium text-slate-500">Total Bookings</span>
          <p className="text-2xl font-bold text-blue-600">{totalBookings}</p>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-white p-4 rounded-xl border border-slate-200 space-y-1">
          <span className="text-xs font-medium text-slate-500">Total Payments</span>
          <p className="text-2xl font-bold text-emerald-600">{totalPayments}</p>
        </div>
      </div>

      {/* Tables Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Payments */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Recent Payments</h2>
            <Link to="/admin/payments" className="text-xs font-medium text-blue-600 hover:underline">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-medium">
                  <th className="pb-2">Payment ID</th>
                  <th className="pb-2">Customer</th>
                  <th className="pb-2">Amount</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.slice(0, 4).map(p => (
                  <tr key={p.paymentId}>
                    <td className="py-2.5 font-mono text-slate-800">{p.paymentId}</td>
                    <td className="py-2.5 font-medium text-slate-800">{p.customer}</td>
                    <td className="py-2.5 font-bold text-slate-900">₹{p.amount}</td>
                    <td className="py-2.5"><StatusBadge status={p.paymentStatus} type="payment" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Recent Bookings</h2>
            <Link to="/admin/bookings" className="text-xs font-medium text-blue-600 hover:underline">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-medium">
                  <th className="pb-2">Booking ID</th>
                  <th className="pb-2">Service</th>
                  <th className="pb-2">Provider</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.slice(0, 4).map(b => (
                  <tr key={b.id}>
                    <td className="py-2.5 font-mono text-slate-800">{b.id}</td>
                    <td className="py-2.5 font-medium text-slate-800">{b.serviceName}</td>
                    <td className="py-2.5 text-slate-600">{b.providerName}</td>
                    <td className="py-2.5"><StatusBadge status={b.bookingStatus} type="booking" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
