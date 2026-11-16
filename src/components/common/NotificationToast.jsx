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
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-lg border text-sm font-medium animate-fade-in transition-all ${
              isSuccess
                ? 'bg-white border-emerald-200 text-slate-800'
                : isError
                ? 'bg-white border-rose-200 text-slate-800'
                : isWarning
                ? 'bg-white border-amber-200 text-slate-800'
                : 'bg-white border-blue-200 text-slate-800'
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {isSuccess && <FaCheckCircle className="text-emerald-500" size={18} />}
              {isError && <FaExclamationCircle className="text-rose-500" size={18} />}
              {isWarning && <FaExclamationCircle className="text-amber-500" size={18} />}
              {!isSuccess && !isError && !isWarning && <FaInfoCircle className="text-blue-500" size={18} />}
            </div>
            <div className="flex-1">
              <p className="text-slate-800 leading-snug">{item.message}</p>
              <span className="text-[10px] text-slate-400 mt-1 block">{item.time}</span>
            </div>
            <button
              onClick={() => dispatch(removeNotification(item.id))}
              className="text-slate-400 hover:text-slate-600 transition-colors"
            >
              <FaTimes size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
