import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import AuthWrapper from '../components/AuthWrapper';
import { User, Mail, Phone, Lock, ArrowRight, AlertCircle, Loader2, UserPlus } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phone') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
      setFormData({ ...formData, phone: digitsOnly });
      return;
    }
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^\d{10}$/.test(formData.phone)) {
      return setError('Mobile number must be exactly 10 digits');
    }

    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }

    if (formData.password.length < 6) {
      return setError('Password must be at least 6 characters long');
    }

    setLoading(true);
    try {
      const res = await api.register(formData);
      if (res.success) {
        // Sync newly registered user immediately to localStorage for instant Admin Panel visibility
        try {
          const existing = JSON.parse(localStorage.getItem('k3_registered_users') || '[]');
          const newEntry = {
            id: `USR-${(res.user?.id || Date.now().toString()).slice(-4).toUpperCase()}`,
            rawId: res.user?.id || Date.now().toString(),
            name: formData.name.trim(),
            email: formData.email.toLowerCase().trim(),
            phone: formData.phone.replace(/\D/g, ''),
            role: 'Customer',
            bookingsCount: 0,
            status: 'Active',
            joined: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
          };
          const updated = [newEntry, ...existing.filter(u => u.email !== newEntry.email)];
          localStorage.setItem('k3_registered_users', JSON.stringify(updated));
        } catch (storageErr) {
          console.warn('Could not cache registered user:', storageErr);
        }

        localStorage.setItem('k3_last_data_update', Date.now().toString());
        window.dispatchEvent(new CustomEvent('k3_data_updated'));
        // Clear all form inputs
        setFormData({
          name: '',
          email: '',
          phone: '',
          password: '',
          confirmPassword: '',
        });
        // Enforce Flow: Register -> Login -> Website
        navigate('/login?registered=true', {
          state: {
            registered: true,
            email: formData.email,
            from: { pathname: '/' }
          },
        });
      } else {
        setError(res.message || 'Registration failed');
      }
    } catch (err) {
      setError(err.message || 'An error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthWrapper
      badgeIcon={<UserPlus className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.5} />}
      title="Create Customer Account"
      subtitle="Register to book verified trucks and track live shipments across India."
    >
      <div className="px-4 sm:px-6 pt-1 pb-2.5 sm:pb-3">
        {error && (
          <div className="mb-2 p-2 bg-red-50 text-red-700 text-[11px] rounded-lg flex items-center gap-2 border border-red-200 animate-in fade-in">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-1.5" autoComplete="off">
          {/* Full Name */}
          <div>
            <label className="block text-[10px] sm:text-[10.5px] font-bold text-[#0B2545] mb-0.5">
              Full Name
            </label>
            <div className="relative">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="e.g. Rahul Sharma"
                className="w-full text-xs font-medium pl-8 pr-3 py-1.5 rounded-lg sm:rounded-xl border border-softBlue bg-lightBlue/20 placeholder:text-slate-400 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 shadow-sm transition-all"
              />
              <User className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-[10px] sm:text-[10.5px] font-bold text-[#0B2545] mb-0.5">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="rahul@company.com"
                className="w-full text-xs font-medium pl-8 pr-3 py-1.5 rounded-lg sm:rounded-xl border border-softBlue bg-lightBlue/20 placeholder:text-slate-400 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 shadow-sm transition-all"
              />
              <Mail className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Mobile Number */}
          <div>
            <label className="block text-[10px] sm:text-[10.5px] font-bold text-[#0B2545] mb-0.5">
              Mobile Number
            </label>
            <div className="relative">
              <input
                type="tel"
                name="phone"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder="10-digit mobile number"
                className="w-full text-xs font-medium pl-8 pr-3 py-1.5 rounded-lg sm:rounded-xl border border-softBlue bg-lightBlue/20 placeholder:text-slate-400 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 shadow-sm transition-all"
              />
              <Phone className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-[10px] sm:text-[10.5px] font-bold text-[#0B2545] mb-0.5">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Minimum 8 characters"
                className="w-full text-xs font-medium pl-8 pr-3 py-1.5 rounded-lg sm:rounded-xl border border-softBlue bg-lightBlue/20 placeholder:text-slate-400 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 shadow-sm transition-all"
              />
              <Lock className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-[10px] sm:text-[10.5px] font-bold text-[#0B2545] mb-0.5">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                placeholder="Re-enter password"
                className="w-full text-xs font-medium pl-8 pr-3 py-1.5 rounded-lg sm:rounded-xl border border-softBlue bg-lightBlue/20 placeholder:text-slate-400 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 shadow-sm transition-all"
              />
              <Lock className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full !mt-2 sm:!mt-2.5 flex items-center justify-center gap-2 bg-secondary hover:bg-secondary-hover text-white text-xs font-bold py-2 sm:py-2.5 rounded-xl shadow-md shadow-secondary/25 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-3.5 h-3.5 text-white" />
                <span>Register Account</span>
                <ArrowRight className="w-3.5 h-3.5 text-white" />
              </>
            )}
          </button>
        </form>

        {/* Switch to Login */}
        <div className="mt-2 text-center text-[10.5px] sm:text-[11px] text-slate-600">
          Already registered with K3 Transport?{' '}
          <Link
            to="/login"
            className="font-bold text-secondary hover:underline transition-colors"
          >
            Log In here
          </Link>
        </div>
      </div>
    </AuthWrapper>
  );
};

export default Register;
