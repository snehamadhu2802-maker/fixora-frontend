import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { addNotification } from '../../redux/slices/authSlice.js';
import { adminAPI } from '../../api/api.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import {
  FaSearch,
  FaTimes,
  FaSyncAlt,
  FaExclamationCircle,
  FaReceipt,
  FaCheck,
  FaMoneyBillWave,
  FaClock,
} from 'react-icons/fa';

export default function AdminPayments() {
  const dispatch = useDispatch();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedPaymentDetail, setSelectedPaymentDetail] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminAPI.getPayments();
      setPayments(Array.isArray(response?.payments) ? response.payments : []);
    } catch (err) {
      setError(err.message || 'Unable to load payment records.');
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
        const response = await adminAPI.getPayments();
        if (active) {
          setPayments(Array.isArray(response?.payments) ? response.payments : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load payment records.');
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

  const handleConfirmPayment = async (bookingId, paymentId) => {
    try {
      setActionLoadingId(bookingId);
      const response = await adminAPI.confirmPayment(bookingId);

      setPayments((prev) =>
        prev.map((p) =>
          p.bookingId === bookingId ? { ...p, paymentStatus: 'Paid' } : p
        )
      );

      dispatch(
        addNotification({
          message:
            response?.message ||
            `Cash payment confirmed for Booking #${bookingId.slice(-6).toUpperCase()}.`,
          type: 'success',
        })
      );
    } catch (err) {
      dispatch(
        addNotification({
          message: err.message || 'Failed to confirm cash payment.',
          type: 'danger',
        })
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      // Status filter
      if (statusFilter !== 'All') {
        const normFilter = statusFilter.toLowerCase();
        const normStatus = (p.paymentStatus || '').toLowerCase();

        if (normFilter === 'paid') {
          if (normStatus !== 'paid') return false;
        } else if (normFilter === 'pending') {
          if (normStatus !== 'pending') return false;
        }
      }

      // Search term
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase().trim();

      const paymentId = (p.paymentId || '').toLowerCase();
      const bookingId = (p.bookingId || '').toLowerCase();
      const customer = (p.customer || '').toLowerCase();
      const customerEmail = (p.customerEmail || '').toLowerCase();
      const customerPhone = (p.customerPhone || '').toLowerCase();
      const service = (p.service || '').toLowerCase();
      const provider = (p.provider || '').toLowerCase();
      const method = (p.paymentMethod || '').toLowerCase();

      return (
        paymentId.includes(term) ||
        bookingId.includes(term) ||
        customer.includes(term) ||
        customerEmail.includes(term) ||
        customerPhone.includes(term) ||
        service.includes(term) ||
        provider.includes(term) ||
        method.includes(term)
      );
    });
  }, [payments, statusFilter, searchTerm]);

  // Real financial metrics
  const stats = useMemo(() => {
    const totalRevenue = payments
      .filter((p) => (p.paymentStatus || '').toLowerCase() === 'paid')
      .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);

    const pendingAmount = payments
      .filter((p) => (p.paymentStatus || '').toLowerCase() === 'pending')
      .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);

    const paidCount = payments.filter(
      (p) => (p.paymentStatus || '').toLowerCase() === 'paid'
    ).length;

    const pendingCount = payments.filter(
      (p) => (p.paymentStatus || '').toLowerCase() === 'pending'
    ).length;

    return {
      totalRevenue,
      pendingAmount,
      totalCount: payments.length,
      paidCount,
      pendingCount,
    };
  }, [payments]);

  const filterTabs = [
    { label: 'All', value: 'All', count: stats.totalCount },
    { label: 'Paid', value: 'Paid', count: stats.paidCount },
    { label: 'Pending', value: 'Pending', count: stats.pendingCount },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">
            Financial Ledger
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] mt-1">
            Payments Management
          </h1>
          <p className="text-xs sm:text-sm text-[#77746F] mt-1">
            View customer payment records, cash collection status, and transaction totals.
          </p>
        </div>

        <button
          onClick={fetchPayments}
          disabled={loading}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E8E6E0] text-xs font-semibold text-[#77746F] bg-white hover:bg-[#FAF9F6] hover:text-[#252525] transition-colors disabled:opacity-50 self-start sm:self-auto shadow-xs"
          title="Refresh payments list"
        >
          <FaSyncAlt className={loading ? 'animate-spin text-[#748873]' : 'text-[#77746F]'} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#77746F] uppercase tracking-wider">
              Total Collected
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F0F6F2] text-[#4F7355] border border-[#C2DBC7] flex items-center justify-center text-sm">
              <FaMoneyBillWave />
            </div>
          </div>
          <div className="text-2xl font-black text-[#252525] mt-2">
            ₹{stats.totalRevenue.toLocaleString()}
          </div>
          <p className="text-[11px] text-[#77746F] mt-1">
            {stats.paidCount} completed {stats.paidCount === 1 ? 'payment' : 'payments'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#77746F] uppercase tracking-wider">
              Pending Collection
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FAF6EE] text-[#8C6420] border border-[#EADBCA] flex items-center justify-center text-sm">
              <FaClock />
            </div>
          </div>
          <div className="text-2xl font-black text-[#252525] mt-2">
            ₹{stats.pendingAmount.toLocaleString()}
          </div>
          <p className="text-[11px] text-[#77746F] mt-1">
            {stats.pendingCount} awaiting service / payment confirmation
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#77746F] uppercase tracking-wider">
              Total Transactions
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F1F4F0] text-[#748873] border border-[#E8E6E0] flex items-center justify-center text-sm">
              <FaReceipt />
            </div>
          </div>
          <div className="text-2xl font-black text-[#252525] mt-2">
            {stats.totalCount}
          </div>
          <p className="text-[11px] text-[#77746F] mt-1">
            Across all platform service bookings
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-[#E8E6E0] p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
        <div className="relative w-full sm:w-80">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77746F]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by ID, Customer, Service..."
            className="w-full pl-10 pr-8 py-2 rounded-xl border border-[#E8E6E0] text-xs focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#77746F] hover:text-[#252525] p-0.5"
              title="Clear search"
            >
              <FaTimes className="text-xs" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 text-xs">
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                statusFilter === tab.value
                  ? 'bg-[#748873] text-white shadow-xs'
                  : 'bg-white border border-[#E8E6E0] text-[#77746F] hover:bg-[#FAF9F6] hover:text-[#252525]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  statusFilter === tab.value
                    ? 'bg-white/20 text-white'
                    : 'bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-xl bg-[#FBF2F2] border border-[#EFCFCF] text-[#9E3D3D] flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <FaExclamationCircle className="text-[#9E3D3D] shrink-0 text-base" />
            <span className="text-xs font-medium">{error}</span>
          </div>
          <button
            onClick={fetchPayments}
            className="px-3 py-1.5 rounded-lg bg-[#9E3D3D] hover:bg-[#833030] text-white text-xs font-bold transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] p-12 text-center shadow-xs">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#748873] border-t-transparent mb-3"></div>
          <p className="text-xs text-[#77746F] font-medium">Loading payment records...</p>
        </div>
      )}

      {/* Payments Table */}
      {!loading && !error && (
        <div className="bg-white rounded-2xl border border-[#E8E6E0] shadow-xs overflow-hidden">
          {filteredPayments.length === 0 ? (
            <div className="p-12 text-center">
              <FaReceipt className="mx-auto text-4xl text-[#77746F] mb-3" />
              <h3 className="text-sm font-bold text-[#252525]">
                {payments.length === 0
                  ? 'No payment records yet'
                  : 'No payments match your filter'}
              </h3>
              <p className="text-xs text-[#77746F] mt-1 max-w-sm mx-auto">
                {payments.length === 0
                  ? 'Payment records will appear here as bookings are placed.'
                  : 'Try adjusting your search query or status filter.'}
              </p>
              {(searchTerm || statusFilter !== 'All') && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('All');
                  }}
                  className="mt-4 px-3.5 py-1.5 rounded-xl bg-[#F1F4F0] text-[#748873] border border-[#E8E6E0] hover:bg-[#FAF9F6] text-xs font-bold transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F6] border-b border-[#E8E6E0] text-[#77746F] uppercase font-semibold text-[11px]">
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
                <tbody className="divide-y divide-[#E8E6E0]">
                  {filteredPayments.map((p) => {
                    const shortPaymentId = `#${p.paymentId.slice(-6).toUpperCase()}`;
                    const shortBookingId = `#${p.bookingId.slice(-6).toUpperCase()}`;
                    const isPending = p.paymentStatus === 'Pending';
                    const isCompleted = p.bookingStatus === 'Completed';

                    return (
                      <tr key={p.paymentId} className="hover:bg-[#FAF9F6] transition-colors">
                        {/* Payment ID */}
                        <td
                          className="py-3 px-4 font-mono font-bold text-[#252525]"
                          title={p.paymentId}
                        >
                          {shortPaymentId}
                        </td>

                        {/* Booking ID */}
                        <td
                          className="py-3 px-4 font-mono text-[#748873] font-semibold"
                          title={p.bookingId}
                        >
                          {shortBookingId}
                        </td>

                        {/* Customer */}
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#252525]">{p.customer}</div>
                          {p.customerPhone && (
                            <div className="text-[10px] text-[#77746F] font-mono">
                              {p.customerPhone}
                            </div>
                          )}
                        </td>

                        {/* Service */}
                        <td className="py-3 px-4 text-[#77746F]">{p.service}</td>

                        {/* Amount */}
                        <td className="py-3 px-4 font-bold text-[#252525]">
                          ₹{p.amount}
                        </td>

                        {/* Payment Method */}
                        <td className="py-3 px-4 text-[#77746F]">{p.paymentMethod}</td>

                        {/* Payment Status */}
                        <td className="py-3 px-4">
                          <StatusBadge status={p.paymentStatus} type="payment" />
                        </td>

                        {/* Date */}
                        <td className="py-3 px-4 text-[#77746F] text-[11px] whitespace-nowrap">
                          <div className="text-[#252525] font-medium">{p.date}</div>
                          {p.time && (
                            <div className="text-[10px] text-[#77746F]">{p.time}</div>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            onClick={() => setSelectedPaymentDetail(p)}
                            className="px-2.5 py-1 rounded-lg bg-[#FAF9F6] hover:bg-[#F1F4F0] text-[#252525] border border-[#E8E6E0] font-semibold text-[11px] transition-colors shadow-xs"
                          >
                            View
                          </button>

                          {isPending && (
                            <button
                              onClick={() => handleConfirmPayment(p.bookingId, p.paymentId)}
                              disabled={!isCompleted || actionLoadingId === p.bookingId}
                              className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-colors shadow-xs ${
                                isCompleted
                                  ? 'bg-[#F0F6F2] hover:bg-[#E5F0E8] text-[#4F7355] border border-[#C2DBC7] cursor-pointer'
                                  : 'bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0] cursor-not-allowed opacity-60'
                              }`}
                              title={
                                isCompleted
                                  ? 'Confirm cash payment collected'
                                  : 'Cash payment can be confirmed only after service completion'
                              }
                            >
                              {actionLoadingId === p.bookingId
                                ? 'Confirming...'
                                : isCompleted
                                ? 'Confirm Cash'
                                : 'Pending Service'}
                            </button>
                          )}

                          {!isPending && (
                            <span className="inline-flex items-center text-[#4F7355] text-[11px] font-semibold px-2 py-0.5">
                              <FaCheck className="mr-1 text-[10px]" /> Paid
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Payment Details Modal */}
      {selectedPaymentDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="bg-white rounded-2xl border border-[#E8E6E0] p-6 max-w-md w-full space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E6E0]">
              <h3 className="text-sm font-bold text-[#252525]">Payment Details</h3>
              <button
                onClick={() => setSelectedPaymentDetail(null)}
                className="text-[#77746F] hover:text-[#252525] p-1 rounded-lg hover:bg-[#FAF9F6]"
              >
                <FaTimes size={14} />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#77746F]">Payment ID:</span>
                <span className="font-mono font-bold text-[#252525]">
                  {selectedPaymentDetail.paymentId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77746F]">Booking ID:</span>
                <span className="font-mono font-semibold text-[#748873]">
                  {selectedPaymentDetail.bookingId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77746F]">Customer:</span>
                <span className="font-semibold text-[#252525]">
                  {selectedPaymentDetail.customer}
                </span>
              </div>
              {selectedPaymentDetail.customerEmail && (
                <div className="flex justify-between">
                  <span className="text-[#77746F]">Customer Email:</span>
                  <span className="text-[#252525]">
                    {selectedPaymentDetail.customerEmail}
                  </span>
                </div>
              )}
              {selectedPaymentDetail.customerPhone && (
                <div className="flex justify-between">
                  <span className="text-[#77746F]">Customer Phone:</span>
                  <span className="font-mono text-[#252525]">
                    {selectedPaymentDetail.customerPhone}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#77746F]">Provider:</span>
                <span className="text-[#252525]">
                  {selectedPaymentDetail.provider || 'Unassigned'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77746F]">Service:</span>
                <span className="font-semibold text-[#252525]">
                  {selectedPaymentDetail.service}
                </span>
              </div>
              {selectedPaymentDetail.serviceCharge !== undefined && (
                <div className="flex justify-between text-[#77746F]">
                  <span>Service Charge:</span>
                  <span className="text-[#252525]">₹{selectedPaymentDetail.serviceCharge}</span>
                </div>
              )}
              {selectedPaymentDetail.platformFee !== undefined && (
                <div className="flex justify-between text-[#77746F]">
                  <span>Platform Fee:</span>
                  <span className="text-[#252525]">₹{selectedPaymentDetail.platformFee}</span>
                </div>
              )}
              <div className="flex justify-between pt-1 border-t border-[#E8E6E0] font-bold">
                <span className="text-[#252525]">Total Amount:</span>
                <span className="text-[#748873] text-sm">
                  ₹{selectedPaymentDetail.amount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77746F]">Payment Method:</span>
                <span className="text-[#252525]">{selectedPaymentDetail.paymentMethod}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#77746F]">Payment Status:</span>
                <StatusBadge
                  status={selectedPaymentDetail.paymentStatus}
                  type="payment"
                />
              </div>
              <div className="flex justify-between">
                <span className="text-[#77746F]">Booking Status:</span>
                <span className="font-medium text-[#252525]">
                  {selectedPaymentDetail.bookingStatus || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77746F]">Scheduled Date:</span>
                <span className="text-[#252525]">
                  {selectedPaymentDetail.date}
                  {selectedPaymentDetail.time ? `, ${selectedPaymentDetail.time}` : ''}
                </span>
              </div>
              {selectedPaymentDetail.transactionRef && (
                <div className="flex justify-between">
                  <span className="text-[#77746F]">Transaction Ref:</span>
                  <span className="font-mono text-[#252525]">
                    {selectedPaymentDetail.transactionRef}
                  </span>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-3 border-t border-[#E8E6E0]">
              <button
                onClick={() => setSelectedPaymentDetail(null)}
                className="px-4 py-1.5 bg-white border border-[#E8E6E0] text-[#252525] rounded-xl text-xs font-semibold hover:bg-[#FAF9F6] transition-colors shadow-xs"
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
