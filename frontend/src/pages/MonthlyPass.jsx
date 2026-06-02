import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { CreditCard, User, Phone, Bike, Calendar, ShieldCheck, Sparkles, RefreshCcw } from 'lucide-react';

export default function MonthlyPass() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [ownerName, setOwnerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [bikeNumber, setBikeNumber] = useState('');
  const [planName, setPlanName] = useState('Standard');

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Renewal Checkout Modal states
  const [renewingPass, setRenewingPass] = useState(null);
  const [renewPaymentMethod, setRenewPaymentMethod] = useState('cash');
  const [renewLoading, setRenewLoading] = useState(false);

  const getPlanPrice = (plan) => {
    if (plan === 'VIP') return 1000;
    if (plan === 'Premium') return 600;
    return 300;
  };

  const loadSubs = async () => {
    try {
      const list = await api.subscriptions.getAll();
      setSubscriptions(list);
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    loadSubs();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await api.subscriptions.createPass({
        ownerName,
        phoneNumber,
        bikeNumber,
        planName
      });
      setSuccess('Monthly pass registered successfully. Online payment processed.');
      setOwnerName('');
      setPhoneNumber('');
      setBikeNumber('');
      loadSubs();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to purchase subscription pass.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmRenew = async () => {
    if (!renewingPass) return;
    setError('');
    setSuccess('');
    setRenewLoading(true);
    try {
      await api.subscriptions.renewPass(renewingPass.passId, renewPaymentMethod);
      setSuccess(`Pass ${renewingPass.passId} renewed successfully for 30 days via ${renewPaymentMethod.toUpperCase()}.`);
      setRenewingPass(null);
      loadSubs();
    } catch (err) {
      setError('Renewal failed. Please retry.');
    } finally {
      setRenewLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-wide font-sans">
          Monthly Pass Center
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Purchase active subscription passes, renew expiring tiers, and manage prepaid regular accounts.
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
          {success}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Purchase Pass Form */}
        <form onSubmit={handleSubmit} className="glass-panel p-6 rounded-2xl border border-[#1F2E47] space-y-6 h-fit">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-[#1F2E47] pb-3 mb-2 flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-brand-500" />
            Buy Prepaid Pass
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Owner Full Name
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Kunal Sen"
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-xs transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="9876543210"
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-xs transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Bike Number Plate
              </label>
              <div className="relative">
                <Bike className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={bikeNumber}
                  onChange={(e) => setBikeNumber(e.target.value.toUpperCase())}
                  placeholder="MH-12-AB-1234"
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-xs font-mono tracking-widest transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Prepaid Plan Tier
              </label>
              <div className="relative">
                <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <select
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-slate-300 text-xs transition-all"
                >
                  <option value="Standard">Standard Pass (₹300/mo - Regular slots)</option>
                  <option value="Premium">Premium Pass (₹600/mo - Reserved slots)</option>
                  <option value="VIP">VIP Pass (₹1000/mo - VIP slots)</option>
                </select>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 active:scale-95 text-white font-bold text-xs tracking-wider transition-all shadow-lg shadow-brand-500/20 disabled:opacity-50"
          >
            {loading ? 'Processing prepaid checkout...' : 'Confirm Pass Purchase'}
          </button>
        </form>

        {/* Active Passes Table */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-[#1F2E47] space-y-6">
          <div className="flex items-center justify-between border-b border-[#1F2E47]/60 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4.5 h-4.5 text-brand-500" />
              Prepaid Members Database
            </h3>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold font-mono">
              Total active: {subscriptions.length}
            </span>
          </div>

          {fetching ? (
            <div className="h-40 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#1F2E47] text-slate-500 uppercase font-mono tracking-wider">
                    <th className="pb-3 pr-2">Pass ID</th>
                    <th className="pb-3 px-2">Plate</th>
                    <th className="pb-3 px-2">Owner Profile</th>
                    <th className="pb-3 px-2">Valid Until</th>
                    <th className="pb-3 px-2">Plan</th>
                    <th className="pb-3 pl-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F2E47]/40">
                  {subscriptions.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-500">
                        No monthly subscriptions registered yet.
                      </td>
                    </tr>
                  ) : (
                    subscriptions.map((sub) => {
                      const isExpired = new Date(sub.endDate) < new Date();
                      return (
                        <tr key={sub._id} className="hover:bg-[#161F30]/20 transition-all">
                          <td className="py-4 pr-2 font-mono text-white">{sub.passId}</td>
                          <td className="py-4 px-2 font-mono text-brand-500 tracking-wider font-semibold">
                            {sub.bikeNumber}
                          </td>
                          <td className="py-4 px-2">
                            <div className="font-bold text-slate-300">{sub.ownerName}</div>
                            <div className="text-[10px] text-slate-500">{sub.phoneNumber}</div>
                          </td>
                          <td className="py-4 px-2">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-500" />
                              {new Date(sub.endDate).toLocaleDateString()}
                            </span>
                          </td>
                          <td className="py-4 px-2">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold border uppercase ${
                              sub.planName === 'VIP' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                              sub.planName === 'Premium' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                              'bg-brand-500/10 text-brand-400 border-brand-500/20'
                            }`}>
                              {sub.planName}
                            </span>
                          </td>
                          <td className="py-4 pl-2 text-right">
                            <button
                              onClick={() => setRenewingPass(sub)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#161F30] hover:bg-brand-500/10 hover:border-brand-500/20 border border-[#1F2E47] text-slate-300 hover:text-brand-500 transition-all flex items-center gap-1 ml-auto"
                              title="Renew prepaid membership"
                            >
                              <RefreshCcw className="w-3 h-3" />
                              <span className="font-bold text-[10px]">Renew</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* Prepaid Renewal Checkout Modal */}
      {renewingPass && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-md glass-panel p-6 rounded-3xl border border-[#1F2E47] space-y-6 relative overflow-hidden">
            {/* Design accents */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand-500/10 rounded-full filter blur-2xl" />

            <div className="flex items-center justify-between border-b border-[#1F2E47] pb-3">
              <h3 className="text-base font-bold text-white tracking-wide">Confirm Pass Renewal</h3>
              <button 
                onClick={() => setRenewingPass(null)}
                className="text-xs text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#161F30] border border-[#1F2E47] space-y-3 font-mono text-xs">
              <div className="flex justify-between border-b border-[#1F2E47]/50 pb-2">
                <span className="text-slate-500">MEMBER NAME:</span>
                <span className="font-bold text-slate-300">{renewingPass.ownerName}</span>
              </div>
              <div className="flex justify-between border-b border-[#1F2E47]/50 pb-2">
                <span className="text-slate-500">BIKE PLATE:</span>
                <span className="font-bold text-brand-500">{renewingPass.bikeNumber}</span>
              </div>
              <div className="flex justify-between border-b border-[#1F2E47]/50 pb-2">
                <span className="text-slate-500">PLAN TIER:</span>
                <span className="font-bold text-yellow-500 uppercase">{renewingPass.planName}</span>
              </div>
              <div className="flex justify-between text-sm pt-1">
                <span className="text-slate-300 font-bold uppercase">RENEWAL CHARGE:</span>
                <span className="font-black text-white">₹{getPlanPrice(renewingPass.planName)}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-3">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Payment Method
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['cash', 'card', 'upi'].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setRenewPaymentMethod(method)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all uppercase ${
                      renewPaymentMethod === method
                        ? 'bg-brand-500 border-transparent text-white'
                        : 'bg-[#161F30] border-[#1F2E47] text-slate-400 hover:text-white'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            {/* Simulated UPI QR Code on choice */}
            {renewPaymentMethod === 'upi' && (
              <div className="p-4 rounded-2xl bg-white flex flex-col items-center justify-center space-y-2 border border-brand-500/20">
                <svg className="w-24 h-24 text-slate-900" viewBox="0 0 100 100">
                  <rect width="100" height="100" fill="none" />
                  <rect width="25" height="25" fill="currentColor" />
                  <rect x="75" width="25" height="25" fill="currentColor" />
                  <rect y="75" width="25" height="25" fill="currentColor" />
                  <rect x="35" y="35" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="4" />
                  <rect x="45" y="45" width="10" height="10" fill="currentColor" />
                  <rect x="15" y="45" width="10" height="15" fill="currentColor" />
                  <rect x="45" y="15" width="15" height="10" fill="currentColor" />
                  <rect x="70" y="45" width="15" height="15" fill="currentColor" />
                  <rect x="45" y="70" width="15" height="15" fill="currentColor" />
                </svg>
                <span className="text-[10px] text-slate-900 font-bold uppercase tracking-wider">BHIM UPI SCANNER</span>
                <span className="text-[9px] text-slate-500 font-mono">Scan and Pay ₹{getPlanPrice(renewingPass.planName)} to renew</span>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRenewingPass(null)}
                className="flex-1 py-3 rounded-xl bg-[#161F30] hover:bg-[#1E2B43] border border-[#1F2E47] text-slate-300 font-bold text-xs transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={renewLoading}
                onClick={handleConfirmRenew}
                className="flex-1 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 active:scale-95 text-white font-bold text-xs transition-all shadow-lg shadow-brand-500/20"
              >
                {renewLoading ? 'Processing extension...' : 'Confirm & Renew'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
