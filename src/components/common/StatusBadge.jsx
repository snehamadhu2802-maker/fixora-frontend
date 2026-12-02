import React from 'react';

export default function StatusBadge({ status, type = 'booking' }) {
  if (!status) return null;

  const normalized = status.toLowerCase();

  // Booking statuses
  if (type === 'booking') {
    switch (normalized) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F1F5F2] text-[#4F7355] border border-[#C8DBCB]">
            <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-[#5E8A66]"></span>
            Confirmed
          </span>
        );
      case 'in progress':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-[#FAF6EE] text-[#8C6420] border border-[#EADBCA]">
            <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-[#B3832B] animate-pulse"></span>
            In Progress
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F0F6F2] text-[#366840] border border-[#C2DBC7]">
            <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-[#487E53]"></span>
            Completed
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-[#FBF2F2] text-[#9E3D3D] border border-[#EFCFCF]">
            <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-[#BF5050]"></span>
            Cancelled
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F3F1EC] text-[#5B5853] border border-[#E8E6E0]">
            <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-[#8C8880]"></span>
            Pending
          </span>
        );
    }
  }

  // Payment statuses
  switch (normalized) {
    case 'paid':
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F0F6F2] text-[#366840] border border-[#C2DBC7]">
          <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-[#487E53]"></span>
          PAID
        </span>
      );
    case 'pending':
    case 'cash on service':
    case 'cash after service':
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-[#FAF6EE] text-[#8C6420] border border-[#EADBCA]">
          <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-[#B3832B]"></span>
          Payment Pending
        </span>
      );
    case 'refunded':
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F4F3F7] text-[#5A5278] border border-[#DCDAE4]">
          <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-[#7B739B]"></span>
          Refunded
        </span>
      );
    case 'failed':
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-[#FBF2F2] text-[#9E3D3D] border border-[#EFCFCF]">
          <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-[#BF5050]"></span>
          Failed
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F3F1EC] text-[#5B5853] border border-[#E8E6E0]">
          {status}
        </span>
      );
  }
}
