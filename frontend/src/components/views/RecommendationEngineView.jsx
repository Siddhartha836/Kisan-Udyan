import React, { useState, useEffect } from 'react';
import { generateRecommendations, getFarmers, getMyFarmerTwin } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { BrainCircuit, CheckCircle, HelpCircle, Users, Award, ShieldCheck, Zap, User } from 'lucide-react';

export default function RecommendationEngineView() {
  const { user } = useAuth();
  const isFarmer = user?.role === 'FARMER';

  const [farmers, setFarmers] = useState([]);
  const [selectedFarmerId, setSelectedFarmerId] = useState('');
  const [mode, setMode] = useState('hybrid'); // 'rule_based', 'similarity', 'hybrid'
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isFarmer) {
      // In Farmer mode, strictly bind to logged-in farmer's profile
      if (user?.farmer_profile?.id) {
        setSelectedFarmerId(user.farmer_profile.id);
        fetchRecs(user.farmer_profile.id, mode);
      } else {
        getMyFarmerTwin()
          .then((res) => {
            const fId = res.data?.profile?.id || 1;
            setSelectedFarmerId(fId);
            fetchRecs(fId, mode);
          })
          .catch(() => {
            setSelectedFarmerId(1);
            fetchRecs(1, mode);
          });
      }
    } else {
      // Admin / Provider mode: load farmer roster
      getFarmers().then((res) => {
        const list = res.data.results || res.data || [];
        setFarmers(list);
        if (list.length > 0) {
          setSelectedFarmerId(list[0].id);
          fetchRecs(list[0].id, mode);
        }
      });
    }
  }, [isFarmer, user]);

  const fetchRecs = (fId, m) => {
    if (!fId) return;
    setLoading(true);
    generateRecommendations({ farmer_id: fId, mode: m })
      .then((res) => setData(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleFarmerChange = (e) => {
    const id = e.target.value;
    setSelectedFarmerId(id);
    fetchRecs(id, mode);
  };

  const handleModeChange = (newMode) => {
    setMode(newMode);
    fetchRecs(selectedFarmerId, newMode);
  };

  const recs = data?.top_3_recommendations || [];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">
              {isFarmer ? 'My Personalized AI Farm Interventions & Guidance' : 'AI Recommendation & Explainable AI (XAI) Suite'}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {isFarmer
              ? 'AI-driven crop management, irrigation schedules, and skill uplift tailored to your land and climate.'
              : 'Combines Rule-Based heuristics, KNN Farmer Similarity engine, and Crop relevance with XAI explanations.'}
          </p>
        </div>

        {isFarmer ? (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-bold text-emerald-800">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Farm: {user?.farmer_profile?.name || user?.first_name || 'Ramesh Patil'} ({user?.farmer_profile?.farmer_id || 'F10482'})</span>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-slate-600">Select Farmer:</label>
            <select
              value={selectedFarmerId}
              onChange={handleFarmerChange}
              className="py-1.5 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-semibold"
            >
              {farmers.map((f) => (
                <option key={f.id} value={f.id}>{f.farmer_id} - {f.name} ({f.crop})</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Engine Mode Switcher (Functions 36, 37, 38) */}
      <div className="flex bg-white p-1.5 rounded-xl border border-slate-200 text-xs font-bold shadow-2xs">
        <button
          onClick={() => handleModeChange('rule_based')}
          className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
            mode === 'rule_based' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Zap className="w-4 h-4" /> 1. Rule-Based Baseline Engine (Function 36)
        </button>

        <button
          onClick={() => handleModeChange('similarity')}
          className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
            mode === 'similarity' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4" /> 2. KNN Farmer Similarity Engine (Function 37)
        </button>

        <button
          onClick={() => handleModeChange('hybrid')}
          className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
            mode === 'hybrid' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <BrainCircuit className="w-4 h-4" /> 3. Hybrid AI Engine (Function 38)
        </button>
      </div>

      {/* Recommendations Cards & XAI (Functions 38, 39) */}
      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400">
          Running AI recommendation inference...
        </div>
      ) : (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-800 text-sm">Top Recommended Interventions for {data?.farmer_name}</h3>

          {recs.map((rec, idx) => (
            <div key={rec.program_id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                      # {idx + 1} Top Match
                    </span>
                    <span className="bg-slate-100 text-slate-700 text-xs font-semibold px-2 py-0.5 rounded">
                      {rec.code}
                    </span>
                    <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded">
                      {rec.category}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 mt-1">{rec.title}</h3>
                  <p className="text-xs text-slate-500">
                    Provider: <strong>{rec.provider}</strong> • Duration: {rec.duration_weeks} Weeks • Cost: ₹{rec.cost}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-400 uppercase font-semibold">Recommendation Score</span>
                  <p className="text-3xl font-extrabold text-emerald-600">{rec.recommendation_score}%</p>
                </div>
              </div>

              {/* Explainable AI (XAI) Why Box (Function 39) */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-emerald-600" />
                  <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wide">Explainable AI (XAI) — Why Recommended?</h4>
                </div>

                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-700">
                  {(rec.xai_reasons || []).map((reason, rIdx) => (
                    <li key={rIdx} className="flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
