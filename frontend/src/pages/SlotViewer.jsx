import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Grid, Sparkles, AlertTriangle, ShieldCheck, Hammer, HelpCircle } from 'lucide-react';

export default function SlotViewer() {
  const [slots, setSlots] = useState([]);
  const [activeFloor, setActiveFloor] = useState(1);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedSlotDetails, setSelectedSlotDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSlots = async () => {
    try {
      const data = await api.slots.getAll();
      setSlots(data);
    } catch (err) {
      console.error('Error loading slots:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlots();
    // Poll slots every 7 seconds for real-time occupancy updates
    const interval = setInterval(fetchSlots, 7000);
    return () => clearInterval(interval);
  }, []);

  const handleSlotClick = async (slot) => {
    setSelectedSlot(slot);
    setSelectedSlotDetails(null);
    
    if (slot.status === 'occupied') {
      try {
        // Fetch detailed active entries
        const entries = await api.entries.getAll();
        const activeEntry = entries.find(e => e.slotId === slot._id || e.slotId?._id === slot._id);
        if (activeEntry) {
          setSelectedSlotDetails(activeEntry);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleToggleMaintenance = async (slot) => {
    try {
      const newStatus = slot.status === 'maintenance' ? 'available' : 'maintenance';
      const updated = await api.slots.update(slot._id, { status: newStatus });
      setSlots(prev => prev.map(s => s._id === slot._id ? updated : s));
      setSelectedSlot(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredSlots = slots.filter(s => s.floor === activeFloor);

  const getSlotBorderColor = (slot) => {
    if (slot.status === 'maintenance') return 'border-slate-600 bg-slate-600/5 text-slate-400';
    if (slot.status === 'occupied') {
      if (slot.type === 'vip') return 'border-purple-500 bg-purple-500/5 text-purple-400';
      if (slot.type === 'reserved') return 'border-yellow-500 bg-yellow-500/5 text-yellow-400';
      return 'border-red-500 bg-red-500/5 text-red-400';
    }
    // Available colors
    if (slot.type === 'vip') return 'border-purple-500/20 bg-purple-500/5 text-purple-300/40 hover:border-purple-500 hover:bg-purple-500/10 hover:text-purple-400';
    if (slot.type === 'reserved') return 'border-yellow-500/20 bg-yellow-500/5 text-yellow-300/40 hover:border-yellow-500 hover:bg-yellow-500/10 hover:text-yellow-400';
    return 'border-emerald-500/20 bg-emerald-500/5 text-emerald-300/40 hover:border-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-400';
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-wide font-sans">
            Real-Time Slot Visualizer
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Dynamic floor map tracks lane configurations, VIP bays, and active occupancy indexes.
          </p>
        </div>

        {/* Floor Toggle Buttons */}
        <div className="flex bg-[#161F30] border border-[#1F2E47] rounded-xl p-1 shrink-0 w-fit">
          <button
            onClick={() => { setActiveFloor(1); setSelectedSlot(null); }}
            className={`px-6 py-2 rounded-lg text-xs font-extrabold tracking-wider transition-all duration-200 ${
              activeFloor === 1 ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            FLOOR 1 (GROUND)
          </button>
          <button
            onClick={() => { setActiveFloor(2); setSelectedSlot(null); }}
            className={`px-6 py-2 rounded-lg text-xs font-extrabold tracking-wider transition-all duration-200 ${
              activeFloor === 2 ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            FLOOR 2 (UPPER)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Floor Grid Map */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-[#1F2E47] space-y-6">
          <div className="flex items-center justify-between border-b border-[#1F2E47]/60 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Grid className="w-4 h-4 text-brand-500" />
              Lanes Layout Grid
            </h3>

            {/* Color indicators */}
            <div className="flex flex-wrap gap-3 text-[10px] text-slate-400 font-semibold uppercase">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-emerald-500/20 border border-emerald-500/40" />
                <span>Vacant</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-red-500/20 border border-red-500/40" />
                <span>Parked</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-purple-500/20 border border-purple-500/40" />
                <span>VIP bay</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-yellow-500/20 border border-yellow-500/40" />
                <span>Reserved</span>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="h-60 flex items-center justify-center">
              <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-4">
              {filteredSlots.map((slot) => (
                <button
                  key={slot._id}
                  onClick={() => handleSlotClick(slot)}
                  className={`aspect-square p-3 rounded-xl border flex flex-col justify-between items-center transition-all duration-200 relative ${getSlotBorderColor(slot)} ${
                    selectedSlot?.slotNumber === slot.slotNumber ? 'ring-2 ring-brand-500 ring-offset-2 ring-offset-[#0B0F19]' : ''
                  }`}
                >
                  <span className="text-[10px] uppercase font-mono tracking-wider font-semibold">
                    {slot.type}
                  </span>
                  
                  <span className="text-lg font-black tracking-wide font-sans">
                    {slot.slotNumber}
                  </span>

                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-[#0B0F19]/50 font-mono">
                    {slot.status}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Selected Slot Information Inspector */}
        <div className="glass-panel p-6 rounded-2xl border border-[#1F2E47] h-fit min-h-[350px] flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-white text-sm uppercase tracking-wider mb-4 border-b border-[#1F2E47] pb-3">
              Slot Inspector
            </h3>

            {!selectedSlot ? (
              <div className="flex flex-col items-center justify-center py-16 text-center text-slate-500 space-y-2">
                <HelpCircle className="w-8 h-8 text-slate-600" />
                <p className="text-xs font-semibold">No slot selected</p>
                <p className="text-[10px] text-slate-600 max-w-[200px] leading-normal">
                  Click on any layout cell above to inspect occupant metadata or override status.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-2xl font-black text-white">{selectedSlot.slotNumber}</h4>
                    <p className="text-[10px] text-slate-500 uppercase font-mono tracking-wider mt-0.5">
                      Floor {selectedSlot.floor} • {selectedSlot.type} TIER
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold capitalize ${
                    selectedSlot.status === 'available' ? 'bg-emerald-500/10 text-emerald-400' :
                    selectedSlot.status === 'occupied' ? 'bg-red-500/10 text-red-400' : 'bg-slate-500/10 text-slate-400'
                  }`}>
                    {selectedSlot.status}
                  </span>
                </div>

                {selectedSlot.status === 'occupied' && selectedSlotDetails ? (
                  /* Parked vehicle details */
                  <div className="p-4 rounded-xl bg-[#161F30] border border-[#1F2E47] space-y-3 font-mono text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">PARKING ID:</span>
                      <span className="font-bold text-white">{selectedSlotDetails.parkingId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">BIKE PLATE:</span>
                      <span className="font-bold text-brand-500">{selectedSlotDetails.bikeNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">OWNER:</span>
                      <span className="font-bold text-slate-300 truncate max-w-[130px]">{selectedSlotDetails.ownerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">CHECK-IN:</span>
                      <span className="font-bold text-slate-300">
                        {new Date(selectedSlotDetails.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ) : selectedSlot.status === 'maintenance' ? (
                  <div className="p-4 rounded-xl bg-slate-500/10 border border-slate-500/20 text-slate-400 flex items-center gap-2">
                    <Hammer className="w-4 h-4 shrink-0 animate-bounce" />
                    <span className="text-xs">This parking slot is currently flagged for maintenance.</span>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span className="text-xs">Parking slot is vacant and ready to allocate.</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {selectedSlot && (
            <div className="pt-6 border-t border-[#1F2E47] mt-6">
              <button
                disabled={selectedSlot.status === 'occupied'}
                onClick={() => handleToggleMaintenance(selectedSlot)}
                className={`w-full py-3 rounded-xl font-bold text-xs tracking-wider transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none ${
                  selectedSlot.status === 'maintenance'
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                    : 'bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400'
                }`}
              >
                {selectedSlot.status === 'maintenance' ? 'Complete Maintenance' : 'Flag Under Maintenance'}
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
