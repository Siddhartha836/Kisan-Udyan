import React, { useState, useEffect } from 'react';
import { getROIAnalytics } from '../../api';
import { Award, TrendingUp, DollarSign, CheckCircle2, Star } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';

export default function ROIAnalyticsView() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getROIAnalytics()
      .then((res) => setData(res.data.roi_analytics || []))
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

  const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899', '#64748b'];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Award className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Training Program Effectiveness & ROI Analytics</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Evaluates which training programs and providers yield the highest economic return per participant.
          </p>
        </div>
      </div>

      {/* Program ROI Leaderboard Table */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <h3 className="font-bold text-slate-800 text-sm mb-3">Intervention Provider Performance & Economic Return</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Program Code</th>
                <th className="p-3">Title & Category</th>
                <th className="p-3">Participants</th>
                <th className="p-3">Cost / Farmer</th>
                <th className="p-3">Completion Rate</th>
                <th className="p-3">ROI Multiplier</th>
                <th className="p-3">Economic Return</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {data.map((p) => (
                <tr key={p.program_id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-3 font-bold text-slate-800">{p.code}</td>
                  <td className="p-3">
                    <span className="font-bold text-slate-900 block">{p.title}</span>
                    <span className="text-[10px] text-slate-500">{p.category}</span>
                  </td>
                  <td className="p-3 font-semibold">{p.participants_count} Farmers</td>
                  <td className="p-3">₹{p.cost_per_farmer}</td>
                  <td className="p-3 font-semibold text-emerald-700">{p.completion_rate_pct}%</td>
                  <td className="p-3">
                    <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[11px]">
                      {p.roi_multiplier}x ROI
                    </span>
                  </td>
                  <td className="p-3 font-extrabold text-emerald-600">
                    ₹{(p.estimated_economic_impact_inr / 100000)?.toFixed(2)} Lakhs
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ROI Multiplier Chart */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <h3 className="font-bold text-slate-800 text-sm mb-3">Historical Economic ROI Multiplier Comparison</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="code" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(value) => [`${value}x`, 'ROI Multiplier']} />
              <Bar dataKey="roi_multiplier" radius={[6, 6, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
