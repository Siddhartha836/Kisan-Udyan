import React, { useState, useEffect } from 'react';
import { getFarmers, getFarmerRecommendations } from '../../api';
import { BrainCircuit, CheckCircle, HelpCircle, ArrowRight, Award, TrendingUp, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'react';

export default function AIRecommendationView() {
  const [farmers, setFarmers] = useState([]);
  const [selectedFarmerId, setSelectedFarmerId] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getFarmers()
      .then((res) => {
        const list = res.data.results || res.data || [];
        setFarmers(list);
        if (list.length > 0) {
          setSelectedFarmerId(list[0].id);
          fetchRecommendations(list[0].id);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const fetchRecommendations = (id) => {
    setLoading(true);
    getFarmerRecommendations(id)
      .then((res) => {
        setRecommendations(res.data.recommendations || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleFarmerChange = (e) => {
    const id = e.target.value;
    setSelectedFarmerId(id);
    fetchRecommendations(id);
  };

  const selectedFarmer = farmers.find((f) => f.id === parseInt(selectedFarmerId));

  return (
    <div className="space-y-6">
      {/* Selector & Intro */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Outcome-Aware AI Recommendation & XAI Engine</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Recommends interventions with the highest expected livelihood impact rather than generic popular courses.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-slate-600">Select Farmer:</label>
          <select
            value={selectedFarmerId}
            onChange={handleFarmerChange}
            className="py-1.5 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {farmers.map((f) => (
              <option key={f.id} value={f.id}>
                {f.farmer_id} - {f.name} ({f.district}, {f.crop})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Selected Farmer Info Card */}
      {selectedFarmer && (
        <div className="bg-emerald-950 text-white rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs text-emerald-400 font-semibold uppercase">Active Recommendation Context</span>
            <h3 className="text-lg font-bold">{selectedFarmer.name} ({selectedFarmer.farmer_id})</h3>
            <p className="text-xs text-emerald-200/80">
              State: {selectedFarmer.state} • District: {selectedFarmer.district} • Crop: <strong>{selectedFarmer.crop}</strong> • Current Income: ₹{selectedFarmer.current_income?.toLocaleString()}
            </p>
          </div>
          <div className="bg-emerald-900/60 px-3 py-1.5 rounded-lg text-right text-xs">
            <span className="text-emerald-300 font-semibold">Tech Adoption Baseline</span>
            <p className="font-bold text-sm text-white">{selectedFarmer.tech_adoption_score} / 100</p>
          </div>
        </div>
      )}

      {/* Recommendation Results with Explainable AI (XAI) */}
      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400">
          Running AI Outcome Recommendation models...
        </div>
      ) : (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-800 text-sm">Top Recommended Interventions ({recommendations.length})</h3>

          {recommendations.map((rec, index) => (
            <div
              key={rec.program_id}
              className={`bg-white rounded-xl border p-5 shadow-xs transition-all ${
                index === 0 ? 'border-2 border-emerald-500 ring-2 ring-emerald-50' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    {index === 0 && (
                      <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                        ⭐ #1 Top Match
                      </span>
                    )}
                    <span className="bg-slate-100 text-slate-700 text-xs font-semibold px-2 py-0.5 rounded">
                      {rec.program_code}
                    </span>
                    <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded">
                      {rec.category}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{rec.title}</h3>
                  <p className="text-xs text-slate-500">
                    Provided by: <strong>{rec.provider}</strong> • Duration: {rec.duration_weeks} Weeks • Cost: ₹{rec.cost_per_farmer}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-400 uppercase font-semibold">Recommendation Score</span>
                  <p className="text-3xl font-extrabold text-emerald-600">{rec.recommendation_score}%</p>
                  <span className="text-[11px] text-slate-500">Predicted Success: {rec.predicted_outcome?.success_rate_pct}%</span>
                </div>
              </div>

              {/* Explainable AI (XAI) Why Box */}
              <div className="mt-4 p-4 rounded-lg bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-1.5 mb-2">
                  <HelpCircle className="w-4 h-4 text-emerald-600" />
                  <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wide">Explainable AI (XAI) — Why Recommended?</h4>
                </div>

                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-700">
                  {rec.xai_reasons?.map((reason, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Prediction Highlights Footer */}
              <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-center">
                <div className="p-2 rounded bg-slate-50">
                  <span className="text-slate-400">Skill Adoption</span>
                  <p className="font-bold text-slate-800">{rec.predicted_outcome?.adoption_prob_pct}%</p>
                </div>
                <div className="p-2 rounded bg-slate-50">
                  <span className="text-slate-400">Income Improvement</span>
                  <p className="font-bold text-emerald-600">+{rec.predicted_outcome?.predicted_income_pct}%</p>
                </div>
                <div className="p-2 rounded bg-slate-50">
                  <span className="text-slate-400">Expected ₹ Growth</span>
                  <p className="font-bold text-emerald-600">+₹{rec.predicted_outcome?.predicted_income_increase_inr?.toLocaleString()}</p>
                </div>
                <div className="p-2 rounded bg-slate-50">
                  <span className="text-slate-400">Dropout Risk</span>
                  <p className={`font-bold ${rec.predicted_outcome?.risk_category === 'Low' ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {rec.predicted_outcome?.dropout_risk_pct}% ({rec.predicted_outcome?.risk_category})
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
