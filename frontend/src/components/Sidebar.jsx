import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  PlusCircle, 
  MinusCircle, 
  Grid, 
  CreditCard, 
  Camera, 
  Search, 
  BarChart2, 
  Settings, 
  LogOut 
} from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();
  const { logout, user, isAdmin } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Bike Entry', path: '/entry', icon: PlusCircle },
    { name: 'Bike Exit', path: '/exit', icon: MinusCircle },
    { name: 'Slot Visualizer', path: '/slots', icon: Grid },
    { name: 'Monthly Pass', path: '/monthly-pass', icon: CreditCard },
    { name: 'AI CCTV Console', path: '/ai-camera', icon: Camera },
    { name: 'Find Bike', path: '/find-bike', icon: Search },
    { name: 'Reports', path: '/reports', icon: BarChart2 },
  ];

  if (isAdmin) {
    menuItems.push({ name: 'Admin Console', path: '/admin-panel', icon: Settings });
  }

  return (
    <aside className="w-64 min-h-screen bg-[#0E1524] border-r border-[#1F2E47] flex flex-col justify-between sticky top-0">
      <div>
        {/* Title Logo */}
        <div className="p-6 border-b border-[#1F2E47]">
          <Link to="/" className="flex items-center gap-3">
            <span className="text-2xl">🚴</span>
            <div>
              <h1 className="font-extrabold text-lg text-white leading-tight tracking-wide font-sans">
                SMART<span className="text-brand-500">AI</span>
              </h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Parking System</p>
            </div>
          </Link>
        </div>

        {/* User Card */}
        <div className="px-6 py-4 border-b border-[#1F2E47] bg-[#161F30]/40 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-brand-500/20 border border-brand-500/40 flex items-center justify-center font-bold text-brand-500 font-sans">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <h4 className="font-semibold text-sm text-slate-200 truncate">{user?.name}</h4>
            <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full capitalize ${
              isAdmin ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
            }`}>
              {user?.role}
            </span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                  isActive 
                    ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20 font-semibold' 
                    : 'text-slate-400 hover:text-white hover:bg-[#161F30]'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 w-1 h-6 bg-white rounded-r-full" />
                )}
                <Icon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-105 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-brand-500'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Logout Footer */}
      <div className="p-4 border-t border-[#1F2E47]">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
