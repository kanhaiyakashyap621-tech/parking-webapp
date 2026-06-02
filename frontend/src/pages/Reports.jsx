import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { BarChart3, Calendar, Download, RefreshCcw, FileText, CheckCircle2 } from 'lucide-react';

export default function Reports() {
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'active', 'released'
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const data = await api.reports.getExportLogs();
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleCSVExport = () => {
    setSuccessMsg('');
    if (logs.length === 0) return;

    // Build standard CSV string
    const headers = ['Parking ID', 'Bike Number', 'Owner Name', 'Phone', 'Slot', 'Entry Time', 'Exit Time', 'Fee', 'Payment Status'];
    const rows = logs.map(e => [
      e.parkingId,
      e.bikeNumber,
      e.ownerName || 'Guest',
      e.phoneNumber || 'N/A',
      e.slotId?.slotNumber || e.slotNumber || 'Released',
      new Date(e.entryTime).toLocaleString(),
      e.exitTime ? new Date(e.exitTime).toLocaleString() : 'Parked',
      e.fee,
      e.paymentStatus
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.map(val => `"${val}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `smart_parking_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setSuccessMsg('CSV log summary generated and downloaded successfully.');
  };

  const filteredLogs = logs.filter(log => {
    if (filter === 'active') return !log.exitTime;
    if (filter === 'released') return log.exitTime;
    return true;
  });

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-wide font-sans">
            Reports & Audits
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Export station ledger summaries, compile vehicle logs, and audit active transactions.
          </p>
        </div>

        {/* Action triggers */}
        <div className="flex gap-3 shrink-0">
          <button
            onClick={fetchLogs}
            className="p-3 rounded-xl bg-[#161F30] hover:bg-[#1E2B43] border border-[#1F2E47] text-slate-300 transition-all flex items-center justify-center"
            title="Refresh database"
          >
            <RefreshCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handleCSVExport}
            disabled={logs.length === 0}
            className="px-5 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 active:scale-95 text-white font-bold text-xs tracking-wider transition-all shadow-lg shadow-brand-500/20 flex items-center gap-2 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            EXPORT EXCEL / CSV
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Logs Table */}
      <div className="glass-panel p-6 rounded-2xl border border-[#1F2E47] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1F2E47]/60 pb-4">
          
          {/* Tab Filters */}
          <div className="flex bg-[#161F30] border border-[#1F2E47] rounded-xl p-1 shrink-0 w-fit">
            {[
              { id: 'all', label: 'ALL LOGS' },
              { id: 'active', label: 'ACTIVE PARKING' },
              { id: 'released', label: 'BAY RELEASED' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-1.5 rounded-lg text-[10px] font-extrabold tracking-wider transition-all duration-200 uppercase ${
                  filter === tab.id ? 'bg-brand-500 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-[10px] text-slate-500 font-semibold font-mono uppercase">
            Shown: {filteredLogs.length} Records
          </span>
        </div>

        {loading ? (
          <div className="h-60 flex items-center justify-center">
            <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1F2E47] text-slate-500 uppercase font-mono tracking-wider">
                  <th className="pb-3 pr-2">Parking ID</th>
                  <th className="pb-3 px-2">Plate</th>
                  <th className="pb-3 px-2">Owner Profile</th>
                  <th className="pb-3 px-2">Slot</th>
                  <th className="pb-3 px-2">Checked In</th>
                  <th className="pb-3 px-2">Checked Out</th>
                  <th className="pb-3 px-2 text-right">Fee</th>
                  <th className="pb-3 pl-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F2E47]/40">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="py-12 text-center text-slate-500">
                      No matching records located in terminal databases.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log._id} className="hover:bg-[#161F30]/20 transition-all">
                      <td className="py-4 pr-2 font-mono text-white font-bold">{log.parkingId}</td>
                      <td className="py-4 px-2 font-mono text-brand-500 tracking-wider font-extrabold uppercase">
                        {log.bikeNumber}
                      </td>
                      <td className="py-4 px-2">
                        <div className="font-semibold text-slate-300">{log.ownerName}</div>
                        <div className="text-[10px] text-slate-500">{log.phoneNumber || 'Guest Account'}</div>
                      </td>
                      <td className="py-4 px-2 text-yellow-500 font-semibold">
                        {log.slotId?.slotNumber || log.slotNumber || 'Released'}
                      </td>
                      <td className="py-4 px-2 font-mono">
                        {new Date(log.entryTime).toLocaleDateString()}
                        <div className="text-[10px] text-slate-500">
                          {new Date(log.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td className="py-4 px-2 font-mono text-slate-400">
                        {log.exitTime ? (
                          <>
                            {new Date(log.exitTime).toLocaleDateString()}
                            <div className="text-[10px] text-slate-500">
                              {new Date(log.exitTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </>
                        ) : (
                          <span className="text-emerald-500 animate-pulse font-semibold">Parked</span>
                        )}
                      </td>
                      <td className="py-4 px-2 text-right font-mono text-slate-300 font-bold">
                        ₹{log.fee}
                      </td>
                      <td className="py-4 pl-2 text-right">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border capitalize ${
                          log.paymentStatus === 'paid'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                          {log.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
