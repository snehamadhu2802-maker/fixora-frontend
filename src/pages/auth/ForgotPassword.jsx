import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaWrench, FaArrowLeft, FaCheckCircle } from 'react-icons/fa';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#E8E6E0] p-8 shadow-xs space-y-6">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-[#748873] text-white flex items-center justify-center mx-auto shadow-xs">
            <FaWrench size={16} />
          </div>
          <h1 className="text-2xl font-bold text-[#252525]">Reset Password</h1>
          <p className="text-xs text-[#77746F]">
            Enter your registered email and we'll send you instructions to recover access.
          </p>
        </div>

        {sent ? (
          <div className="p-4 rounded-xl bg-[#F0F6F2] border border-[#C2DBC7] text-center space-y-3">
            <FaCheckCircle className="text-[#4F7355] text-2xl mx-auto" />
            <h3 className="text-sm font-bold text-[#252525]">Recovery Link Sent</h3>
            <p className="text-xs text-[#77746F]">
              We've dispatched password reset instructions to <strong>{email}</strong>. Please check your inbox.
            </p>
            <Link
              to="/login"
              className="inline-block mt-2 px-4 py-2 bg-[#748873] hover:bg-[#5E705D] text-white rounded-xl text-xs font-semibold transition-all shadow-xs"
            >
              Back to Sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
            <div>
              <label className="block font-medium text-[#252525] mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="antony@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-medium text-sm transition-all shadow-xs"
            >
              Send Reset Instructions
            </button>
          </form>
        )}

        <div className="text-center pt-2">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#77746F] hover:text-[#748873] transition-colors"
          >
            <FaArrowLeft size={10} />
            <span>Return to Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
