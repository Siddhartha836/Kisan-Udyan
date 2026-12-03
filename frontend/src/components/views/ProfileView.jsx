import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { changePassword } from '../../api';
import { User, ShieldCheck, Key, Save, CheckCircle2, AlertCircle, Sprout, MapPin, Layers } from 'lucide-react';

export default function ProfileView() {
  const { user, updateProfile } = useAuth();
  
  const [firstName, setFirstName] = useState(user?.first_name || '');
  const [lastName, setLastName] = useState(user?.last_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [state, setState] = useState(user?.state || 'Maharashtra');
  const [district, setDistrict] = useState(user?.district || 'Nashik');

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [profileMsg, setProfileMsg] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setErrorMsg('');
    try {
      await updateProfile({
        first_name: firstName,
        last_name: lastName,
        phone,
        state,
        district,
      });
      setProfileMsg('Profile updated successfully!');
    } catch (err) {
      setErrorMsg('Failed to update profile.');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordMsg('');
    setErrorMsg('');
    try {
      await changePassword({ old_password: oldPassword, new_password: newPassword });
      setPasswordMsg('Password changed successfully!');
      setOldPassword('');
      setNewPassword('');
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to change password.');
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Badge */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-emerald-600 text-white font-bold text-2xl flex items-center justify-center border-2 border-emerald-200">
            {user.username?.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{user.first_name} {user.last_name}</h2>
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded">
                Role: {user.role}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Username: {user.username} • Email: {user.email}</p>
          </div>
        </div>
      </div>

      {profileMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {profileMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {errorMsg}
        </div>
      )}

      {/* Linked Farmer Agricultural Identity Card */}
      {user?.farmer_profile && (
        <div className="bg-gradient-to-r from-emerald-900 to-teal-900 text-white p-6 rounded-2xl shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-800/80 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600/60 border border-emerald-400/40 flex items-center justify-center text-emerald-200">
                <Sprout className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-emerald-100 flex items-center gap-2">
                  Official Farmer Agricultural Digital Identity
                  <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                    GOVT VERIFIED
                  </span>
                </h3>
                <p className="text-xs text-emerald-300/80">Kisan Aadhaar & Land Record Telemetry</p>
              </div>
            </div>

            <div className="bg-emerald-950/60 border border-emerald-500/30 px-3 py-1.5 rounded-xl font-mono text-xs font-bold text-emerald-300">
              ID: {user.farmer_profile.farmer_id}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="bg-white/5 border border-white/10 p-3 rounded-xl">
              <span className="text-slate-300 text-[10px] uppercase font-bold block mb-0.5">Primary Crop</span>
              <span className="font-extrabold text-sm text-emerald-300">{user.farmer_profile.crop || user.farmer_profile.primary_crop || 'Grapes'}</span>
            </div>

            <div className="bg-white/5 border border-white/10 p-3 rounded-xl">
              <span className="text-slate-300 text-[10px] uppercase font-bold block mb-0.5">Landholding</span>
              <span className="font-extrabold text-sm text-white">{user.farmer_profile.land_size || '3.2'} Acres</span>
            </div>

            <div className="bg-white/5 border border-white/10 p-3 rounded-xl">
              <span className="text-slate-300 text-[10px] uppercase font-bold block mb-0.5">Location</span>
              <span className="font-extrabold text-sm text-white">{user.farmer_profile.district}, {user.farmer_profile.state}</span>
            </div>

            <div className="bg-white/5 border border-white/10 p-3 rounded-xl">
              <span className="text-slate-300 text-[10px] uppercase font-bold block mb-0.5">Irrigation</span>
              <span className="font-extrabold text-sm text-emerald-300">{user.farmer_profile.irrigation_type || 'Drip Irrigation'}</span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Details Form */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-800 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-600" /> Personal Profile Information
          </h3>

          <form onSubmit={handleProfileSave} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">First Name:</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Last Name:</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Phone Number:</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">State:</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">District:</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-lg transition-colors text-xs flex items-center justify-center gap-2 shadow-xs"
            >
              <Save className="w-3.5 h-3.5" /> Save Profile Changes
            </button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-800 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
            <Key className="w-4 h-4 text-emerald-600" /> Security & Password
          </h3>

          {passwordMsg && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg">
              {passwordMsg}
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-3 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Current Password:</label>
              <input
                type="password"
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">New Password:</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium"
              />
            </div>

            <button
              type="submit"
              className="w-full mt-2 bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 rounded-lg transition-colors text-xs flex items-center justify-center gap-2 shadow-xs"
            >
              <Key className="w-3.5 h-3.5" /> Update Security Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
