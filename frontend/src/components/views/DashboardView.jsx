import React, { useEffect, useState } from 'react';
import { getExecutiveSummary, getSegmentationAnalytics } from '../../api';
import { Users, TrendingUp, Award, Layers, AlertCircle, ArrowUpRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

export default function DashboardView({ stateFilter, onNavigate }) {
  const [data, setData] = useState(null);
  const [clusters, setClusters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const filterParam = stateFilter ? { state: stateFilter } : {};
    Promise.all([getExecutiveSummary(filterParam), getSegmentationAnalytics(filterParam)])
      .then(([sumRes, segRes]) => {
        setData(sumRes.data);
        setClusters(segRes.data.clusters || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [stateFilter]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const gaps = data?.domain_skill_gaps || {};

  const radarData = Object.keys(gaps).map((domain) => ({
    domain,
    gap: gaps[domain],
    fullMark: 100,
  }));

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#3b82f6', '#10b981', '#6366f1'];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <span className="bg-emerald-500/30 text-emerald-200 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
            Livelihood & Decision Intelligence Platform
          </span>
          <h2 className="text-2xl font-bold mt-2">Executive Skill & Livelihood Intelligence</h2>
          <p className="text-emerald-100/90 text-sm mt-1">
            Real-time longitudinal telemetry across state datasets: Skill Gap Identification, AI-Powered Interventions, and Predicted Livelihood Impact.
          </p>

          {stateFilter ? (
            <div className="mt-3 flex items-center gap-2">
              <span className="px-3 py-1 bg-amber-400 text-slate-950 text-xs font-extrabold rounded-lg shadow-sm flex items-center gap-1.5">
                <span>📍 State Filter Active:</span>
                <span className="uppercase">{stateFilter} Telemetry</span>
              </span>
              <span className="text-xs text-emerald-200">
                (Showing {kpis.total_farmers || 0} farmers & districts in {stateFilter})
              </span>
            </div>
          ) : (
            <div className="mt-2 text-xs text-emerald-200">
              National View (All Governed States)
            </div>
          )}
        </div>
        <div className="absolute right-6 -bottom-6 opacity-15 pointer-events-none">
          <Layers className="w-64 h-64 text-white" />
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Total Farmers Profiled</span>
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{kpis.total_farmers?.toLocaleString()}</p>
          <span className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> +12.4% longitudinal growth
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Avg Annual Income</span>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">₹{(kpis.avg_annual_income_inr / 100000)?.toFixed(2)} Lakhs</p>
          <span className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> +15.7% post-intervention
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Tech Adoption Score</span>
            <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{kpis.avg_tech_adoption_score}/100</p>
          <span className="text-xs text-purple-600 font-medium mt-1 inline-block">Moderate-High Digital Readiness</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Training Completion</span>
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{kpis.completion_rate_pct}%</p>
          <span className="text-xs text-amber-600 font-medium mt-1 inline-block">{kpis.total_enrollments} Total Enrollments</span>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Skill Gap Radar Matrix */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-800">Domain Skill Deficiency Radar</h3>
              <p className="text-xs text-slate-500">Average deficit score across 6 agricultural domains (Higher = Critical Need)</p>
            </div>
            <span className="text-xs bg-red-50 text-red-600 font-semibold px-2.5 py-1 rounded-md border border-red-200">
              High Deficit
            </span>
          </div>

          <div className="h-72 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="domain" tick={{ fill: '#475569', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#cbd5e1" />
                <Radar name="Skill Gap Deficit" dataKey="gap" stroke="#dc2626" fill="#ef4444" fillOpacity={0.4} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* State / District Farmers & Income Overview */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-800">
                {stateFilter ? `${stateFilter} District-wise Farmer Distribution` : 'State-wise Farmer Distribution'}
              </h3>
              <p className="text-xs text-slate-500">
                {stateFilter
                  ? `Farmer count and income breakdown across ${stateFilter} districts`
                  : 'Sample count and baseline income distribution by state'}
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.state_distribution || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="state" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip formatter={(value, name) => [value, name === 'count' ? 'Farmers Count' : 'Avg Income (INR)']} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {(data?.state_distribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Farmer Strategic Segmentation Clusters */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div className="mb-4">
          <h3 className="font-bold text-slate-800">Farmer Strategic Segmentation (4 Clusters)</h3>
          <p className="text-xs text-slate-500">Data science clustering to enable targeted interventions instead of generic training</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {clusters.map((cluster) => (
            <div key={cluster.cluster_code} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:border-emerald-500 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  {cluster.cluster_code}
                </span>
                <span className="text-xs font-semibold text-slate-600">{cluster.percentage}% ({cluster.count})</span>
              </div>
              <h4 className="font-bold text-sm text-slate-800">{cluster.name}</h4>
              <p className="text-xs text-slate-600 mt-1 line-clamp-2">{cluster.description}</p>
              <div className="mt-3 pt-2 border-t border-slate-200">
                <span className="text-[11px] font-semibold text-emerald-700">Strategy: {cluster.strategy}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
