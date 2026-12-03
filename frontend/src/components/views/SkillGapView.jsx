import React, { useState, useEffect } from 'react';
import { getExecutiveSummary } from '../../api';
import { Target, AlertCircle, Info, ChevronRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';

export default function SkillGapView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getExecutiveSummary()
      .then((res) => setData(res.data))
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

  const gaps = data?.domain_skill_gaps || {};

  const matrix = [
    { domain: 'Digital Agriculture', score: gaps['Digital Agriculture'] || 87, severity: 'High', color: 'bg-red-500', cropNeed: 'Grapes, Vegetables, Wheat' },
    { domain: 'Post-Harvest Management', score: gaps['Post-Harvest Management'] || 79, severity: 'High', color: 'bg-red-500', cropNeed: 'Grapes, Vegetables, Cotton' },
    { domain: 'Smart Irrigation', score: gaps['Smart Irrigation'] || 64, severity: 'Medium', color: 'bg-amber-500', cropNeed: 'Sugarcane, Rice, Vegetables' },
    { domain: 'Market Access & e-NAM', score: gaps['Market Access'] || 52, severity: 'Moderate', color: 'bg-yellow-500', cropNeed: 'Wheat, Rice, Cotton' },
    { domain: 'Export Compliance', score: gaps['Export Standards'] || 74, severity: 'High', color: 'bg-red-500', cropNeed: 'Grapes, Vegetables' },
    { domain: 'Basic Farming Methods', score: gaps['Basic Farming'] || 18, severity: 'Low', color: 'bg-emerald-500', cropNeed: 'All Crops' },
  ];

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Target className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">National & District Skill Gap Score Matrix</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Deficit Engine Formula: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">Skill Gap = Requirement(Crop, Land, Income) - Current Skill Level</code>
          </p>
        </div>
      </div>

      {/* Domain Matrix Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {matrix.map((item) => (
          <div key={item.domain} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase">{item.domain}</span>
              <span className={`text-xs font-bold text-white px-2 py-0.5 rounded ${item.color}`}>
                Score: {item.score}/100
              </span>
            </div>

            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div className={`h-full ${item.color}`} style={{ width: `${item.score}%` }}></div>
            </div>

            <div className="pt-2 border-t border-slate-100 text-xs flex justify-between items-center text-slate-600">
              <span>Primary Crop Impact:</span>
              <span className="font-semibold text-slate-800">{item.cropNeed}</span>
            </div>
          </div>
        ))}
      </div>

      {/* District Deficit Heatmap Representation */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <h3 className="font-bold text-slate-800 text-sm mb-3">District Skill Gap Deficit Analysis</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">State</th>
                <th className="p-3">District</th>
                <th className="p-3">Primary Crop</th>
                <th className="p-3">Top Skill Deficit</th>
                <th className="p-3">Deficit Score</th>
                <th className="p-3">Urgency Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="p-3 font-semibold">Maharashtra</td>
                <td className="p-3">Nashik</td>
                <td className="p-3">Grapes</td>
                <td className="p-3 font-semibold text-slate-800">Export Standards & Post-Harvest</td>
                <td className="p-3 font-bold text-red-600">84 / 100</td>
                <td className="p-3"><span className="bg-red-100 text-red-800 text-[10px] font-bold px-2 py-0.5 rounded">CRITICAL 🔴</span></td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">Punjab</td>
                <td className="p-3">Bhatinda</td>
                <td className="p-3">Cotton</td>
                <td className="p-3 font-semibold text-slate-800">Post-Harvest & Pest Mgmt</td>
                <td className="p-3 font-bold text-red-600">79 / 100</td>
                <td className="p-3"><span className="bg-red-100 text-red-800 text-[10px] font-bold px-2 py-0.5 rounded">CRITICAL 🔴</span></td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">Karnataka</td>
                <td className="p-3">Belagavi</td>
                <td className="p-3">Sugarcane</td>
                <td className="p-3 font-semibold text-slate-800">Smart Drip Irrigation</td>
                <td className="p-3 font-bold text-amber-600">68 / 100</td>
                <td className="p-3"><span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded">HIGH 🟠</span></td>
              </tr>
              <tr>
                <td className="p-3 font-semibold">Uttar Pradesh</td>
                <td className="p-3">Varanasi</td>
                <td className="p-3">Rice</td>
                <td className="p-3 font-semibold text-slate-800">Digital Market Access (e-NAM)</td>
                <td className="p-3 font-bold text-yellow-600">54 / 100</td>
                <td className="p-3"><span className="bg-yellow-100 text-yellow-800 text-[10px] font-bold px-2 py-0.5 rounded">MEDIUM 🟡</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
