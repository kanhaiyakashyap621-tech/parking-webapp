import React, { useState } from 'react';
import { api } from '../services/api';
import { Settings, UserPlus, Grid, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';

export default function AdminSettings() {
  // Staff registration states
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffLoading, setStaffLoading] = useState(false);
  
  // Slot configuration states
  const [slotNumber, setSlotNumber] = useState('');
  const [slotFloor, setSlotFloor] = useState(1);
  const [slotType, setSlotType] = useState('regular');
  const [slotLoading, setSlotLoading] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRegisterStaff = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setStaffLoading(true);
    try {
      await api.auth.register(staffName, staffEmail, staffPassword, 'staff');
      setSuccess(`Operator account for ${staffName} registered successfully.`);
      setStaffName('');
      setStaffEmail('');
      setStaffPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create operator account.');
    } finally {
      setStaffLoading(false);
    }
  };

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSlotLoading(true);
    try {
      await api.slots.create({
        slotNumber: slotNumber.toUpperCase(),
        floor: Number(slotFloor),
        type: slotType
      });
      setSuccess(`Parking Slot ${slotNumber.toUpperCase()} initialized on Floor ${slotFloor}.`);
      setSlotNumber('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initialize parking slot.');
    } finally {
      setSlotLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-wide font-sans">
          Admin Control Center
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Manage station staff, configure parking layout limits, and view hourly pricing guidelines.
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Create Operator Account */}
        <form onSubmit={handleRegisterStaff} className="glass-panel p-6 rounded-2xl border border-[#1F2E47] space-y-5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-[#1F2E47] pb-3 mb-2 flex items-center gap-2">
            <UserPlus className="w-4.5 h-4.5 text-brand-500" />
            Add Staff Operator
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Operator Name
              </label>
              <input
                type="text"
                required
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="Rohan Shinde"
                className="w-full px-4 py-2.5 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-xs transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                value={staffEmail}
                onChange={(e) => setStaffEmail(e.target.value)}
                placeholder="rohan@smartparking.com"
                className="w-full px-4 py-2.5 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-xs transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Secure Password
              </label>
              <input
                type="password"
                required
                value={staffPassword}
                onChange={(e) => setStaffPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-xs transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={staffLoading}
            className="w-full py-3 rounded-xl bg-brand-500 hover:bg-brand-600 active:scale-95 text-white font-bold text-xs tracking-wider transition-all shadow-lg"
          >
            {staffLoading ? 'Saving operator account...' : 'Create Account'}
          </button>
        </form>

        {/* Configure Slots */}
        <form onSubmit={handleCreateSlot} className="glass-panel p-6 rounded-2xl border border-[#1F2E47] space-y-5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-[#1F2E47] pb-3 mb-2 flex items-center gap-2">
            <Grid className="w-4.5 h-4.5 text-brand-500" />
            Configure New Parking Slot
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Slot Label (e.g. A-112, V-106)
              </label>
              <input
                type="text"
                required
                value={slotNumber}
                onChange={(e) => setSlotNumber(e.target.value)}
                placeholder="A-111"
                className="w-full px-4 py-2.5 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-xs font-mono uppercase transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Floor Level
                </label>
                <select
                  value={slotFloor}
                  onChange={(e) => setSlotFloor(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-slate-300 text-xs transition-all"
                >
                  <option value={1}>Floor 1 (Ground)</option>
                  <option value={2}>Floor 2 (Upper)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Slot Category Tier
                </label>
                <select
                  value={slotType}
                  onChange={(e) => setSlotType(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-slate-300 text-xs transition-all"
                >
                  <option value="regular">Regular Lane</option>
                  <option value="reserved">Reserved Lane</option>
                  <option value="vip">VIP Lane</option>
                </select>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={slotLoading}
            className="w-full py-3 rounded-xl bg-brand-500 hover:bg-brand-600 active:scale-95 text-white font-bold text-xs tracking-wider transition-all shadow-lg"
          >
            {slotLoading ? 'Initializing bay...' : 'Initialize Slot'}
          </button>
        </form>

        {/* Global Pricing Policies */}
        <div className="glass-panel p-6 rounded-2xl border border-[#1F2E47] space-y-4 md:col-span-2">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-brand-500" />
            Global Pricing Policies & Rules
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2 font-mono text-xs">
            <div className="p-4 rounded-xl bg-[#161F30]/40 border border-[#1F2E47] text-center">
              <h4 className="text-[10px] text-slate-500 uppercase tracking-widest mb-1.5">Regular Lane</h4>
              <p className="text-lg font-black text-white">₹20 / Hour</p>
              <p className="text-[9px] text-slate-500 mt-1 leading-normal">Waived entirely for Standard monthly passes.</p>
            </div>
            <div className="p-4 rounded-xl bg-[#161F30]/40 border border-[#1F2E47] text-center">
              <h4 className="text-[10px] text-slate-500 uppercase tracking-widest mb-1.5">Reserved Lane</h4>
              <p className="text-lg font-black text-yellow-500">₹40 / Hour</p>
              <p className="text-[9px] text-slate-500 mt-1 leading-normal">Waived entirely for Premium monthly passes.</p>
            </div>
            <div className="p-4 rounded-xl bg-[#161F30]/40 border border-[#1F2E47] text-center">
              <h4 className="text-[10px] text-slate-500 uppercase tracking-widest mb-1.5">VIP Lane</h4>
              <p className="text-lg font-black text-purple-500">₹60 / Hour</p>
              <p className="text-[9px] text-slate-500 mt-1 leading-normal">Waived entirely for VIP monthly passes.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
