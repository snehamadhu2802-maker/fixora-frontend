import React from 'react';

export default function LoadingSpinner({ text = 'Loading...', size = 'md' }) {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4'
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center animate-fade-in">
      <div
        className={`${sizeClasses[size] || sizeClasses.md} rounded-full border-[#E8E6E0] border-t-[#748873] animate-spin mb-3`}
      ></div>
      {text && <p className="text-sm font-medium text-[#77746F]">{text}</p>}
    </div>
  );
}
