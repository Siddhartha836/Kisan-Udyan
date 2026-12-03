import React, { useState, useEffect } from 'react';
import { getLocationAnalytics, getStates, getDistricts } from '../../api';
import { MapPin, Globe, TrendingUp, Sprout, BarChart2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';

export default function LocationIntelligenceView() {
  const [data, setData] = useState(null);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getLocationAnalytics(), getStates(), getDistricts()])
      .then(([locRes, stRes, dtRes]) => {
        setData(locRes.data);
        setStates(stRes.data.results || stRes.data || []);
        setDistricts(dtRes.data.results || dtRes.data || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Globe className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Geospatial & Location Intelligence Analytics</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            State and District-level farmer density, average income, land holding size, and crop dominance patterns.
          </p>
        </div>
      </div>

      {/* State Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {(data?.state_analytics || []).map((st) => (
          <div key={st.state} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-base text-slate-900">{st.state}</span>
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded">
                {st.farmers_count} Farmers
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
              <div>
                <span className="text-slate-400">Avg Income:</span>
                <p className="font-bold text-emerald-600 text-sm">₹{(st.avg_income / 100000)?.toFixed(2)} Lakhs</p>
              </div>
              <div>
                <span className="text-slate-400">Avg Land Size:</span>
                <p className="font-bold text-slate-800 text-sm">{st.avg_land_size?.toFixed(1)} Acres</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* District Analytics Table */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <h3 className="font-bold text-slate-800 text-sm">District Level Granular Analytics</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">State</th>
                <th className="p-3">District</th>
                <th className="p-3">Farmer Count</th>
                <th className="p-3">Avg Annual Income (INR)</th>
                <th className="p-3">Avg Land Size</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {(data?.district_analytics || []).map((dt, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="p-3 font-semibold">{dt.state}</td>
                  <td className="p-3 font-bold text-slate-900">{dt.district}</td>
                  <td className="p-3 font-bold text-emerald-700">{dt.farmers_count}</td>
                  <td className="p-3 font-bold text-slate-800">₹{dt.avg_income?.toLocaleString()}</td>
                  <td className="p-3">{dt.avg_land_size?.toFixed(1)} Acres</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
