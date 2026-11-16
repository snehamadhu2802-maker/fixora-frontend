import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { login, addNotification } from '../../redux/slices/authSlice.js';
import { FaWrench, FaUser, FaUserTie } from 'react-icons/fa';

export default function Register() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const initialRole = searchParams.get('role') === 'provider' ? 'provider' : 'customer';
  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [profession, setProfession] = useState('Plumbing Specialist');

  const handleRegister = (e) => {
    e.preventDefault();
    dispatch(login({
      name: name || (role === 'provider' ? 'New Provider' : 'New Customer'),
      email: email || 'user@example.com',
      role
    }));

    dispatch(addNotification({
      message: `Account created successfully! Welcome to FIXORA as a ${role.toUpperCase()}.`,
      type: 'success'
    }));

    if (role === 'provider') {
      navigate('/provider/dashboard');
    } else {
      navigate('/customer/dashboard');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-8 shadow-lg shadow-slate-100 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto shadow-md shadow-blue-500/25">
            <FaWrench className="text-xl" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Create an Account</h1>
          <p className="text-xs text-slate-500">Join FIXORA to book home repairs or offer professional services.</p>
        </div>

        {/* Role Toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setRole('customer')}
            className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              role === 'customer' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
            }`}
          >
            <FaUser size={11} />
            <span>I'm a Customer</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('provider')}
            className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              role === 'provider' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
            }`}
          >
            <FaUserTie size={11} />
            <span>I'm a Service Provider</span>
          </button>
        </div>

        <form onSubmit={handleRegister} className="space-y-3.5 text-xs sm:text-sm">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Antony George"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="antony@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 11223"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
            />
          </div>

          {role === 'provider' && (
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Your Profession / Trade</label>
              <select
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50 text-slate-700"
              >
                <option value="Plumbing Specialist">Plumbing Specialist</option>
                <option value="Senior Electrician">Senior Electrician</option>
                <option value="Deep Cleaning Specialist">Deep Cleaning Specialist</option>
                <option value="Master Carpenter">Master Carpenter</option>
                <option value="AC & HVAC Technician">AC & HVAC Technician</option>
                <option value="Wall & Texture Painter">Wall & Texture Painter</option>
              </select>
            </div>
          )}

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 bg-slate-50/50"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-sm shadow-blue-500/20"
          >
            Create {role === 'provider' ? 'Provider' : 'Customer'} Account
          </button>
        </form>

        <p className="text-center text-xs text-slate-500">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-blue-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
