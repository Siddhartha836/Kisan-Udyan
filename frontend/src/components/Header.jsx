import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getNotifications, markNotificationRead } from '../api';
import { Bell, Search, ShieldCheck, MapPin, Sprout, User } from 'lucide-react';

export default function Header({ search, setSearch, stateFilter, setStateFilter, onOpenProfile, onNavigate }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showDrawer, setShowDrawer] = useState(false);

  const isFarmer = user?.role === 'FARMER';

  const fetchAlerts = useCallback(() => {
    getNotifications()
      .then(res => setNotifications(res.data || []))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      fetchAlerts();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
      {/* Header Context: Personal Farm ID for Farmer, or Search & Filter for Admins */}
      {isFarmer ? (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800">
            <MapPin className="w-3.5 h-3.5 text-emerald-600" />
            <span>{user?.district || user?.farmer_profile?.district || 'Nashik'}, {user?.state || user?.farmer_profile?.state || 'Maharashtra'}</span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
            <User className="w-3.5 h-3.5 text-slate-500" />
            <span>Farmer ID:</span>
            <span className="font-mono font-bold text-emerald-700">{user?.farmer_profile?.farmer_id || 'F10482'}</span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-xl text-xs font-semibold text-amber-800">
            <Sprout className="w-3.5 h-3.5 text-amber-600" />
            <span>Crop:</span>
            <span className="font-bold">{user?.farmer_profile?.crop || user?.farmer_profile?.primary_crop || 'Grapes'}</span>
            <span className="text-slate-400">•</span>
            <span>{user?.farmer_profile?.land_size || '3.2'} Acres</span>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 flex-1 max-w-xl">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search farmer ID, name, district..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500 font-medium"
            />
          </div>

          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-emerald-500"
          >
            <option value="">All States (India)</option>
            <option value="Maharashtra">Maharashtra</option>
            <option value="Punjab">Punjab</option>
            <option value="Karnataka">Karnataka</option>
            <option value="Uttar Pradesh">Uttar Pradesh</option>
            <option value="Gujarat">Gujarat</option>
            <option value="Odisha">Odisha</option>
            <option value="Meghalaya">Meghalaya</option>
            <option value="Tamil Nadu">Tamil Nadu</option>
            <option value="Rajasthan">Rajasthan</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Kerela">Kerela</option>
            <option value="Jarkhand">Jarkhand</option>
          </select>
        </div>
      )}

      {/* Right User & Notification Controls */}
      <div className="flex items-center gap-4">
        {/* Role Badge / Apex Console Shortcut */}
        {user?.role === 'SUPER_ADMIN' ? (
          <button
            onClick={() => onNavigate && onNavigate('superadmin-console')}
            title="Open Super Administrator Command Console"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-amber-50 hover:bg-amber-100 rounded-full border border-amber-300 text-xs font-black text-amber-950 transition-colors shadow-2xs cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>APEX: SUPER ADMIN (CONSOLE)</span>
          </button>
        ) : (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-slate-100 rounded-full border border-slate-200 text-xs font-bold text-slate-700">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Role: <span className="text-emerald-700 uppercase">{user?.role || 'FARMER'}</span></span>
          </div>
        )}

        {/* Notification Bell & Drawer (Function 60) */}
        <div className="relative">
          <button
            onClick={() => setShowDrawer(!showDrawer)}
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-xl transition-colors relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-emerald-600 text-white rounded-full text-[10px] font-extrabold flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notification Drawer Dropdown */}
          {showDrawer && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-2xl p-4 space-y-3 z-50 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-emerald-600" /> Platform Alert Engine
                </h4>
                <span className="text-[10px] font-bold text-slate-400">{unreadCount} Unread</span>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className={`p-2.5 rounded-xl border text-xs space-y-1 ${n.is_read ? 'bg-slate-50 border-slate-100 text-slate-600' : 'bg-emerald-50/50 border-emerald-200 text-slate-900 font-medium'
                    }`}>
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-slate-900">{n.title}</span>
                      {!n.is_read && (
                        <button onClick={() => handleMarkRead(n.id)} className="text-emerald-700 hover:underline text-[10px] font-bold">
                          Mark Read
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600">{n.message}</p>
                    <span className="text-[9px] text-slate-400 block">{n.created_at}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Button */}
        <button
          onClick={onOpenProfile}
          className="flex items-center gap-2 hover:bg-slate-50 p-1.5 rounded-xl transition-colors text-left"
        >
          <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shadow-xs">
            {user?.username?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="hidden md:block text-xs">
            <p className="font-bold text-slate-800 leading-tight">{user?.username || 'admin'}</p>
            <p className="text-[10px] text-slate-500 leading-tight">{user?.email || 'admin@kisan.in'}</p>
          </div>
        </button>
      </div>
    </header>
  );
}
