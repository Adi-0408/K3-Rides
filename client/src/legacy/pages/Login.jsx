import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import AuthWrapper from '../components/AuthWrapper';
import { Mail, Lock, ArrowRight, AlertCircle, Loader2, LogIn, Zap, CheckCircle2 } from 'lucide-react';

const Login = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  useEffect(() => {
    // If arriving from Register page, show a friendly confirmation message
    const params = new URLSearchParams(location.search);
    if (params.get('registered') === 'true' || location.state?.registered) {
      setSuccessMsg('Account registered successfully! Please log in to access the website & dashboard.');
      if (location.state?.email) {
        setIdentifier(location.state.email);
      }
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // If user entered a numeric phone number, validate exactly 10 digits
    if (/^\d+$/.test(identifier) && identifier.length !== 10) {
      return setError('Mobile number must be exactly 10 digits');
    }

    setLoading(true);

    try {
      const res = await api.login({ identifier, password });
      if (res.success && res.token) {
        login(res.token, res.user);
        // Clear inputs on success
        setIdentifier('');
        setPassword('');
        if (res.user?.role === 'Driver') {
          navigate('/driver/dashboard', { replace: true });
        } else {
          navigate(from, { replace: true });
        }
      } else {
        setError(res.message || 'Invalid login credentials');
      }
    } catch (err) {
      setError(err.message || 'Error communicating with authentication server');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = () => {
    setIdentifier('demo@k3transport.com');
    setPassword('password123');
    setError('');
  };

  return (
    <AuthWrapper
      badgeIcon={<LogIn className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.5} />}
      title="Customer Login"
      subtitle="Access your bookings, vehicle tracking, payments & invoices."
    >
      <div className="px-4 sm:px-6 pt-1.5 pb-3 sm:pb-3.5">
        {/* Success Alert if coming from Register */}
        {successMsg && (
          <div className="mb-2 p-2 bg-emerald-50 text-emerald-800 text-[11px] rounded-lg flex items-center gap-2 border border-emerald-200 animate-in fade-in">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
            <span className="font-medium">{successMsg}</span>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mb-2 p-2 bg-red-50 text-red-700 text-[11px] rounded-lg flex items-center gap-2 border border-red-200 animate-in fade-in">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {/* Quick Test Account Demo Box (Matching Reference Design) */}
        <div className="mb-2.5 p-2 sm:p-2.5 bg-lightOrange border border-secondary/35 rounded-xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-secondary/15 flex items-center justify-center text-secondary shrink-0">
              <Zap className="w-3.5 h-3.5 fill-secondary text-secondary" />
            </div>
            <div className="text-[10px] sm:text-[10.5px] leading-tight">
              <p className="font-bold text-black">Quick Test Account</p>
              <p className="text-slate-500 font-mono text-[9px] sm:text-[9.5px]">demo@k3transport.com</p>
            </div>
          </div>
          <button
            type="button"
            onClick={fillDemoAccount}
            className="text-[10px] sm:text-[10.5px] font-bold px-2.5 py-1 bg-secondary text-white rounded-lg hover:bg-secondary-hover transition-all shadow-sm active:scale-95 shadow-secondary/20"
          >
            Fill Demo
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-2 sm:space-y-2.5" autoComplete="off">
          {/* Email or Phone */}
          <div>
            <label className="block text-[10px] sm:text-[10.5px] font-bold text-[#0B2545] mb-0.5">
              Email Address or Mobile Number
            </label>
            <div className="relative">
              <input
                type="text"
                value={identifier}
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^\d+$/.test(val)) {
                    setIdentifier(val.replace(/\D/g, '').slice(0, 10));
                  } else {
                    setIdentifier(val);
                  }
                }}
                required
                placeholder="name@email.com or 10-digit mobile number"
                className="w-full text-xs font-medium pl-8 pr-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl border border-softBlue bg-lightBlue/20 placeholder:text-slate-400 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 shadow-sm transition-all"
              />
              <Mail className="absolute left-2.5 top-2 sm:top-2.5 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
                className="w-full text-xs font-medium pl-8 pr-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl border border-softBlue bg-lightBlue/20 placeholder:text-slate-400 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 shadow-sm transition-all"
              />
              <Lock className="absolute left-2.5 top-2 sm:top-2.5 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between text-xs pt-0.5">
            <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-secondary focus:ring-secondary/30 border-softBlue"
              />
              <span className="text-[10px] sm:text-[10.5px] font-medium text-slate-700">Remember Me</span>
            </label>
            <a
              href="#forgot"
              onClick={(e) => {
                e.preventDefault();
                alert(
                  'Password recovery: Please contact support@k3transport.com or call 1800-202-3000 to reset your registered customer password.'
                );
              }}
              className="text-[10px] sm:text-[10.5px] font-semibold text-secondary hover:underline"
            >
              Forgot Password?
            </a>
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
                <span>Logging In...</span>
              </>
            ) : (
              <>
                <LogIn className="w-3.5 h-3.5 text-white" />
                <span>Log In to Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5 text-white" />
              </>
            )}
          </button>
        </form>

        {/* Switch to Register */}
        <div className="mt-2 text-center text-[10.5px] sm:text-[11px] text-slate-600">
          Don't have a K3 Transport account?{' '}
          <Link
            to="/register"
            className="font-bold text-secondary hover:underline transition-colors"
          >
            Register now
          </Link>
        </div>
      </div>
    </AuthWrapper>
  );
};

export default Login;
