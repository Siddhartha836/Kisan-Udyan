import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  Target,
  BrainCircuit,
  TrendingUp,
  History,
  Sliders,
  Award,
  Sprout,
  UserCheck,
  LogOut,
  Bot,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getPlatformFunctions } from '../api';

const adminNavItems = [
  { id: 'superadmin-console', label: 'Superadmin Command Center', icon: ShieldAlert, roles: ['SUPER_ADMIN'] },
  { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER'] },
  { id: 'chatbot', label: 'Kisan AI Sahayak (Chat)', icon: Bot, roles: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER'] },
  { id: 'farmers', label: 'Farmer Digital Twin Explorer', icon: Users, roles: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER'] },
  { id: 'analytics-master', label: 'Multi-Level Analytics', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER'] },
  { id: 'outcome-submission', label: 'Outcome & Income Trajectory', icon: History, roles: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER'] },
  { id: 'simulator', label: 'What-If Policy & ROI', icon: Sliders, roles: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN'] },
  { id: 'skills-assessment', label: 'Skill Master & Quiz', icon: Award, roles: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER'] },
  { id: 'training-system', label: 'Training & Certification', icon: Award, roles: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER'] },
  { id: 'recommendations-ai', label: 'AI Recommender & XAI', icon: BrainCircuit, roles: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER'] },
  { id: 'prediction', label: 'Outcome Predictor', icon: TrendingUp, roles: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER'] },
  { id: 'longitudinal', label: 'Longitudinal Tracker', icon: History, roles: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER'] },
  { id: 'import', label: 'Dataset Import Pipeline', icon: Sliders, roles: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN'] },
  { id: 'locations', label: 'Location Intelligence', icon: Target, roles: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER'] },
  { id: 'profile', label: 'My Account & Security', icon: UserCheck, roles: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN', 'PROVIDER'] },
];

const farmerNavItems = [
  { id: 'farmer-dashboard', label: 'My Farm Dashboard', icon: LayoutDashboard, roles: ['FARMER'] },
  { id: 'chatbot', label: 'Kisan AI Sahayak (Chat)', icon: Bot, roles: ['FARMER'] },
  { id: 'recommendations-ai', label: 'My AI Interventions', icon: BrainCircuit, roles: ['FARMER'] },
  { id: 'skills-assessment', label: 'My Skill Quiz & Levels', icon: Award, roles: ['FARMER'] },
  { id: 'training-system', label: 'My Training & Certifications', icon: Award, roles: ['FARMER'] },
  { id: 'outcome-submission', label: 'My Harvest & Income', icon: History, roles: ['FARMER'] },
  { id: 'profile', label: 'My Account & Profile', icon: UserCheck, roles: ['FARMER'] },
];

export default function Sidebar({ activeTab, setActiveTab }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [platformFunctions, setPlatformFunctions] = useState([]);

  useEffect(() => {
    getPlatformFunctions()
      .then((res) => setPlatformFunctions(res.data || []))
      .catch((err) => console.error(err));
  }, [activeTab]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isFarmer = user?.role === 'FARMER';
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const navList = isFarmer ? farmerNavItems : adminNavItems;

  const disabledKeys = new Set(
    platformFunctions.filter((f) => !f.is_enabled).map((f) => f.key)
  );

  const filteredItems = navList.filter((item) => {
    // If not superadmin, hide functions disabled by superadmin
    if (!isSuperAdmin && disabledKeys.has(item.id)) {
      return false;
    }
    return !user || !item.roles || item.roles.includes(user.role) || isSuperAdmin;
  });

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen fixed left-0 top-0 z-20 shadow-sm">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-200">
          <Sprout className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-slate-800 leading-tight">Kisan Udyan</h1>
          <p className="text-xs text-emerald-600 font-semibold tracking-wide uppercase">KisanSkill360 Platform</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Intelligence Modules
        </div>
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isConsole = item.id === 'superadmin-console';
          const isDisabled = disabledKeys.has(item.id);

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isConsole
                  ? isActive
                    ? 'bg-amber-100 text-amber-950 font-extrabold border-l-4 border-amber-500 shadow-xs'
                    : 'bg-amber-50/70 text-amber-900 font-bold hover:bg-amber-100/60'
                  : isActive
                  ? 'bg-emerald-50 text-emerald-700 font-semibold border-l-4 border-emerald-600 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isConsole ? 'text-amber-600' : isActive ? 'text-emerald-600' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>
              {isDisabled && (
                <span className="text-[9px] bg-red-100 text-red-700 font-extrabold px-1.5 py-0.2 rounded shrink-0">
                  OFFLINE
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Footer / Logout */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50 space-y-2">
        {user ? (
          <div className="flex items-center justify-between">
            <div className="truncate">
              <p className="text-xs font-bold text-slate-800 truncate">{user.username}</p>
              <span className="text-[10px] text-emerald-700 font-semibold">{user.role}</span>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>ML Engine: <strong className="text-slate-700">Online</strong></span>
          </div>
        )}
      </div>
    </aside>
  );
}
