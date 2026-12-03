import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  getAllUsers,
  createUserByAdmin,
  updateUserByAdmin,
  deleteUserByAdmin,
  toggleUserActive,
  resetUserPasswordByAdmin,
  getPlatformFunctions,
  createPlatformFunction,
  togglePlatformFunction,
  deletePlatformFunction,
  getSystemHealth,
  broadcastPlatformAlert,
  getFarmersMaster,
  registerFarmerMaster,
  deleteFarmer,
  getStates,
  getDistricts
} from '../../api';
import {
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
  Sliders,
  Activity,
  Trash2,
  Lock,
  Unlock,
  Radio,
  Send,
  Plus,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Search,
  Key,
  Database,
  Cpu,
  Mail,
  MessageSquare,
  Sprout,
  Power,
  ChevronRight,
  ExternalLink,
  Layers,
  Zap
} from 'lucide-react';

export default function SuperAdminConsoleView({ stateFilter = '', onSetStateFilter }) {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('users'); // 'users', 'functions', 'farmers', 'telemetry'
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState({ type: '', text: '' });

  // Users State
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    username: '',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    role: 'FARMER',
    state: stateFilter || 'Maharashtra',
    district: 'Nashik',
    password: ''
  });

  // Edit User Role Modal State
  const [editingUser, setEditingUser] = useState(null);
  const [editRole, setEditRole] = useState('FARMER');

  // Reset Password Modal State
  const [pwdUser, setPwdUser] = useState(null);
  const [adminNewPwd, setAdminNewPwd] = useState('');

  // Functions State
  const [functions, setFunctions] = useState([]);
  const [showAddFuncModal, setShowAddFuncModal] = useState(false);
  const [newFuncForm, setNewFuncForm] = useState({
    key: '',
    name: '',
    category: 'Core Intelligence',
    description: '',
    roles_allowed: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN']
  });

  // Farmers State
  const [farmers, setFarmers] = useState([]);
  const [farmerSearch, setFarmerSearch] = useState('');
  const [totalFarmersCount, setTotalFarmersCount] = useState(60);
  const [showAddFarmerModal, setShowAddFarmerModal] = useState(false);
  const [newFarmerForm, setNewFarmerForm] = useState({
    name: '',
    state: stateFilter || 'Maharashtra',
    district: 'Nashik',
    crop: 'Grapes',
    land_size: 3.5,
    age: 38,
    gender: 'Male',
    education: 'Secondary',
    irrigation_type: 'Drip',
    income: 220000
  });

  // Telemetry & Broadcast State
  const [healthData, setHealthData] = useState(null);
  const [broadcastForm, setBroadcastForm] = useState({
    title: '',
    message: '',
    target_role: 'ALL',
    alert_type: 'TRAINING_REMINDER'
  });
  const [broadcasting, setBroadcasting] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, [activeTab, stateFilter]);

  const showFeedback = (type, text) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg({ type: '', text: '' }), 6000);
  };

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const stateParam = stateFilter || undefined;

      // Always retrieve global counts so tabs never show (0)
      getPlatformFunctions().then(res => setFunctions(res.data || [])).catch(() => {});
      getSystemHealth().then(res => setHealthData(res.data)).catch(() => {});
      getFarmersMaster(stateParam ? { state: stateParam } : {}).then(res => {
        const list = res.data.results || res.data || [];
        setTotalFarmersCount(list.length);
        if (activeTab === 'farmers') {
          setFarmers(list);
        }
      }).catch(() => {});

      if (activeTab === 'users') {
        const res = await getAllUsers({ search: userSearch, role: userRoleFilter, state: stateParam });
        setUsers(res.data.results || res.data || []);
      } else if (activeTab === 'functions') {
        const res = await getPlatformFunctions();
        setFunctions(res.data || []);
      } else if (activeTab === 'farmers') {
        const res = await getFarmersMaster({ search: farmerSearch, state: stateParam });
        const list = res.data.results || res.data || [];
        setFarmers(list);
        setTotalFarmersCount(list.length);
      } else if (activeTab === 'telemetry') {
        const res = await getSystemHealth();
        setHealthData(res.data);
      }
    } catch (err) {
      console.error(err);
      showFeedback('error', 'Failed to retrieve telemetry data.');
    } finally {
      setLoading(false);
    }
  };

  // --- USER HANDLERS ---
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await createUserByAdmin(newUserForm);
      showFeedback('success', `User account '${res.data.username}' created successfully as ${res.data.role}!`);
      setShowAddUserModal(false);
      setNewUserForm({
        username: '',
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        role: 'FARMER',
        state: 'Maharashtra',
        district: 'Nashik',
        password: ''
      });
      fetchInitialData();
    } catch (err) {
      const msg = err.response?.data?.username?.[0] || err.response?.data?.error || 'Failed to create user.';
      showFeedback('error', msg);
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleUserActive = async (userId, username) => {
    try {
      const res = await toggleUserActive(userId);
      showFeedback('success', res.data.message);
      fetchInitialData();
    } catch (err) {
      showFeedback('error', err.response?.data?.error || 'Failed to update user active status.');
    }
  };

  const handleDeleteUser = async (userId, username) => {
    if (!window.confirm(`SUPERADMIN CAUTION: Are you sure you want to permanently delete user '${username}'? This action is irreversible.`)) {
      return;
    }
    try {
      const res = await deleteUserByAdmin(userId);
      showFeedback('success', res.data.message || `User '${username}' deleted.`);
      fetchInitialData();
    } catch (err) {
      showFeedback('error', err.response?.data?.error || 'Failed to delete user.');
    }
  };

  const handleUpdateRole = async () => {
    if (!editingUser) return;
    try {
      await updateUserByAdmin(editingUser.id, { role: editRole });
      showFeedback('success', `User '${editingUser.username}' role updated to ${editRole}.`);
      setEditingUser(null);
      fetchInitialData();
    } catch (err) {
      showFeedback('error', 'Failed to update user role.');
    }
  };

  const handleResetPassword = async () => {
    if (!pwdUser || !adminNewPwd) return;
    try {
      const res = await resetUserPasswordByAdmin(pwdUser.id, adminNewPwd);
      showFeedback('success', res.data.message);
      setPwdUser(null);
      setAdminNewPwd('');
    } catch (err) {
      showFeedback('error', err.response?.data?.error || 'Failed to reset password.');
    }
  };

  // --- FUNCTION HANDLERS ---
  const handleToggleFunction = async (funcId) => {
    try {
      const res = await togglePlatformFunction(funcId);
      showFeedback('success', res.data.message);
      fetchInitialData();
    } catch (err) {
      showFeedback('error', 'Failed to toggle platform function.');
    }
  };

  const handleCreateFunction = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await createPlatformFunction(newFuncForm);
      showFeedback('success', `Platform function '${newFuncForm.name}' (${newFuncForm.key}) registered!`);
      setShowAddFuncModal(false);
      setNewFuncForm({
        key: '',
        name: '',
        category: 'Core Intelligence',
        description: '',
        roles_allowed: ['SUPER_ADMIN', 'STATE_ADMIN', 'DISTRICT_ADMIN']
      });
      fetchInitialData();
    } catch (err) {
      showFeedback('error', err.response?.data?.key?.[0] || 'Failed to add function.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteFunction = async (funcId, funcName) => {
    if (!window.confirm(`SUPERADMIN CAUTION: Remove platform function '${funcName}' from platform registry?`)) {
      return;
    }
    try {
      await deletePlatformFunction(funcId);
      showFeedback('success', `Platform function '${funcName}' removed.`);
      fetchInitialData();
    } catch (err) {
      showFeedback('error', 'Failed to delete function.');
    }
  };

  // --- FARMER HANDLERS ---
  const handleCreateFarmer = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await registerFarmerMaster({
        name: newFarmerForm.name,
        state: newFarmerForm.state,
        district: newFarmerForm.district,
        primary_crop: newFarmerForm.crop,
        land_size: parseFloat(newFarmerForm.land_size),
        age: parseInt(newFarmerForm.age),
        gender: newFarmerForm.gender,
        education: newFarmerForm.education,
        irrigation_type: newFarmerForm.irrigation_type,
        current_income: parseFloat(newFarmerForm.income),
        baseline_income: parseFloat(newFarmerForm.income)
      });
      showFeedback('success', `Farmer '${res.data.name}' registered with ID: ${res.data.farmer_id}!`);
      setShowAddFarmerModal(false);
      fetchInitialData();
    } catch (err) {
      showFeedback('error', 'Failed to register farmer.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteFarmer = async (fId, name) => {
    if (!window.confirm(`SUPERADMIN CAUTION: Delete farmer '${name}' (ID: ${fId}) and associated telemetry from the registry?`)) {
      return;
    }
    try {
      await deleteFarmer(fId);
      showFeedback('success', `Farmer '${name}' removed from registry.`);
      fetchInitialData();
    } catch (err) {
      showFeedback('error', 'Failed to remove farmer.');
    }
  };

  // --- BROADCAST HANDLER ---
  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastForm.title || !broadcastForm.message) return;
    setBroadcasting(true);
    try {
      const res = await broadcastPlatformAlert(broadcastForm);
      showFeedback('success', res.data.message);
      setBroadcastForm({
        title: '',
        message: '',
        target_role: 'ALL',
        alert_type: 'TRAINING_REMINDER'
      });
    } catch (err) {
      showFeedback('error', err.response?.data?.error || 'Broadcast failed.');
    } finally {
      setBroadcasting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Superadmin Authority Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 rounded-2xl shadow-lg border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400 shadow-inner">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-tight">Super Administrator Command Console</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950">
                  Apex Authority
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Full platform governance: Add or remove any user, manage farmer registries, toggle or remove any system function, and dispatch national directives.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-slate-800/90 border border-slate-700 px-3 py-1.5 rounded-xl text-xs font-semibold">
              <span className="text-slate-400">Jurisdiction:</span>
              <select
                value={stateFilter}
                onChange={(e) => onSetStateFilter && onSetStateFilter(e.target.value)}
                className="bg-transparent text-amber-300 font-bold focus:outline-none cursor-pointer"
              >
                <option value="" className="bg-slate-900 text-white">All States (National)</option>
                <option value="Punjab" className="bg-slate-900 text-white">Punjab</option>
                <option value="Maharashtra" className="bg-slate-900 text-white">Maharashtra</option>
                <option value="Karnataka" className="bg-slate-900 text-white">Karnataka</option>
                <option value="Uttar Pradesh" className="bg-slate-900 text-white">Uttar Pradesh</option>
                <option value="Gujarat" className="bg-slate-900 text-white">Gujarat</option>
              </select>
            </div>

            <button
              onClick={() => {
                fetchInitialData();
                showFeedback('success', `State synchronizer: Synchronized data with ${stateFilter || 'All India National Registry'}.`);
              }}
              className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-600 border border-emerald-500 rounded-xl text-xs font-bold text-white flex items-center gap-2 transition-colors shadow-xs cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Sync State {stateFilter ? `(${stateFilter})` : '(National)'}</span>
            </button>
          </div>
        </div>

        {/* Global Feedback Alert */}
        {feedbackMsg.text && (
          <div
            className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
              feedbackMsg.type === 'success'
                ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-200'
                : 'bg-red-950/80 border-red-500/60 text-red-200'
            }`}
          >
            {feedbackMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertTriangle className="w-4 h-4 text-red-400" />}
            <span>{feedbackMsg.text}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/80 text-xs font-bold">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'users'
                ? 'bg-amber-400 text-slate-950 shadow-md font-extrabold'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" /> 1. User & Identity Governance ({users.length}{stateFilter ? ` in ${stateFilter}` : ''})
          </button>

          <button
            onClick={() => setActiveTab('functions')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'functions'
                ? 'bg-amber-400 text-slate-950 shadow-md font-extrabold'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Sliders className="w-4 h-4" /> 2. System Functions & Feature Toggles ({functions.length})
          </button>

          <button
            onClick={() => setActiveTab('farmers')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'farmers'
                ? 'bg-amber-400 text-slate-950 shadow-md font-extrabold'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Sprout className="w-4 h-4" /> 3. Farmer Master Registry ({totalFarmersCount}{stateFilter ? ` in ${stateFilter}` : ''})
          </button>

          <button
            onClick={() => setActiveTab('telemetry')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'telemetry'
                ? 'bg-amber-400 text-slate-950 shadow-md font-extrabold'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Activity className="w-4 h-4" /> 4. Platform Vitals & Broadcast Directive
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: USERS GOVERNANCE ("Add or Remove Anyone") */}
      {/* ========================================================================= */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {stateFilter && (
            <div className="flex items-center justify-between p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs">
              <span className="font-bold text-amber-950 flex items-center gap-1.5">
                <span>📍 State Scope Filter Active:</span>
                <span>Displaying <strong>{users.length} officers & farmers</strong> registered in <strong>{stateFilter}</strong></span>
              </span>
              <button
                onClick={() => onSetStateFilter && onSetStateFilter('')}
                className="text-xs font-bold text-amber-800 hover:text-amber-950 underline cursor-pointer"
              >
                Clear State Filter (View All States)
              </button>
            </div>
          )}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 max-w-lg">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search user by username, name, email, phone..."
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
                />
              </div>

              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700"
              >
                <option value="">All Roles</option>
                <option value="SUPER_ADMIN">Super Administrator</option>
                <option value="STATE_ADMIN">State Administrator</option>
                <option value="DISTRICT_ADMIN">District Administrator</option>
                <option value="PROVIDER">Training Provider</option>
                <option value="FARMER">Farmer</option>
              </select>

              <button
                onClick={fetchInitialData}
                className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 px-3 rounded-lg text-xs"
              >
                Filter
              </button>
            </div>

            <button
              onClick={() => setShowAddUserModal(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg text-xs flex items-center gap-2 shadow-xs"
            >
              <UserPlus className="w-4 h-4" /> Add New User (Any Role)
            </button>
          </div>

          {/* User Directory Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">User & Identity</th>
                    <th className="p-3">Role Tier</th>
                    <th className="p-3">Assigned Region</th>
                    <th className="p-3">Contact</th>
                    <th className="p-3">Account Status</th>
                    <th className="p-3 text-right">Superadmin Authority Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="p-8 text-center text-slate-400">
                        No registered users found matching the filter criteria.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => {
                      const isSelf = u.id === user?.id;

                      const roleBadgeColor = {
                        SUPER_ADMIN: 'bg-purple-100 text-purple-900 border-purple-200',
                        STATE_ADMIN: 'bg-indigo-100 text-indigo-900 border-indigo-200',
                        DISTRICT_ADMIN: 'bg-blue-100 text-blue-900 border-blue-200',
                        PROVIDER: 'bg-amber-100 text-amber-900 border-amber-200',
                        FARMER: 'bg-emerald-100 text-emerald-900 border-emerald-200'
                      }[u.role] || 'bg-slate-100 text-slate-800';

                      return (
                        <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3 font-medium">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center uppercase text-xs">
                                {u.username?.charAt(0)}
                              </div>
                              <div>
                                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                  <span>{u.first_name} {u.last_name || ''}</span>
                                  {isSelf && (
                                    <span className="text-[9px] bg-amber-100 text-amber-800 font-extrabold px-1.5 py-0.2 rounded">
                                      YOU
                                    </span>
                                  )}
                                </div>
                                <span className="text-slate-400 text-[11px] font-mono">@{u.username}</span>
                              </div>
                            </div>
                          </td>

                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] border ${roleBadgeColor}`}>
                              {u.role}
                            </span>
                          </td>

                          <td className="p-3">
                            <span className="font-medium text-slate-800">
                              {u.district || 'All Districts'}, {u.state || 'All States'}
                            </span>
                          </td>

                          <td className="p-3">
                            <div className="space-y-0.5 text-[11px]">
                              <p className="text-slate-700">{u.email || 'No email'}</p>
                              <p className="text-slate-500 font-mono">{u.phone || 'No phone'}</p>
                            </div>
                          </td>

                          <td className="p-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                u.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {u.is_active ? 'Active' : 'Frozen / Disabled'}
                            </span>
                          </td>

                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Edit Role Button */}
                              <button
                                onClick={() => { setEditingUser(u); setEditRole(u.role); }}
                                title="Change Role & Authority"
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>

                              {/* Reset Password Button */}
                              <button
                                onClick={() => { setPwdUser(u); setAdminNewPwd(''); }}
                                title="Admin Reset Password"
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                              >
                                <Key className="w-3.5 h-3.5" />
                              </button>

                              {/* Freeze / Unfreeze */}
                              {!isSelf && (
                                <button
                                  onClick={() => handleToggleUserActive(u.id, u.username)}
                                  title={u.is_active ? 'Freeze Account' : 'Activate Account'}
                                  className={`p-1.5 rounded-lg transition-colors ${
                                    u.is_active
                                      ? 'bg-amber-50 hover:bg-amber-100 text-amber-700'
                                      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                                  }`}
                                >
                                  {u.is_active ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                                </button>
                              )}

                              {/* Delete User */}
                              {!isSelf && (
                                <button
                                  onClick={() => handleDeleteUser(u.id, u.username)}
                                  title="Permanently Remove User"
                                  className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: SYSTEM FUNCTIONS & TOGGLES ("Add or Remove Any Function") */}
      {/* ========================================================================= */}
      {activeTab === 'functions' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-600" /> Platform Dynamic Feature Governance
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Enable, disable, or permanently add/remove core modules. Disabled functions are immediately locked or taken offline across all client devices.
              </p>
            </div>

            <button
              onClick={() => setShowAddFuncModal(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg text-xs flex items-center gap-2 shadow-xs"
            >
              <Plus className="w-4 h-4" /> Add Custom Platform Function
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {functions.map((fn) => (
              <div
                key={fn.id}
                className={`p-5 rounded-2xl border transition-all ${
                  fn.is_enabled
                    ? 'bg-white border-slate-200 shadow-xs'
                    : 'bg-slate-50 border-red-200 opacity-80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{fn.name}</span>
                      <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-semibold">
                        {fn.key}
                      </span>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-indigo-600 tracking-wide block mt-1">
                      {fn.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleFunction(fn.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs ${
                        fn.is_enabled
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-red-600 hover:bg-red-700 text-white'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      {fn.is_enabled ? 'ONLINE (ACTIVE)' : 'OFFLINE (DISABLED)'}
                    </button>

                    <button
                      onClick={() => handleDeleteFunction(fn.id, fn.name)}
                      title="Permanently remove function from platform"
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-500 mt-2 line-clamp-2">{fn.description}</p>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Authorized Roles:</span>
                  <div className="flex flex-wrap gap-1">
                    {fn.roles_allowed?.map((r, i) => (
                      <span key={i} className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[9px] font-semibold">
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: FARMERS MASTER REGISTRY ("Add or Remove Farmers") */}
      {/* ========================================================================= */}
      {activeTab === 'farmers' && (
        <div className="space-y-4">
          {stateFilter && (
            <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
              <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                <span>📍 State Scope Filter Active:</span>
                <span>Displaying <strong>{farmers.length} farmers</strong> registered in <strong>{stateFilter}</strong></span>
              </span>
              <button
                onClick={() => onSetStateFilter && onSetStateFilter('')}
                className="text-xs font-bold text-emerald-800 hover:text-emerald-950 underline cursor-pointer"
              >
                Clear State Filter (View All States)
              </button>
            </div>
          )}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={farmerSearch}
                  onChange={(e) => setFarmerSearch(e.target.value)}
                  placeholder="Search farmer ID, name, district, crop..."
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
                />
              </div>
              <button
                onClick={fetchInitialData}
                className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 px-3 rounded-lg text-xs"
              >
                Search
              </button>
            </div>

            <button
              onClick={() => setShowAddFarmerModal(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg text-xs flex items-center gap-2 shadow-xs"
            >
              <UserPlus className="w-4 h-4" /> Register New Farmer Record
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Farmer Name & ID</th>
                    <th className="p-3">Location</th>
                    <th className="p-3">Crop & Landholding</th>
                    <th className="p-3">Irrigation & Tech</th>
                    <th className="p-3">Baseline Income</th>
                    <th className="p-3 text-right">Registry Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {farmers.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="p-8 text-center text-slate-400">
                        No farmer profiles matching the criteria.
                      </td>
                    </tr>
                  ) : (
                    farmers.map((f) => (
                      <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3 font-medium">
                          <div className="font-bold text-slate-900">{f.name}</div>
                          <span className="font-mono text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">
                            {f.farmer_id}
                          </span>
                        </td>

                        <td className="p-3">
                          <span className="font-semibold text-slate-800">{f.district}, {f.state}</span>
                        </td>

                        <td className="p-3">
                          <span className="font-bold text-emerald-800">{f.crop || f.primary_crop}</span>
                          <span className="text-slate-400 mx-1">•</span>
                          <span>{f.land_size} Acres</span>
                        </td>

                        <td className="p-3">
                          <div className="text-[11px]">
                            <p className="font-medium text-slate-700">{f.irrigation_type}</p>
                            <p className="text-slate-400">Score: {f.tech_adoption_score || 72}/100</p>
                          </div>
                        </td>

                        <td className="p-3 font-bold text-slate-900">
                          ₹{f.current_income?.toLocaleString('en-IN') || f.baseline_income?.toLocaleString('en-IN')}
                        </td>

                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleDeleteFarmer(f.id, f.name)}
                            title="Remove Farmer from Registry"
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: PLATFORM VITALS & HIGH DIRECTIVE BROADCAST */}
      {/* ========================================================================= */}
      {activeTab === 'telemetry' && (
        <div className="space-y-6">
          {/* Live Telemetry Grid */}
          {healthData && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-indigo-600" /> Database Registry
                </span>
                <p className="text-2xl font-black text-slate-900">{healthData.database_telemetry?.total_users}</p>
                <div className="text-[11px] text-slate-500 space-y-0.5">
                  <p>Farmers: <strong>{healthData.database_telemetry?.total_farmers}</strong></p>
                  <p>States: <strong>{healthData.database_telemetry?.states_covered}</strong> | Districts: <strong>{healthData.database_telemetry?.districts_covered}</strong></p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-emerald-600" /> ML Gateway Health
                </span>
                <p className="text-2xl font-black text-emerald-700">{healthData.ml_engine?.outcome_accuracy}</p>
                <div className="text-[11px] text-slate-500 space-y-0.5">
                  <p>F1 Score: <strong>{healthData.ml_engine?.f1_score}</strong></p>
                  <p>Latency: <strong>{healthData.ml_engine?.latency_ms} ms</strong> (Embedded)</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-600" /> Training & Schemes
                </span>
                <p className="text-2xl font-black text-slate-900">{healthData.database_telemetry?.training_programs}</p>
                <div className="text-[11px] text-slate-500 space-y-0.5">
                  <p>Govt Schemes: <strong>{healthData.database_telemetry?.government_schemes}</strong></p>
                  <p>Skills Benchmarked: <strong>{healthData.database_telemetry?.skills_benchmarked}</strong></p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-amber-600" /> Kisan AI Assistant
                </span>
                <p className="text-2xl font-black text-slate-900">{healthData.database_telemetry?.chatbot_sessions}</p>
                <div className="text-[11px] text-slate-500 space-y-0.5">
                  <p>Total Queries: <strong>{healthData.database_telemetry?.chatbot_messages}</strong></p>
                  <p>Active Modules: <strong>{healthData.database_telemetry?.platform_functions_managed}</strong></p>
                </div>
              </div>
            </div>
          )}

          {/* High Broadcast Directive Engine */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-red-100 text-red-700 flex items-center justify-center font-bold">
                <Radio className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">National Emergency Broadcast & Government Directive</h3>
                <p className="text-xs text-slate-500">
                  Transmit an instant government alert, extreme weather notification, or mandatory policy directive across the notification engine.
                </p>
              </div>
            </div>

            <form onSubmit={handleBroadcast} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2">
                  <label className="font-semibold text-slate-700 block mb-1">Directive / Advisory Title:</label>
                  <input
                    type="text"
                    required
                    value={broadcastForm.title}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                    placeholder="e.g. Locust Infestation Alert / Heavy Monsoon Advisory"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Target Audience:</label>
                  <select
                    value={broadcastForm.target_role}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, target_role: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-800"
                  >
                    <option value="ALL">All Registered Users (National)</option>
                    <option value="FARMER">Farmers Only</option>
                    <option value="DISTRICT_ADMIN">District Administrators Only</option>
                    <option value="STATE_ADMIN">State Administrators Only</option>
                    <option value="PROVIDER">Training Providers Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Advisory Content / Action Required:</label>
                <textarea
                  rows="3"
                  required
                  value={broadcastForm.message}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, message: e.target.value })}
                  placeholder="Provide precise actionable steps, recommended crop care, and official helpline contacts..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
                ></textarea>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={broadcasting}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-6 rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  {broadcasting ? 'Transmitting Directive...' : 'Transmit Official Directive'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD USER (Any Role) */}
      {/* ========================================================================= */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-emerald-600" /> Add New User Account (Superadmin)
              </h3>
              <button onClick={() => setShowAddUserModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Username:</label>
                  <input
                    type="text"
                    required
                    value={newUserForm.username}
                    onChange={(e) => setNewUserForm({ ...newUserForm, username: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold"
                    placeholder="e.g. officer_pune"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Role Authority:</label>
                  <select
                    value={newUserForm.role}
                    onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900"
                  >
                    <option value="SUPER_ADMIN">Super Administrator</option>
                    <option value="STATE_ADMIN">State Administrator</option>
                    <option value="DISTRICT_ADMIN">District Administrator</option>
                    <option value="PROVIDER">Training Provider</option>
                    <option value="FARMER">Farmer</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">First Name:</label>
                  <input
                    type="text"
                    required
                    value={newUserForm.first_name}
                    onChange={(e) => setNewUserForm({ ...newUserForm, first_name: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Last Name:</label>
                  <input
                    type="text"
                    value={newUserForm.last_name}
                    onChange={(e) => setNewUserForm({ ...newUserForm, last_name: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Email Address:</label>
                  <input
                    type="email"
                    required
                    value={newUserForm.email}
                    onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                    placeholder="officer@kisan.gov.in"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Phone Number:</label>
                  <input
                    type="text"
                    value={newUserForm.phone}
                    onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                    placeholder="9876543210"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Assigned State:</label>
                  <input
                    type="text"
                    value={newUserForm.state}
                    onChange={(e) => setNewUserForm({ ...newUserForm, state: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Assigned District:</label>
                  <input
                    type="text"
                    value={newUserForm.district}
                    onChange={(e) => setNewUserForm({ ...newUserForm, district: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Initial Password:</label>
                <input
                  type="password"
                  required
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                  placeholder="Minimum 6 characters"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                >
                  {actionLoading ? 'Creating User...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: EDIT USER ROLE */}
      {/* ========================================================================= */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-5 space-y-4 text-xs">
            <h3 className="font-bold text-sm text-slate-900">Change Role: @{editingUser.username}</h3>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Select New Authority Level:</label>
              <select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900"
              >
                <option value="SUPER_ADMIN">Super Administrator</option>
                <option value="STATE_ADMIN">State Administrator</option>
                <option value="DISTRICT_ADMIN">District Administrator</option>
                <option value="PROVIDER">Training Provider</option>
                <option value="FARMER">Farmer</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setEditingUser(null)} className="px-3 py-1.5 rounded bg-slate-100 font-semibold">
                Cancel
              </button>
              <button onClick={handleUpdateRole} className="px-4 py-1.5 rounded bg-emerald-600 text-white font-bold">
                Update Authority
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: RESET PASSWORD */}
      {/* ========================================================================= */}
      {pwdUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-5 space-y-4 text-xs">
            <h3 className="font-bold text-sm text-slate-900">Admin Reset Password: @{pwdUser.username}</h3>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">New Password:</label>
              <input
                type="password"
                required
                value={adminNewPwd}
                onChange={(e) => setAdminNewPwd(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setPwdUser(null)} className="px-3 py-1.5 rounded bg-slate-100 font-semibold">
                Cancel
              </button>
              <button onClick={handleResetPassword} className="px-4 py-1.5 rounded bg-slate-900 text-white font-bold">
                Set Password
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD PLATFORM FUNCTION */}
      {/* ========================================================================= */}
      {showAddFuncModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 text-xs">
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-600" /> Register New Platform Function
            </h3>

            <form onSubmit={handleCreateFunction} className="space-y-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Unique Function Key (Code):</label>
                <input
                  type="text"
                  required
                  value={newFuncForm.key}
                  onChange={(e) => setNewFuncForm({ ...newFuncForm, key: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                  placeholder="e.g. drone_crop_monitoring"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Function Display Name:</label>
                <input
                  type="text"
                  required
                  value={newFuncForm.name}
                  onChange={(e) => setNewFuncForm({ ...newFuncForm, name: e.target.value })}
                  placeholder="e.g. Drone Precision Crop Surveillance"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Category:</label>
                <input
                  type="text"
                  required
                  value={newFuncForm.category}
                  onChange={(e) => setNewFuncForm({ ...newFuncForm, category: e.target.value })}
                  placeholder="e.g. Field Services / Machine Learning"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Description:</label>
                <textarea
                  rows="2"
                  value={newFuncForm.description}
                  onChange={(e) => setNewFuncForm({ ...newFuncForm, description: e.target.value })}
                  placeholder="Detailed functional description..."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddFuncModal(false)}
                  className="px-3 py-1.5 rounded bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-1.5 rounded bg-emerald-600 text-white font-bold"
                >
                  Register Function
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: REGISTER FARMER */}
      {/* ========================================================================= */}
      {showAddFarmerModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <Sprout className="w-5 h-5 text-emerald-600" /> Register Farmer Master Record
            </h3>

            <form onSubmit={handleCreateFarmer} className="space-y-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Farmer Full Name:</label>
                <input
                  type="text"
                  required
                  value={newFarmerForm.name}
                  onChange={(e) => setNewFarmerForm({ ...newFarmerForm, name: e.target.value })}
                  placeholder="e.g. Vitthalrao Deshmukh"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">State:</label>
                  <input
                    type="text"
                    required
                    value={newFarmerForm.state}
                    onChange={(e) => setNewFarmerForm({ ...newFarmerForm, state: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">District:</label>
                  <input
                    type="text"
                    required
                    value={newFarmerForm.district}
                    onChange={(e) => setNewFarmerForm({ ...newFarmerForm, district: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Primary Commercial Crop:</label>
                  <input
                    type="text"
                    required
                    value={newFarmerForm.crop}
                    onChange={(e) => setNewFarmerForm({ ...newFarmerForm, crop: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Land Size (Acres):</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={newFarmerForm.land_size}
                    onChange={(e) => setNewFarmerForm({ ...newFarmerForm, land_size: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Irrigation System:</label>
                  <select
                    value={newFarmerForm.irrigation_type}
                    onChange={(e) => setNewFarmerForm({ ...newFarmerForm, irrigation_type: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Drip">Drip Irrigation</option>
                    <option value="Sprinkler">Sprinkler</option>
                    <option value="Canal">Canal / Flood</option>
                    <option value="Rainfed">Rainfed</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Baseline Annual Income (₹):</label>
                  <input
                    type="number"
                    required
                    value={newFarmerForm.income}
                    onChange={(e) => setNewFarmerForm({ ...newFarmerForm, income: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddFarmerModal(false)}
                  className="px-3 py-1.5 rounded bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-1.5 rounded bg-emerald-600 text-white font-bold"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
