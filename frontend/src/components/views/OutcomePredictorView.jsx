import React, { useState, useEffect, useCallback } from 'react';
import { predictFastAPIOutcome, getMLMetrics, getFarmers } from '../../api';
import { Award, Sliders, Cpu, Loader2 } from 'lucide-react';

export default function OutcomePredictorView() {
  const [farmers, setFarmers] = useState([]);
  const [selectedFarmer, setSelectedFarmer] = useState(null);

  // Slider Controls for inference
  const [age, setAge] = useState(38);
  const [landSize, setLandSize] = useState(3.2);
  const [income, setIncome] = useState(210000);
  const [skillScore, setSkillScore] = useState(54);
  const [techScore, setTechScore] = useState(55);

  const [metrics, setMetrics] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const floatVal = (v) => parseFloat(v) || 0.0;

  const runInference = useCallback((a, l, inc, s, t, crop = 'Grapes', dist = 'Nashik') => {
    setLoading(true);
    predictFastAPIOutcome({
      age: parseInt(a),
      land_size: parseFloat(l),
      income: floatVal(inc),
      skill_score: floatVal(s),
      tech_score: floatVal(t),
      training_history: 1,
      crop: crop,
      district: dist,
      education: 'Secondary'
    })
      .then(res => setPrediction(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    getMLMetrics().then(res => setMetrics(res.data)).catch(err => console.error(err));

    getFarmers().then(res => {
      const list = res.data.results || res.data || [];
      setFarmers(list);
      if (list.length > 0) {
        setSelectedFarmer(list[0]);
        setAge(list[0].age || 38);
        setLandSize(list[0].land_size || 3.2);
        setIncome(list[0].current_income || 210000);
        runInference(38, 3.2, 210000, 54, 55, list[0].crop, list[0].district);
      }
    });
  }, [runInference]);

  const handleFarmerChange = (e) => {
    const fId = e.target.value;
    const found = farmers.find(f => f.id == fId);
    if (found) {
      setSelectedFarmer(found);
      setAge(found.age || 38);
      setLandSize(found.land_size || 3.2);
      setIncome(found.current_income || 210000);
      runInference(found.age, found.land_size, found.current_income, skillScore, techScore, found.crop, found.district);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">FastAPI Machine Learning Outcome Engine (Port 8001)</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time inference using trained Random Forest & XGBoost models with SHAP feature importance XAI.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping"></span>
            FastAPI Microservice Active
          </span>
        </div>
      </div>

      {/* Model Evaluation Metrics Dashboard (Function 45) */}
      {metrics && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Outcome Accuracy</span>
            <p className="text-lg font-extrabold text-emerald-600 mt-0.5">{metrics.outcome_model?.accuracy * 100}%</p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Precision & F1</span>
            <p className="text-lg font-extrabold text-blue-600 mt-0.5">{metrics.outcome_model?.f1}</p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase">ROC-AUC Score</span>
            <p className="text-lg font-extrabold text-purple-600 mt-0.5">{metrics.outcome_model?.roc_auc}</p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Income R² Score</span>
            <p className="text-lg font-extrabold text-amber-600 mt-0.5">{metrics.income_model?.r2_score}</p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Income MAE (INR)</span>
            <p className="text-lg font-extrabold text-slate-800 mt-0.5">₹{metrics.income_model?.mae_inr?.toLocaleString()}</p>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase">RMSE Error</span>
            <p className="text-lg font-extrabold text-slate-800 mt-0.5">₹{metrics.income_model?.rmse_inr?.toLocaleString()}</p>
          </div>
        </div>
      )}

      {/* Main Interactive Inference Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls Sidebar */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4 text-xs">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-600" /> Interactive Model Parameters
          </h3>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Select Farmer Twin:</label>
            <select
              value={selectedFarmer?.id || ''}
              onChange={handleFarmerChange}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-800"
            >
              {farmers.map(f => (
                <option key={f.id} value={f.id}>{f.farmer_id} - {f.name} ({f.crop})</option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span>Land Holding Size:</span>
              <span className="text-emerald-700 font-bold">{landSize} Acres</span>
            </div>
            <input
              type="range" min="0.5" max="15.0" step="0.1"
              value={landSize}
              onChange={e => { setLandSize(e.target.value); runInference(age, e.target.value, income, skillScore, techScore); }}
              className="w-full accent-emerald-600"
            />
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span>Current Skill Rating:</span>
              <span className="text-emerald-700 font-bold">{skillScore} / 100</span>
            </div>
            <input
              type="range" min="10" max="100" step="1"
              value={skillScore}
              onChange={e => { setSkillScore(e.target.value); runInference(age, landSize, income, e.target.value, techScore); }}
              className="w-full accent-emerald-600"
            />
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span>Tech Adoption Score:</span>
              <span className="text-emerald-700 font-bold">{techScore} / 100</span>
            </div>
            <input
              type="range" min="10" max="100" step="1"
              value={techScore}
              onChange={e => { setTechScore(e.target.value); runInference(age, landSize, income, skillScore, e.target.value); }}
              className="w-full accent-emerald-600"
            />
          </div>
        </div>

        {/* Inference Outputs Grid (Functions 41, 42, 43, 44, 46) */}
        <div className="lg:col-span-2 space-y-5">
          {prediction && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Outcome Probability (Function 41) */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Outcome Success Probability</span>
                <p className="text-3xl font-extrabold text-emerald-600">{prediction.success_percentage}%</p>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${prediction.success_percentage}%` }}></div>
                </div>
              </div>

              {/* Income Prediction (Function 42) */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Predicted Future Income</span>
                <p className="text-3xl font-extrabold text-slate-900">₹{prediction.predicted_future_income?.toLocaleString()}</p>
                <p className="text-xs font-bold text-emerald-600">+{prediction.expected_income_growth_pct}% Income Growth</p>
              </div>

              {/* Skill Adoption (Function 43) */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Skill Adoption Probability</span>
                <p className="text-3xl font-extrabold text-blue-600">{(prediction.skill_adoption_probability * 100)?.toFixed(1)}%</p>
                <p className="text-xs text-slate-500">Likelihood of completing intervention</p>
              </div>

              {/* Dropout Risk Tier (Function 44) */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Dropout Risk Tier</span>
                <div>
                  <span className={`text-sm font-extrabold px-3 py-1 rounded-full inline-block ${prediction.dropout_risk_tier === 'HIGH' ? 'bg-red-100 text-red-800' : (
                      prediction.dropout_risk_tier === 'MEDIUM' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    )
                    }`}>
                    {prediction.dropout_risk_tier} RISK
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Explainable Prediction XAI Breakdown (Function 46) */}
          {prediction?.explainable_factors && (
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-600" /> Model Feature Importance & XAI Factors
              </h3>

              <div className="space-y-2 text-xs">
                {prediction.explainable_factors.map((f, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg">
                    <span className="font-semibold text-slate-800">{f.factor}</span>
                    <span className={`font-bold ${f.impact.startsWith('+') ? 'text-emerald-700' : 'text-slate-500'}`}>
                      {f.impact}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
