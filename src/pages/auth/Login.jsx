import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { login, addNotification } from '../../redux/slices/authSlice.js';
import { FaWrench, FaEye, FaEyeSlash } from 'react-icons/fa';

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [role, setRole] = useState('customer'); // 'customer' | 'provider' | 'admin'
  const [email, setEmail] = useState('antony@example.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    if (selectedRole === 'customer') {
      setEmail('antony@example.com');
    } else if (selectedRole === 'provider') {
      setEmail('arun.plumber@fixora.com');
    } else if (selectedRole === 'admin') {
      setEmail('admin@fixora.com');
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    dispatch(login({
      email,
      role,
      name:
        role === 'provider'
          ? 'Arun Kumar'
          : role === 'admin'
          ? 'Admin User'
          : 'Antony George'
    }));

    dispatch(addNotification({
      message: 'Signed in successfully.',
      type: 'success'
    }));

    if (role === 'customer') navigate('/customer/dashboard');
    else if (role === 'provider') navigate('/provider/dashboard');
    else if (role === 'admin') navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-8 shadow-xs space-y-6">
        {/* Brand header */}
        <div className="text-center space-y-1.5">
          <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center mx-auto mb-2">
            <FaWrench size={16} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Sign in to FIXORA</h1>
          <p className="text-xs text-slate-500">Select your account type to proceed.</p>
        </div>

        {/* Account Type Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg text-xs font-semibold">
          <button
            type="button"
            onClick={() => handleRoleChange('customer')}
            className={`py-2 rounded-md transition-all ${
              role === 'customer'
                ? 'bg-white text-blue-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Customer
          </button>
          <button
            type="button"
            onClick={() => handleRoleChange('provider')}
            className={`py-2 rounded-md transition-all ${
              role === 'provider'
                ? 'bg-white text-blue-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Provider
          </button>
          <button
            type="button"
            onClick={() => handleRoleChange('admin')}
            className={`py-2 rounded-md transition-all ${
              role === 'admin'
                ? 'bg-white text-blue-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Admin
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600 bg-slate-50"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-medium text-slate-700">Password</label>
              <Link to="/forgot-password" tabIndex={-1} className="text-xs text-blue-600 hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600 bg-slate-50 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-colors"
          >
            Sign in
          </button>
        </form>

        {/* Bottom sign up helper */}
        <p className="text-center text-xs text-slate-500">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-blue-600 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
