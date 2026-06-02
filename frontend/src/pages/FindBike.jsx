import React, { useState } from 'react';
import { api } from '../services/api';
import { Search, Bike, Calendar, Clock, MapPin, BadgeHelp, CheckCircle2, CircleDollarSign } from 'lucide-react';

export default function FindBike() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setError('');
    setLoading(true);
    setSearched(true);
    try {
      const res = await api.entries.search(query.trim());
      setResults(res);
    } catch (err) {
      setError('Search lookup failed. Please verify connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-wide font-sans">
          Smart Vehicle Search
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Perform high-speed lookups across active check-ins and database transaction histories.
        </p>
      </div>

      {/* Search Input Bar */}
      <form onSubmit={handleSearch} className="flex gap-4">
        <div className="relative flex-grow">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input
            type="text"
            required
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="MH-12-AB-1234 or PK-290123"
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-[#161F30] border border-[#1F2E47] focus:border-brand-500 focus:outline-none text-white text-sm font-semibold transition-all shadow-lg"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-8 py-4 rounded-2xl bg-brand-500 hover:bg-brand-600 active:scale-95 text-white font-bold text-sm tracking-wide transition-all shadow-lg shadow-brand-500/20 disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Locate'}
        </button>
      </form>

      {/* Results Box */}
      {searched && (
        <div className="space-y-4">
          <h3 className="font-bold text-white text-sm uppercase tracking-wider pl-1">
            Search Matches ({results.length})
          </h3>

          {results.length === 0 ? (
            <div className="glass-panel p-8 rounded-2xl border border-[#1F2E47] text-center text-slate-500 space-y-2 flex flex-col items-center">
              <BadgeHelp className="w-10 h-10 text-slate-600" />
              <p className="text-sm font-semibold">No matches located</p>
              <p className="text-xs text-slate-600 max-w-xs leading-normal">
                Double check spelling or try scanning the original QR barcode receipts.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map((entry) => (
                <div key={entry._id} className="glass-panel p-6 rounded-2xl border border-[#1F2E47] flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-brand-500/35 transition-all">
                  
                  {/* Vehicle Details */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-500 shrink-0">
                      <Bike className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-lg font-black text-white tracking-widest font-mono uppercase">
                          {entry.bikeNumber}
                        </h4>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${
                          entry.exitTime
                            ? 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 animate-pulse'
                        }`}>
                          {entry.exitTime ? 'Released' : 'Currently Parked'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-semibold mt-1">
                        Owner: <span className="text-slate-300 font-bold">{entry.ownerName || 'Guest'}</span>
                        {entry.phoneNumber && ` • Phone: ${entry.phoneNumber}`}
                      </p>
                    </div>
                  </div>

                  {/* Core Metrics */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6 font-mono text-xs md:text-right">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Parking ID</span>
                      <span className="font-bold text-white text-sm">{entry.parkingId}</span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Assigned Slot</span>
                      <span className="font-bold text-yellow-500 text-sm flex items-center md:justify-end gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {entry.slotId?.slotNumber || 'Bay Released'}
                      </span>
                    </div>

                    <div className="space-y-1 col-span-2 md:col-span-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Session Duration</span>
                      <span className="text-slate-300 flex items-center md:justify-end gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {entry.exitTime 
                          ? `${Math.ceil((new Date(entry.exitTime) - new Date(entry.entryTime)) / 3600000)} Hour(s)`
                          : 'Ongoing check-in'}
                      </span>
                    </div>
                  </div>

                  {/* Fee status indicator */}
                  <div className="pt-4 md:pt-0 md:border-l border-[#1F2E47] md:pl-6 shrink-0 flex flex-col justify-center">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Billing Receipt</span>
                    <span className={`text-sm font-bold flex items-center gap-1.5 ${
                      entry.paymentStatus === 'paid' ? 'text-emerald-500' : 'text-red-400'
                    }`}>
                      <CircleDollarSign className="w-4 h-4" />
                      ₹{entry.fee} ({entry.paymentStatus === 'paid' ? 'Settled' : 'Dues Pending'})
                    </span>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
