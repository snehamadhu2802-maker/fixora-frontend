import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { removeNotification } from '../../redux/slices/authSlice.js';
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes } from 'react-icons/fa';

export default function NotificationToast() {
  const dispatch = useDispatch();
  const notifications = useSelector(state => state.auth.notifications);

  useEffect(() => {
    if (notifications.length > 0) {
      const timer = setTimeout(() => {
        dispatch(removeNotification(notifications[0].id));
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [notifications, dispatch]);

  if (!notifications.length) return null;

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {notifications.map(item => {
        const isSuccess = item.type === 'success';
        const isError = item.type === 'error';
        const isWarning = item.type === 'warning';

        return (
          <div
            key={item.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-md border text-sm font-medium animate-fade-in transition-all ${
              isSuccess
                ? 'bg-[#F0F6F2] border-[#C2DBC7] text-[#252525]'
                : isError
                ? 'bg-[#FBF2F2] border-[#EFCFCF] text-[#252525]'
                : isWarning
                ? 'bg-[#FAF6EE] border-[#EADBCA] text-[#252525]'
                : 'bg-white border-[#E8E6E0] text-[#252525]'
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {isSuccess && <FaCheckCircle className="text-[#4F7355]" size={18} />}
              {isError && <FaExclamationCircle className="text-[#9E3D3D]" size={18} />}
              {isWarning && <FaExclamationCircle className="text-[#8C6420]" size={18} />}
              {!isSuccess && !isError && !isWarning && <FaInfoCircle className="text-[#748873]" size={18} />}
            </div>
            <div className="flex-1">
              <p className="text-[#252525] leading-snug">{item.message}</p>
              <span className="text-[10px] text-[#77746F] mt-1 block">{item.time}</span>
            </div>
            <button
              onClick={() => dispatch(removeNotification(item.id))}
              className="text-[#77746F] hover:text-[#252525] transition-colors"
            >
              <FaTimes size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
