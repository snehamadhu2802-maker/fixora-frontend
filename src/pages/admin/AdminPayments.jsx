import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  updatePaymentStatusByAdmin,
  processRefundByAdmin
} from '../../redux/slices/paymentSlice.js';
import { addNotification } from '../../redux/slices/authSlice.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import {
  FaSearch,
  FaTimes
} from 'react-icons/fa';

export default function AdminPayments() {
  const dispatch = useDispatch();
  const payments = useSelector(state => state.payments.payments);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedPaymentDetail, setSelectedPaymentDetail] = useState(null);

  const filteredPayments = payments.filter(p => {
    const matchesStatus = statusFilter === 'All' || p.paymentStatus.toLowerCase() === statusFilter.toLowerCase();
    const matchesSearch =
      p.paymentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.bookingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.paymentMethod.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const handleUpdateStatus = (paymentId, newStatus) => {
    dispatch(updatePaymentStatusByAdmin({ paymentId, status: newStatus }));
    dispatch(addNotification({
      message: `Payment status updated to ${newStatus}.`,
      type: 'info'
    }));
  };

  const handleRefund = (paymentId) => {
    if (window.confirm(`Process refund for payment #${paymentId}?`)) {
      dispatch(processRefundByAdmin(paymentId));
      dispatch(addNotification({
        message: `Refund processed for #${paymentId}.`,
        type: 'success'
      }));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Payments Management</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          View and manage customer payment records, statuses, and refunds.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Payment ID, Customer, Service..."
            className="w-full pl-10 pr-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-blue-600 bg-slate-50"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 text-xs">
          {['All', 'Paid', 'Cash on Service', 'Pending', 'Refunded', 'Failed'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[11px]">
              <tr>
                <th className="py-3 px-4">Payment ID</th>
                <th className="py-3 px-4">Booking ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4">Payment Status</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPayments.map(p => (
                <tr key={p.paymentId} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">{p.paymentId}</td>
                  <td className="py-3 px-4 font-mono text-blue-600">{p.bookingId}</td>
                  <td className="py-3 px-4 font-medium text-slate-800">{p.customer}</td>
                  <td className="py-3 px-4 text-slate-600">{p.service}</td>
                  <td className="py-3 px-4 font-bold text-slate-900">₹{p.amount}</td>
                  <td className="py-3 px-4 text-slate-600">{p.paymentMethod}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={p.paymentStatus} type="payment" />
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-[11px] whitespace-nowrap">{p.date}</td>
                  <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      onClick={() => setSelectedPaymentDetail(p)}
                      className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-[11px]"
                    >
                      View
                    </button>

                    {p.paymentStatus === 'Paid' && (
                      <button
                        onClick={() => handleRefund(p.paymentId)}
                        className="px-2 py-1 rounded bg-purple-50 hover:bg-purple-100 text-purple-700 font-medium text-[11px]"
                      >
                        Refund
                      </button>
                    )}

                    {p.paymentStatus === 'Pending' && (
                      <button
                        onClick={() => handleUpdateStatus(p.paymentId, 'Paid')}
                        className="px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-medium text-[11px]"
                      >
                        Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Details Modal */}
      {selectedPaymentDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 animate-fade-in">
          <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Payment Details</h3>
              <button
                onClick={() => setSelectedPaymentDetail(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <FaTimes size={14} />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Payment ID:</span>
                <span className="font-mono font-bold text-slate-900">{selectedPaymentDetail.paymentId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Booking ID:</span>
                <span className="font-mono font-semibold text-blue-600">{selectedPaymentDetail.bookingId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Customer:</span>
                <span className="font-semibold text-slate-800">{selectedPaymentDetail.customer}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Service:</span>
                <span className="font-semibold text-slate-800">{selectedPaymentDetail.service}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount:</span>
                <span className="font-bold text-slate-900">₹{selectedPaymentDetail.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Method:</span>
                <span>{selectedPaymentDetail.paymentMethod}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Payment Status:</span>
                <StatusBadge status={selectedPaymentDetail.paymentStatus} type="payment" />
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date:</span>
                <span>{selectedPaymentDetail.date}</span>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                onClick={() => setSelectedPaymentDetail(null)}
                className="px-4 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
