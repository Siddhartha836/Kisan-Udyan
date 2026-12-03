import React from 'react';
import { Search, Filter, RotateCcw } from 'lucide-react';

export default function FarmerFilterPanel({
  search, setSearch,
  stateFilter, setStateFilter,
  districtFilter, setDistrictFilter,
  cropFilter, setCropFilter,
  genderFilter, setGenderFilter,
  incomeMin, setIncomeMin,
  incomeMax, setIncomeMax,
  landMin, setLandMin,
  landMax, setLandMax,
  onReset
}) {
  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3 text-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <div className="flex items-center gap-2 font-bold text-slate-800">
          <Filter className="w-4 h-4 text-emerald-600" />
          <span>Advanced Farmer Search & Multi-Dimensional Filters</span>
        </div>
        <button
          onClick={onReset}
          className="text-slate-500 hover:text-slate-700 flex items-center gap-1 font-semibold text-[11px]"
        >
          <RotateCcw className="w-3 h-3" /> Reset Filters
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {/* Search input */}
        <div>
          <label className="font-semibold text-slate-600 block mb-1">Search ID/Name:</label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="e.g. KS-MH-NAS-000001..."
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-semibold"
          />
        </div>

        {/* State filter */}
        <div>
          <label className="font-semibold text-slate-600 block mb-1">State:</label>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-semibold"
          >
            <option value="">All States</option>
            <option value="Maharashtra">Maharashtra</option>
            <option value="Punjab">Punjab</option>
            <option value="Karnataka">Karnataka</option>
            <option value="Uttar Pradesh">Uttar Pradesh</option>
            <option value="Gujarat">Gujarat</option>
          </select>
        </div>

        {/* Crop filter */}
        <div>
          <label className="font-semibold text-slate-600 block mb-1">Target Crop:</label>
          <select
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-semibold"
          >
            <option value="">All Crops</option>
            <option value="Grapes">Grapes</option>
            <option value="Wheat">Wheat</option>
            <option value="Sugarcane">Sugarcane</option>
            <option value="Cotton">Cotton</option>
            <option value="Rice">Rice</option>
            <option value="Vegetables">Vegetables</option>
          </select>
        </div>

        {/* Gender filter */}
        <div>
          <label className="font-semibold text-slate-600 block mb-1">Gender:</label>
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-semibold"
          >
            <option value="">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
        <div>
          <label className="font-semibold text-slate-600 block mb-1">Min Income (INR):</label>
          <input
            type="number"
            value={incomeMin}
            onChange={(e) => setIncomeMin(e.target.value)}
            placeholder="e.g. 100000"
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
          />
        </div>

        <div>
          <label className="font-semibold text-slate-600 block mb-1">Max Income (INR):</label>
          <input
            type="number"
            value={incomeMax}
            onChange={(e) => setIncomeMax(e.target.value)}
            placeholder="e.g. 500000"
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
          />
        </div>

        <div>
          <label className="font-semibold text-slate-600 block mb-1">Min Land (Acres):</label>
          <input
            type="number"
            value={landMin}
            onChange={(e) => setLandMin(e.target.value)}
            placeholder="e.g. 1.0"
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
          />
        </div>

        <div>
          <label className="font-semibold text-slate-600 block mb-1">Max Land (Acres):</label>
          <input
            type="number"
            value={landMax}
            onChange={(e) => setLandMax(e.target.value)}
            placeholder="e.g. 10.0"
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
          />
        </div>
      </div>
    </div>
  );
}
