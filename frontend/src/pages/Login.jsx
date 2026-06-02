import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Mail, AlertTriangle } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillCredentials = (type) => {
    if (type === 'admin') {
      setEmail('admin@smartparking.com');
      setPassword('admin123');
    } else {
      setEmail('staff@smartparking.com');
      setPassword('staff123');
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0B0F19] px-4 relative overflow-hidden">
      {/* Background Decorative Gradients */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-brand-500/10 rounded-full filter blur-[80px]" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full filter blur-[80px]" />

      <div className="w-full max-w-md glass-panel p-8 rounded-3xl relative z-10 border border-[#1F2E47]">
        {/* Header Logo */}
        <div className="text-center mb-8">
          <span className="text-4xl">🚴</span>
          <h1 className="text-2xl font-extrabold text-white mt-3 font-sans">
            SMART<span className="text-brand-500">AI</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">
            Bike Parking Management Portal
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@smartparking.com"
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-sm transition-all duration-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Access Password
            </label>
            <div className="relative">
              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-sm transition-all duration-200"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-brand-500 hover:bg-brand-600 active:scale-95 text-white font-bold text-sm tracking-wide transition-all duration-200 shadow-lg shadow-brand-500/25 disabled:opacity-50 disabled:pointer-events-none"
          >
            {loading ? 'Authenticating Terminal...' : 'Sign In to Terminal'}
          </button>
        </form>

        {/* Demo Fast Logs */}
        <div className="mt-8 pt-6 border-t border-[#1F2E47] text-center">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mb-3">
            Reviewer Demo Access
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => fillCredentials('admin')}
              className="px-4 py-2 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 text-purple-400 text-xs font-semibold transition-all duration-200"
            >
              Demo Admin
            </button>
            <button
              onClick={() => fillCredentials('staff')}
              className="px-4 py-2 rounded-lg bg-brand-500/10 hover:bg-brand-500/20 border border-brand-500/20 text-brand-400 text-xs font-semibold transition-all duration-200"
            >
              Demo Staff
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
