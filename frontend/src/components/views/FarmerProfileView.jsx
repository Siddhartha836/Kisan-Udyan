import React, { useState, useEffect } from 'react';
import { getFarmers, getFarmerDigitalTwin } from '../../api';
import { Search, User, MapPin, Sprout, DollarSign, Award, ChevronRight, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function FarmerProfileView({ search, stateFilter }) {
  const [farmers, setFarmers] = useState([]);
  const [selectedFarmer, setSelectedFarmer] = useState(null);
  const [digitalTwin, setDigitalTwin] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingTwin, setLoadingTwin] = useState(false);

  useEffect(() => {
    setLoadingList(true);
    getFarmers({ search, state: stateFilter })
      .then((res) => {
        const list = res.data.results || res.data || [];
        setFarmers(list);
        if (list.length > 0 && !selectedFarmer) {
          loadDigitalTwin(list[0].id);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoadingList(false));
  }, [search, stateFilter]);

  const loadDigitalTwin = (id) => {
    setLoadingTwin(true);
    getFarmerDigitalTwin(id)
      .then((res) => {
        setDigitalTwin(res.data);
        setSelectedFarmer(res.data.profile);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoadingTwin(false));
  };

  const gaps = digitalTwin?.skill_gaps || {};
  const radarData = Object.keys(gaps).map((domain) => ({
    domain,
    gap: gaps[domain],
  }));

  const outcomes = digitalTwin?.longitudinal_outcomes || [];
  const timelineData = [
    { checkpoint: 'Baseline', income: selectedFarmer?.current_income || 210000 },
    ...outcomes.map((o) => ({ checkpoint: o.checkpoint, income: o.income_after })),
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left List of Farmers (4 cols) */}
      <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col h-[calc(100vh-140px)]">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="font-bold text-slate-800 text-sm">Farmer Digital Profiles ({farmers.length})</h3>
          <p className="text-xs text-slate-500">Select a farmer to inspect Digital Twin</p>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {loadingList ? (
            <div className="p-6 text-center text-xs text-slate-400">Loading farmer profiles...</div>
          ) : farmers.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">No farmers found matching filter.</div>
          ) : (
            farmers.map((f) => (
              <button
                key={f.id}
                onClick={() => loadDigitalTwin(f.id)}
                className={`w-full p-3.5 text-left flex items-center justify-between hover:bg-slate-50 transition-colors ${
                  selectedFarmer?.id === f.id ? 'bg-emerald-50/70 border-l-4 border-emerald-600' : ''
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-800">{f.name}</span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                      {f.farmer_id}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                    <span>{f.district}, {f.state}</span>
                    <span>•</span>
                    <span className="text-emerald-700 font-medium">{f.crop}</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            ))
          )}
        </div>
      </div>

      {/* Right Digital Twin Deep Dive (8 cols) */}
      <div className="lg:col-span-8 space-y-6">
        {loadingTwin || !selectedFarmer ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400">
            Select a farmer to load digital twin telemetry...
          </div>
        ) : (
          <>
            {/* Header Profile Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xl flex items-center justify-center border-2 border-emerald-200">
                    {selectedFarmer.name?.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-slate-900">{selectedFarmer.name}</h2>
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2 py-0.5 rounded">
                        ID: {selectedFarmer.farmer_id}
                      </span>
                      <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded">
                        {digitalTwin?.cluster?.name || 'High-Potential'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" /> {selectedFarmer.district}, {selectedFarmer.state}
                      <span>•</span>
                      <Sprout className="w-3.5 h-3.5 text-emerald-600" /> Crop: <strong>{selectedFarmer.crop}</strong> ({selectedFarmer.land_size} Acres)
                    </p>
                  </div>
                </div>

                <div className="text-right border-l border-slate-200 pl-4">
                  <span className="text-xs text-slate-500 uppercase font-semibold">Current Income</span>
                  <p className="text-2xl font-bold text-slate-900">₹{selectedFarmer.current_income?.toLocaleString()}/yr</p>
                  <span className="text-xs text-emerald-600 font-medium">Tech Adoption: {selectedFarmer.tech_adoption_score}/100</span>
                </div>
              </div>

              {/* Profile Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400">Age & Gender:</span>
                  <p className="font-semibold text-slate-700">{selectedFarmer.age} yrs ({selectedFarmer.gender})</p>
                </div>
                <div>
                  <span className="text-slate-400">Education:</span>
                  <p className="font-semibold text-slate-700">{selectedFarmer.education}</p>
                </div>
                <div>
                  <span className="text-slate-400">Irrigation System:</span>
                  <p className="font-semibold text-slate-700">{selectedFarmer.irrigation_type}</p>
                </div>
                <div>
                  <span className="text-slate-400">Annual Yield:</span>
                  <p className="font-semibold text-slate-700">{selectedFarmer.production_tonnes} Tonnes</p>
                </div>
              </div>
            </div>

            {/* Skill Gap & Income Timeline Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Skill Gap Matrix */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
                <h3 className="font-bold text-slate-800 text-sm mb-1">Skill Gap Profile Matrix</h3>
                <p className="text-xs text-slate-500 mb-3">Computed deficiency across 6 domain benchmarks</p>

                <div className="space-y-2.5">
                  {Object.keys(gaps).map((domain) => {
                    const score = gaps[domain];
                    const badgeColor = score > 70 ? 'bg-red-500' : (score > 50 ? 'bg-amber-500' : 'bg-emerald-500');
                    return (
                      <div key={domain} className="text-xs">
                        <div className="flex justify-between font-medium text-slate-700 mb-1">
                          <span>{domain}</span>
                          <span className="font-bold">{score}/100</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full ${badgeColor}`} style={{ width: `${score}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Longitudinal Income Progression Chart */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
                <h3 className="font-bold text-slate-800 text-sm mb-1">Longitudinal Income Growth</h3>
                <p className="text-xs text-slate-500 mb-3">Verified revenue trajectory before vs post-training</p>

                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={timelineData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="checkpoint" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                      <Tooltip formatter={(value) => [`₹${value.toLocaleString()}`, 'Income']} />
                      <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#059669' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Recommended Interventions Summary */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <h3 className="font-bold text-slate-800 text-sm mb-3">AI Recommender Matches for {selectedFarmer.name}</h3>
              <div className="space-y-3">
                {(digitalTwin?.top_recommendations || []).map((rec, idx) => (
                  <div key={idx} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                        Match Score: {rec.recommendation_score}%
                      </span>
                      <h4 className="font-bold text-sm text-slate-800 mt-1">{rec.title}</h4>
                      <p className="text-xs text-slate-500">{rec.provider} • {rec.duration_weeks} Weeks • Cost: ₹{rec.cost_per_farmer}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-500">Predicted Income Growth</span>
                      <p className="text-sm font-bold text-emerald-600">+{rec.predicted_outcome?.predicted_income_pct}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
