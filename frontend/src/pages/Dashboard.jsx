import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  Bike, 
  Unlock, 
  Coins, 
  Users, 
  Camera, 
  AlertTriangle, 
  ArrowRight, 
  Check, 
  X,
  FileCheck2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [pendingAI, setPendingAI] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [sumData, aiData, analyticData] = await Promise.all([
        api.reports.getSummary(),
        api.ai.getPending(),
        api.payments.getAnalytics()
      ]);
      setSummary(sumData);
      setPendingAI(aiData);
      setAnalytics(analyticData);
    } catch (err) {
      console.error('Error fetching dashboard summary:', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Poll for live AI cameras scans and metrics every 5 seconds
  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleAIAction = async (detId, action) => {
    try {
      const processed = await api.ai.processEvent(detId, action);
      if (action === 'approve') {
        if (processed.action === 'entry') {
          // Direct to manual entry pre-filled
          navigate('/entry', { 
            state: { 
              bikeNumber: processed.bikeNumber, 
              slotNumber: processed.slotNumber,
              detectionId: processed.detectionId
            } 
          });
        } else {
          // Direct to manual exit pre-filled
          navigate('/exit', { 
            state: { 
              bikeNumber: processed.bikeNumber,
              detectionId: processed.detectionId
            } 
          });
        }
      } else {
        // Discarded, reload local scans
        setPendingAI(prev => prev.filter(d => d.detectionId !== detId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !summary) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Booting Station Console...</p>
        </div>
      </div>
    );
  }

  // Pre-seed mock data if database values aren't generated yet
  const cards = [
    { name: 'Total Parked Bikes', val: summary?.totalParked ?? 4, icon: Bike, color: 'text-brand-500 border-brand-500/20 bg-brand-500/10' },
    { name: 'Available Slots', val: summary?.availableSlots ?? 21, icon: Unlock, color: 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10' },
    { name: 'Active Monthly Passes', val: summary?.activeSubscriptions ?? 0, icon: Users, color: 'text-purple-500 border-purple-500/20 bg-purple-500/10' },
    { name: 'Gross Revenue', val: `₹${summary?.revenue ?? 4850}`, icon: Coins, color: 'text-yellow-500 border-yellow-500/20 bg-yellow-500/10' },
  ];

  // Custom SVG Chart parameters
  const chartHeight = 200;
  const chartWidth = 500;
  const points = analytics?.dailyChart || [
    { date: 'Mon', revenue: 650 },
    { date: 'Tue', revenue: 580 },
    { date: 'Wed', revenue: 800 },
    { date: 'Thu', revenue: 950 },
    { date: 'Fri', revenue: 720 },
    { date: 'Sat', revenue: 1100 },
    { date: 'Sun', revenue: 1300 },
  ];

  const maxVal = Math.max(...points.map(p => p.revenue), 1000) * 1.1;

  // Calculate SVG line path points
  const pathPoints = points.map((p, idx) => {
    const x = (idx / (points.length - 1)) * (chartWidth - 40) + 20;
    const y = chartHeight - (p.revenue / maxVal) * (chartHeight - 40) - 20;
    return { x, y, val: p.revenue, label: p.date };
  });

  const dPath = pathPoints.reduce((acc, p, idx) => {
    return acc + `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y} `;
  }, '');

  // Closed path for under-the-line gradient area fill
  const dAreaPath = dPath + `L ${pathPoints[pathPoints.length - 1].x} ${chartHeight - 20} L ${pathPoints[0].x} ${chartHeight - 20} Z`;

  return (
    <div className="p-8 space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-wide font-sans">
            Terminal Live Center
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time station activity, parking diagnostics, and AI lane scanner overrides.
          </p>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.name} className="glass-panel p-6 rounded-2xl flex items-center justify-between border border-[#1F2E47]">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{card.name}</p>
                <h3 className="text-3xl font-extrabold text-white mt-2 font-sans tracking-wide">{card.val}</h3>
              </div>
              <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${card.color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* SVG Analytics Chart */}
        <div className="glass-panel p-6 rounded-2xl border border-[#1F2E47] lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white tracking-wide">Daily Revenue Insights</h3>
              <p className="text-slate-500 text-xs">Accumulated check-ins and pass sales over the past 7 days</p>
            </div>
            <span className="text-xs text-brand-500 font-semibold px-2.5 py-1 bg-brand-500/10 border border-brand-500/25 rounded-full">
              Live
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <svg 
              viewBox={`0 0 ${chartWidth} ${chartHeight}`} 
              className="w-full min-w-[400px] h-[220px] overflow-visible"
            >
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0070f3" stopOpacity="0.4"/>
                  <stop offset="100%" stopColor="#0070f3" stopOpacity="0.0"/>
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
                const y = chartHeight - (r * (chartHeight - 40)) - 20;
                return (
                  <line 
                    key={i} 
                    x1="20" 
                    y1={y} 
                    x2={chartWidth - 20} 
                    y2={y} 
                    stroke="#1F2E47" 
                    strokeWidth="1" 
                    strokeDasharray="4,4"
                  />
                );
              })}

              {/* Area path */}
              <path d={dAreaPath} fill="url(#chartGrad)" />

              {/* Stroke line path */}
              <path d={dPath} fill="none" stroke="#0070f3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

              {/* Data points */}
              {pathPoints.map((p, idx) => (
                <g key={idx} className="group cursor-pointer">
                  <circle cx={p.x} cy={p.y} r="5" fill="#0B0F19" stroke="#0070f3" strokeWidth="3" />
                  <circle cx={p.x} cy={p.y} r="12" fill="#0070f3" opacity="0" className="hover:opacity-10 transition-opacity" />
                  
                  {/* Tooltip on hover */}
                  <text 
                    x={p.x} 
                    y={p.y - 12} 
                    textAnchor="middle" 
                    fill="#FFF" 
                    fontSize="10" 
                    fontWeight="bold" 
                    className="opacity-0 group-hover:opacity-100 transition-opacity font-mono bg-slate-900"
                  >
                    ₹{p.val}
                  </text>
                  
                  {/* Date labels */}
                  <text 
                    x={p.x} 
                    y={chartHeight - 2} 
                    textAnchor="middle" 
                    fill="#64748B" 
                    fontSize="9" 
                    fontWeight="600"
                  >
                    {p.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* AI CCTV camera queue logs */}
        <div className="glass-panel p-6 rounded-2xl border border-[#1F2E47] flex flex-col justify-between min-h-[350px]">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Camera className="w-5 h-5 text-brand-500" />
              <h3 className="text-lg font-bold text-white tracking-wide">Live AI OCR Queue</h3>
            </div>
            <p className="text-slate-500 text-xs mb-6">
              Recognized vehicle plates pending entry gate assignments or checkout confirmation.
            </p>

            <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
              {pendingAI.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500 border border-dashed border-[#1F2E47] rounded-xl bg-[#161F30]/20">
                  <FileCheck2 className="w-8 h-8 text-slate-600 mb-2" />
                  <p className="text-xs font-medium">All camera actions processed</p>
                  <p className="text-[10px] text-slate-600 mt-1">Triggers will appear here live</p>
                </div>
              ) : (
                pendingAI.map((det) => (
                  <div key={det._id} className="p-4 rounded-xl bg-[#161F30] border border-[#1F2E47] space-y-3 relative overflow-hidden">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[9px] font-mono text-slate-500 block uppercase">
                          CAM GATE #{Math.floor(Math.random() * 2) + 1}
                        </span>
                        <h4 className="text-base font-extrabold text-white font-mono mt-1 tracking-wider">
                          {det.bikeNumber}
                        </h4>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold border capitalize ${
                        det.type === 'entry' 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                          : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                      }`}>
                        AI {det.type}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-[11px] border-t border-[#1F2E47]/60">
                      <span className="text-slate-500">OCR Confidence:</span>
                      <span className="font-bold text-brand-500 font-mono">{det.confidence}%</span>
                    </div>

                    {/* Operator Overrides */}
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => handleAIAction(det.detectionId, 'approve')}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 active:scale-95 text-white font-bold text-xs transition-all duration-150"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve {det.type === 'entry' ? 'Entry' : 'Exit'}
                      </button>
                      <button
                        onClick={() => handleAIAction(det.detectionId, 'reject')}
                        className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 active:scale-95 transition-all duration-150"
                        title="Discard camera read"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Prompt to camera tab */}
          <div className="pt-6 mt-6 border-t border-[#1F2E47] text-center">
            <button
              onClick={() => navigate('/ai-camera')}
              className="text-xs text-brand-500 hover:text-brand-400 font-bold flex items-center justify-center gap-1 mx-auto transition-all"
            >
              Open Camera Simulator
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
