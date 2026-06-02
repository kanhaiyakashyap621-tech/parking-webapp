import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { 
  Bike, 
  Clock, 
  Coins, 
  CreditCard, 
  Receipt, 
  ArrowLeft, 
  QrCode, 
  AlertCircle,
  ShieldCheck
} from 'lucide-react';

export default function ExitForm() {
  const location = useLocation();
  const navigate = useNavigate();

  const [bikeNumber, setBikeNumber] = useState('');
  const [parkingId, setParkingId] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [billDetails, setBillDetails] = useState(null);
  
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [confirming, setConfirming] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [detectionId, setDetectionId] = useState(null);

  // Pre-fill if routed from Dashboard live camera
  useEffect(() => {
    if (location.state) {
      if (location.state.bikeNumber) {
        setBikeNumber(location.state.bikeNumber);
        // Automatically calculate bill
        handleCalculate({ bikeNumber: location.state.bikeNumber });
      }
      if (location.state.detectionId) {
        setDetectionId(location.state.detectionId);
      }
    }
  }, [location.state]);

  const handleCalculate = async (overrideData = null) => {
    setError('');
    setLoading(true);
    setBillDetails(null);
    try {
      const payload = overrideData || {
        bikeNumber: bikeNumber || undefined,
        parkingId: parkingId || undefined
      };
      
      const res = await api.entries.prepareExit(payload);
      setBillDetails(res);
    } catch (err) {
      setError(err.response?.data?.message || 'No active parking log found for input query.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmExit = async () => {
    setError('');
    setConfirming(true);
    try {
      const res = await api.entries.confirmExit({
        parkingId: billDetails.parkingId,
        fee: billDetails.fee,
        paymentMethod
      });

      // Clear AI camera scanned log if exists
      if (detectionId) {
        await api.ai.finalizeEvent(detectionId);
      }

      setReceipt(res);
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed. Please retry.');
    } finally {
      setConfirming(false);
    }
  };

  const handleReset = () => {
    setBikeNumber('');
    setParkingId('');
    setBillDetails(null);
    setReceipt(null);
    setDetectionId(null);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-wide font-sans">
          Checkout & Exit Portal
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Perform duration math, apply subscription price waivers, process bills, and release slot locks.
        </p>
      </div>

      {receipt ? (
        /* Animated Success Checkout Receipt */
        <div className="max-w-md mx-auto glass-panel p-6 rounded-3xl border border-brand-500/30 space-y-6 relative overflow-hidden">
          {/* Decorative Purple Glow */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500/10 rounded-full filter blur-2xl" />
          
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-500 mb-4">
              <Receipt className="w-6 h-6 animate-pulse" />
            </div>
            <h3 className="text-lg font-bold text-white tracking-wide">Exit Session Finalized</h3>
            <p className="text-slate-500 text-xs mt-1">Lane gate unlocked, vehicle released from bay</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#0B0F19] border border-[#1F2E47] space-y-4 font-mono text-xs">
            <div className="flex justify-between border-b border-[#1F2E47]/50 pb-2">
              <span className="text-slate-500">PARKING ID:</span>
              <span className="font-bold text-white">{receipt.parkingId}</span>
            </div>
            <div className="flex justify-between border-b border-[#1F2E47]/50 pb-2">
              <span className="text-slate-500">BIKE PLATE:</span>
              <span className="font-bold text-brand-500">{receipt.bikeNumber}</span>
            </div>
            <div className="flex justify-between border-b border-[#1F2E47]/50 pb-2">
              <span className="text-slate-500">PAID FEE:</span>
              <span className="font-bold text-emerald-500">₹{receipt.fee}</span>
            </div>
            <div className="flex justify-between pb-2 border-b border-[#1F2E47]/50">
              <span className="text-slate-500">METHOD:</span>
              <span className="font-bold text-slate-300 capitalize">{paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">RELEASE TIME:</span>
              <span className="font-bold text-slate-300">
                {new Date().toLocaleString([], { hour12: true })}
              </span>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleReset}
              className="flex-1 py-3 rounded-xl bg-[#161F30] hover:bg-[#1E2B43] border border-[#1F2E47] text-slate-300 font-bold text-xs transition-all"
            >
              Checkout Another
            </button>
            <button
              onClick={() => navigate('/')}
              className="flex-1 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs transition-all shadow-lg shadow-brand-500/20"
            >
              Go to Console
            </button>
          </div>
        </div>
      ) : billDetails ? (
        /* Bill details page */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-[#1F2E47] space-y-6">
            <div className="flex items-center justify-between border-b border-[#1F2E47] pb-4">
              <h3 className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
                <Receipt className="w-5 h-5 text-brand-500" />
                Parking Checkout Bill
              </h3>
              <button 
                onClick={() => setBillDetails(null)}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
            </div>

            {/* Bill Summary Grid */}
            <div className="grid grid-cols-2 gap-6 text-sm border-b border-[#1F2E47] pb-6">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Parking ID</span>
                <p className="font-bold text-white font-mono">{billDetails.parkingId}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Vehicle Plate</span>
                <p className="font-bold text-brand-500 font-mono tracking-widest">{billDetails.bikeNumber}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Allocated Slot</span>
                <p className="font-bold text-yellow-500">{billDetails.slotNumber}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Hourly Tier Rate</span>
                <p className="font-bold text-slate-300">₹{billDetails.hourlyRate}/hour</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Check-In Time</span>
                <p className="text-slate-300 text-xs">{new Date(billDetails.entryTime).toLocaleString()}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Parking Duration</span>
                <p className="font-bold text-slate-300 flex items-center gap-1">
                  <Clock className="w-4 h-4 text-brand-500" />
                  {billDetails.durationHours} Hour(s)
                </p>
              </div>
            </div>

            {/* Monthly Pass Recognition Banner */}
            {billDetails.hasPass && (
              <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 shrink-0 animate-pulse" />
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider">Active Monthly Pass Detected</h4>
                  <p className="text-[11px] text-purple-300/80 leading-normal mt-0.5">
                    This vehicle has an active monthly plan subscription. Parking fees are completely waived (₹0).
                  </p>
                </div>
              </div>
            )}

            {/* Price Calculations */}
            <div className="flex justify-between items-center p-4 rounded-xl bg-[#161F30] border border-[#1F2E47]">
              <span className="text-sm font-bold text-slate-300 uppercase">Gross Outstanding Fee</span>
              <span className="text-3xl font-extrabold text-white font-mono tracking-wide">
                ₹{billDetails.fee}
              </span>
            </div>

            {/* Checkout confirmation triggers */}
            <div className="flex gap-4 pt-4 border-t border-[#1F2E47]">
              <button
                type="button"
                onClick={() => setBillDetails(null)}
                className="flex-1 py-3 rounded-xl bg-[#161F30] hover:bg-[#1E2B43] border border-[#1F2E47] text-slate-300 font-bold text-sm transition-all"
              >
                Back
              </button>
              <button
                type="button"
                disabled={confirming}
                onClick={handleConfirmExit}
                className="flex-1 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 active:scale-95 text-white font-bold text-sm transition-all shadow-lg shadow-brand-500/20"
              >
                {confirming ? 'Releasing gate locks...' : 'Process Gate Release'}
              </button>
            </div>
          </div>

          {/* Payment Selection Portal */}
          <div className="glass-panel p-6 rounded-2xl border border-[#1F2E47] space-y-6 h-fit">
            <h3 className="font-bold text-white text-sm uppercase tracking-wider flex items-center gap-2">
              <Coins className="w-4.5 h-4.5 text-brand-500" />
              Settlement Mode
            </h3>
            
            {/* Pay methods list */}
            <div className="space-y-2">
              {[
                { id: 'cash', label: 'Cash Payment' },
                { id: 'card', label: 'Credit/Debit Card' },
                { id: 'upi', label: 'UPI Terminal QR' },
                { id: 'online', label: 'Net Banking' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  disabled={billDetails.fee === 0}
                  className={`w-full p-4 rounded-xl border flex items-center justify-between text-xs font-semibold transition-all ${
                    paymentMethod === m.id
                      ? 'bg-brand-500 border-transparent text-white font-bold'
                      : 'bg-[#161F30] border-[#1F2E47] text-slate-400 hover:text-white hover:border-[#1E2B43]'
                  } disabled:opacity-50 disabled:pointer-events-none`}
                >
                  {m.label}
                  {paymentMethod === m.id && <span className="w-2 h-2 rounded-full bg-white animate-ping" />}
                </button>
              ))}
            </div>

            {/* UPI QR Code Mock on choice */}
            {paymentMethod === 'upi' && billDetails.fee > 0 && (
              <div className="p-4 rounded-2xl bg-white flex flex-col items-center justify-center space-y-2 border border-brand-500/20">
                <svg className="w-28 h-28 text-slate-900" viewBox="0 0 100 100">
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
                <span className="text-[10px] text-slate-900 font-bold uppercase tracking-wider">BHIM UPI QR</span>
                <span className="text-[9px] text-slate-500 font-mono">Scan & Pay ₹{billDetails.fee}</span>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Checkout Search Query */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-[#1F2E47] space-y-6">
            <h3 className="text-lg font-bold text-white tracking-wide border-b border-[#1F2E47] pb-3 mb-2 flex items-center gap-2">
              <Bike className="w-5 h-5 text-brand-500" />
              Session Billing Search
            </h3>

            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Lookup by Bike Plate
                </label>
                <div className="relative">
                  <Bike className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={bikeNumber}
                    onChange={(e) => {
                      setBikeNumber(e.target.value.toUpperCase());
                      setParkingId('');
                    }}
                    placeholder="MH-12-AB-1234"
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-sm tracking-widest font-mono transition-all"
                  />
                </div>
              </div>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-[#1F2E47]/60"></div>
                <span className="flex-shrink mx-4 text-xs font-bold text-slate-500 uppercase">OR</span>
                <div className="flex-grow border-t border-[#1F2E47]/60"></div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Lookup by Parking ID
                </label>
                <div className="relative">
                  <QrCode className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={parkingId}
                    onChange={(e) => {
                      setParkingId(e.target.value);
                      setBikeNumber('');
                    }}
                    placeholder="PK-100234"
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-sm font-mono transition-all"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => handleCalculate()}
              disabled={loading || (!bikeNumber && !parkingId)}
              className="w-full py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 active:scale-95 text-white font-bold text-sm tracking-wide transition-all shadow-lg shadow-brand-500/20 disabled:opacity-50"
            >
              {loading ? 'Finding outstanding logs...' : 'Calculate Checkout Bill'}
            </button>
          </div>

          {/* Guidelines Sidebar */}
          <div className="glass-panel p-6 rounded-2xl border border-[#1F2E47] space-y-4 h-fit">
            <h3 className="font-bold text-white text-sm uppercase tracking-wider">Instructions</h3>
            <ul className="text-xs text-slate-400 space-y-3 list-disc pl-4 leading-normal">
              <li>Input license plate or QR-parking receipt code to search active slots.</li>
              <li>Elapsed parking time calculates immediately to round up to the nearest hour.</li>
              <li>Accept UPI scan payments, cash checkout, or debit card settlements at operator desks.</li>
              <li>Releasing the gate auto-clears slot allocation markers in the terminal visualizer.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
