import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import { Bell, ShieldAlert, CircleDot, Clock } from 'lucide-react';

export default function Navbar() {
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const fetchNotifs = async () => {
    try {
      const list = await api.notifications.getAll();
      setNotifications(list);
    } catch (err) {
      console.error('Error fetching notifications:', err.message);
    }
  };

  // Poll for notifications every 6 seconds to capture live AI camera entries/exits
  useEffect(() => {
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 6000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkAllRead = async () => {
    try {
      await api.notifications.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await api.notifications.markRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const getAlertColor = (type) => {
    switch (type) {
      case 'ai_alert': return 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20';
      case 'entry': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'exit': return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
    }
  };

  return (
    <header className="h-20 bg-[#0E1524]/60 backdrop-blur-md border-b border-[#1F2E47] px-8 flex items-center justify-between sticky top-0 z-50">
      <div>
        <h2 className="text-xl font-bold text-white tracking-wide font-sans">
          Parking Control Console
        </h2>
        <div className="flex items-center gap-1.5 text-slate-500 text-xs mt-0.5">
          <CircleDot className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
          <span>Station Terminal: Active</span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Real-time Clock */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#161F30] border border-[#1F2E47] text-slate-300 text-xs">
          <Clock className="w-3.5 h-3.5 text-brand-500" />
          <span className="font-mono">
            {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>

        {/* Notification Bell popover */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="w-10 h-10 rounded-xl bg-[#161F30] hover:bg-[#1C283F] border border-[#1F2E47] flex items-center justify-center relative transition-all duration-200"
          >
            <Bell className={`w-5 h-5 ${unreadCount > 0 ? 'text-brand-500 animate-bounce' : 'text-slate-400'}`} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5.5 h-5.5 bg-red-500 border-2 border-[#0B0F19] rounded-full flex items-center justify-center font-bold text-[9px] text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-3 w-80 rounded-2xl bg-[#0E1524] border border-[#1F2E47] shadow-2xl p-4 z-50 overflow-hidden">
              <div className="flex items-center justify-between pb-3 border-b border-[#1F2E47] mb-3">
                <h4 className="font-bold text-sm text-white">Alert Center</h4>
                {unreadCount > 0 && (
                  <button 
                    onClick={handleMarkAllRead}
                    className="text-xs text-brand-500 hover:text-brand-400 font-semibold"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                {notifications.length === 0 ? (
                  <div className="py-6 text-center text-slate-500 text-xs">
                    No active parking alerts.
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif._id}
                      onClick={() => handleMarkRead(notif._id)}
                      className={`p-3 rounded-xl border text-xs cursor-pointer transition-all duration-200 ${
                        notif.isRead 
                          ? 'bg-[#161F30]/40 border-transparent opacity-60' 
                          : 'bg-[#161F30] border-[#1F2E47] hover:border-brand-500/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold capitalize mt-0.5 shrink-0 ${getAlertColor(notif.type)}`}>
                            {notif.type === 'ai_alert' ? 'AI CCTV' : notif.type}
                          </span>
                          <div>
                            <h5 className="font-bold text-slate-200">{notif.title}</h5>
                            <p className="text-slate-400 mt-1 leading-normal text-[11px]">{notif.message}</p>
                          </div>
                        </div>
                        {!notif.isRead && (
                          <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0 mt-1" />
                        )}
                      </div>
                      <p className="text-[9px] text-slate-500 mt-1.5 text-right font-mono">
                        {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
