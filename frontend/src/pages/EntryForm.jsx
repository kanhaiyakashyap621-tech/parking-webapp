import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { 
  Bike, 
  User, 
  Phone, 
  Grid, 
  Sparkles, 
  CheckCircle2, 
  QrCode, 
  Download, 
  ArrowLeft 
} from 'lucide-react';

export default function EntryForm() {
  const location = useLocation();
  const navigate = useNavigate();

  const [bikeNumber, setBikeNumber] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [slotNumber, setSlotNumber] = useState('');
  const [slotType, setSlotType] = useState('regular');
  
  const [loading, setLoading] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [error, setError] = useState('');
  const [successReceipt, setSuccessReceipt] = useState(null);
  
  const [allSlots, setAllSlots] = useState([]);
  const [detectionId, setDetectionId] = useState(null);

  useEffect(() => {
    const loadSlots = async () => {
      try {
        const slots = await api.slots.getAll();
        setAllSlots(slots.filter(s => s.status === 'available'));
      } catch (err) {
        console.error(err);
      }
    };
    loadSlots();
  }, []);

  // Pre-fill if routed from AI queue detection
  useEffect(() => {
    if (location.state) {
      if (location.state.bikeNumber) setBikeNumber(location.state.bikeNumber);
      if (location.state.slotNumber) setSlotNumber(location.state.slotNumber);
      if (location.state.detectionId) setDetectionId(location.state.detectionId);
    }
  }, [location.state]);

  const handleSuggestSlot = async () => {
    setError('');
    setSuggesting(true);
    try {
      const bestSlot = await api.slots.suggest(slotType);
      setSlotNumber(bestSlot.slotNumber);
    } catch (err) {
      setError(err.response?.data?.message || 'No available slots found for selected tier.');
    } finally {
      setSuggesting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.entries.createEntry({
        bikeNumber,
        ownerName,
        phoneNumber,
        slotNumber
      });

      // If this was an AI detection process, finalize it
      if (detectionId) {
        await api.ai.finalizeEvent(detectionId);
      }

      setSuccessReceipt(res.entry);
    } catch (err) {
      setError(err.response?.data?.message || 'Check-in failed. Please verify slot status.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setBikeNumber('');
    setOwnerName('');
    setPhoneNumber('');
    setSlotNumber('');
    setSuccessReceipt(null);
    setDetectionId(null);
    // Reload slots
    api.slots.getAll().then(slots => setAllSlots(slots.filter(s => s.status === 'available')));
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-wide font-sans">
          Vehicle Check-In Portal
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Register incoming bikes, suggest close proximity slots, and print active check-in QR tickets.
        </p>
      </div>

      {successReceipt ? (
        /* Animated Success Ticket Receipt Card */
        <div className="max-w-md mx-auto glass-panel p-6 rounded-3xl border border-emerald-500/30 space-y-6 relative overflow-hidden">
          {/* Decorative Green Glow */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/10 rounded-full filter blur-2xl" />
          
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
              <CheckCircle2 className="w-6 h-6 animate-pulse" />
            </div>
            <h3 className="text-lg font-bold text-white tracking-wide">Vehicle Registered successfully</h3>
            <p className="text-slate-500 text-xs mt-1">Scan QR code at exit for automated billing checkout</p>
          </div>

          {/* Ticket Body */}
          <div className="p-4 rounded-2xl bg-[#0B0F19] border border-[#1F2E47] space-y-4 font-mono text-xs">
            <div className="flex justify-between border-b border-[#1F2E47]/50 pb-2">
              <span className="text-slate-500">PARKING ID:</span>
              <span className="font-bold text-white">{successReceipt.parkingId}</span>
            </div>
            <div className="flex justify-between border-b border-[#1F2E47]/50 pb-2">
              <span className="text-slate-500">VEHICLE PLATE:</span>
              <span className="font-bold text-brand-500">{successReceipt.bikeNumber}</span>
            </div>
            <div className="flex justify-between border-b border-[#1F2E47]/50 pb-2">
              <span className="text-slate-500">OWNER NAME:</span>
              <span className="font-bold text-slate-300 truncate max-w-[150px]">{successReceipt.ownerName}</span>
            </div>
            <div className="flex justify-between border-b border-[#1F2E47]/50 pb-2">
              <span className="text-slate-500">ALLOCATED SLOT:</span>
              <span className="font-bold text-yellow-500">{slotNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">ENTRY TIME:</span>
              <span className="font-bold text-slate-300">
                {new Date(successReceipt.entryTime).toLocaleString([], { hour12: true })}
              </span>
            </div>

            {/* Mock QR Representation */}
            <div className="pt-4 flex flex-col items-center justify-center border-t border-dashed border-[#1F2E47]">
              <div className="p-4 rounded-xl bg-white flex items-center justify-center shadow-lg">
                {/* SVG QR Code Pattern Mock */}
                <svg className="w-32 h-32 text-slate-900" viewBox="0 0 100 100">
                  <rect width="100" height="100" fill="none" />
                  <rect width="25" height="25" fill="currentColor" />
                  <rect x="75" width="25" height="25" fill="currentColor" />
                  <rect y="75" width="25" height="25" fill="currentColor" />
                  {/* Outer boundaries */}
                  <rect x="35" y="35" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="4" />
                  {/* Micro pixels */}
                  <rect x="45" y="45" width="10" height="10" fill="currentColor" />
                  <rect x="15" y="45" width="10" height="15" fill="currentColor" />
                  <rect x="45" y="15" width="15" height="10" fill="currentColor" />
                  <rect x="70" y="45" width="15" height="15" fill="currentColor" />
                  <rect x="45" y="70" width="15" height="15" fill="currentColor" />
                </svg>
              </div>
              <span className="text-[10px] text-slate-600 mt-2 tracking-widest uppercase">Digital Parking Pass</span>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleReset}
              className="flex-1 py-3 rounded-xl bg-[#161F30] hover:bg-[#1E2B43] border border-[#1F2E47] text-slate-300 font-bold text-xs transition-all"
            >
              Check In Another
            </button>
            <button
              onClick={() => navigate('/')}
              className="flex-1 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs transition-all shadow-lg shadow-brand-500/20"
            >
              Go to Console
            </button>
          </div>
        </div>
      ) : (
        /* Check-In Input Form */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form onSubmit={handleSubmit} className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-[#1F2E47] space-y-6">
            <h3 className="text-lg font-bold text-white tracking-wide border-b border-[#1F2E47] pb-3 mb-2 flex items-center gap-2">
              <Bike className="w-5 h-5 text-brand-500" />
              Check-In Registration
            </h3>

            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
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
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-sm tracking-widest font-mono transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Owner Name (Optional)
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-sm transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Phone Number (Optional)
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="9876543210"
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-sm transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Manual Slot Number
                </label>
                <div className="relative">
                  <Grid className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <select
                    value={slotNumber}
                    onChange={(e) => setSlotNumber(e.target.value)}
                    required
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-sm transition-all"
                  >
                    <option value="">Select available slot</option>
                    {allSlots.map((s) => (
                      <option key={s._id} value={s.slotNumber}>
                        {s.slotNumber} ({s.type.toUpperCase()} - Floor {s.floor})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Nearest Slot Proximity Suggester */}
            <div className="p-4 rounded-xl bg-[#161F30]/40 border border-[#1F2E47] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-brand-500" />
                  Smart Proximity Suggester
                </h4>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Let AI find the nearest vacant parking slot based on desired priority.
                </p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <select
                  value={slotType}
                  onChange={(e) => setSlotType(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#161F30] border border-[#1F2E47] text-xs text-slate-300 focus:outline-none"
                >
                  <option value="regular">Regular Lane</option>
                  <option value="vip">VIP Lane</option>
                  <option value="reserved">Reserved Lane</option>
                </select>
                <button
                  type="button"
                  disabled={suggesting}
                  onClick={handleSuggestSlot}
                  className="px-4 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 active:scale-95 text-white font-bold text-xs transition-all shrink-0"
                >
                  {suggesting ? 'Finding...' : 'Suggest Slot'}
                </button>
              </div>
            </div>

            <div className="flex gap-4 border-t border-[#1F2E47] pt-6">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="flex-1 py-3 rounded-xl bg-[#161F30] hover:bg-[#1E2B43] border border-[#1F2E47] text-slate-300 font-bold text-sm transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 active:scale-95 text-white font-bold text-sm transition-all shadow-lg shadow-brand-500/20"
              >
                {loading ? 'Creating Parking Session...' : 'Confirm Check-In'}
              </button>
            </div>
          </form>

          {/* Quick FAQ / Guide */}
          <div className="glass-panel p-6 rounded-2xl border border-[#1F2E47] space-y-4 h-fit">
            <h3 className="font-bold text-white text-sm uppercase tracking-wider">Instructions</h3>
            <ul className="text-xs text-slate-400 space-y-3 list-disc pl-4 leading-normal">
              <li>Enter exact registration details to avoid mismatching exit cameras.</li>
              <li>Monthly pass users will automatically bypass parking fees at exit based on registration plate checks.</li>
              <li>Press <strong className="text-brand-500">Suggest Slot</strong> to automatically parse floor layouts and lock the closest available spot.</li>
              <li>Hand printed QR ticket receipts to users or display on their dashboard for scanner lanes.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
