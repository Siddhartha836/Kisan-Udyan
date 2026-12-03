import React, { useState } from 'react';
import { calculateInterventionROI, runWhatIfSimulator } from '../../api';
import { Sliders, Calculator, TrendingUp, DollarSign, Users, Award, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function PolicySimulatorView() {
  const [activeTab, setActiveTab] = useState('simulator'); // 'simulator', 'roi'

  // What-If Simulator Inputs (Function 59)
  const [targetFarmers, setTargetFarmers] = useState('500');
  const [intervention, setIntervention] = useState('Smart Drip & Fertigation Masterclass');
  const [district, setDistrict] = useState('Nashik');
  const [budget, setBudget] = useState('1250000');
  const [simResult, setSimResult] = useState(null);
  const [simulating, setSimulating] = useState(false);

  // ROI Calculator Inputs (Function 58)
  const [cost, setCost] = useState('2500');
  const [growth, setGrowth] = useState('35000');
  const [prob, setProb] = useState('0.82');
  const [roiResult, setRoiResult] = useState(null);
  const [calculating, setCalculating] = useState(false);

  const handleSimulate = async (e) => {
    e.preventDefault();
    setSimulating(true);
    try {
      const res = await runWhatIfSimulator({
        target_farmers: parseInt(targetFarmers),
        intervention_name: intervention,
        district: district,
        budget: parseFloat(budget)
      });
      setSimResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setSimulating(false);
    }
  };

  const handleCalculateROI = async (e) => {
    e.preventDefault();
    setCalculating(true);
    try {
      const res = await calculateInterventionROI({
        training_cost: parseFloat(cost),
        expected_income_growth_inr: parseFloat(growth),
        success_probability: parseFloat(prob)
      });
      setRoiResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setCalculating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">What-If Policy Simulator & Intervention ROI Calculator</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Simulate population-level government policy interventions and compute expected financial return on investment.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white p-1.5 rounded-xl border border-slate-200 text-xs font-bold shadow-2xs">
        <button
          onClick={() => setActiveTab('simulator')}
          className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
            activeTab === 'simulator' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Sliders className="w-4 h-4" /> 1. What-If Population Policy Simulator (Func 59)
        </button>

        <button
          onClick={() => setActiveTab('roi')}
          className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
            activeTab === 'roi' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Calculator className="w-4 h-4" /> 2. Intervention ROI Calculator (Func 58)
        </button>
      </div>

      {/* Tab 1: What-If Policy Simulator (Function 59) */}
      {activeTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4 text-xs">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-600" /> Policy Simulation Parameters
            </h3>

            <form onSubmit={handleSimulate} className="space-y-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Target Farmers Count:</label>
                <input
                  type="number"
                  value={targetFarmers}
                  onChange={e => setTargetFarmers(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Intervention Program:</label>
                <input
                  type="text"
                  value={intervention}
                  onChange={e => setIntervention(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Target District:</label>
                  <input
                    type="text"
                    value={district}
                    onChange={e => setDistrict(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-semibold"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Allocated Budget (INR):</label>
                  <input
                    type="number"
                    value={budget}
                    onChange={e => setBudget(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-emerald-700"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={simulating}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-lg shadow-xs mt-2"
              >
                {simulating ? 'Simulating Policy Impact...' : 'Run Policy Simulation Inference'}
              </button>
            </form>
          </div>

          {/* Simulation Output Card */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-sm">Predicted Population Policy Impact</h3>

            {simResult?.predicted_outcomes ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-4 bg-emerald-50 rounded-xl">
                    <span className="text-emerald-700 font-bold uppercase text-[10px]">Estimated ROI</span>
                    <p className="text-3xl font-extrabold text-emerald-600 mt-1">{simResult.predicted_outcomes.estimated_roi_multiplier}</p>
                    <p className="text-xs text-emerald-700 font-bold mt-1">({simResult.predicted_outcomes.estimated_roi_percentage})</p>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-xl">
                    <span className="text-blue-700 font-bold uppercase text-[10px]">Regional Income Impact</span>
                    <p className="text-2xl font-extrabold text-blue-900 mt-1">₹{(simResult.predicted_outcomes.expected_regional_income_impact_inr / 10000000)?.toFixed(2)} Cr</p>
                  </div>
                </div>

                <div className="space-y-2 text-xs border-t border-slate-100 pt-3">
                  <div className="flex justify-between p-2.5 bg-slate-50 rounded-lg">
                    <span className="font-semibold text-slate-700">Expected Technology Adoption Rate:</span>
                    <span className="font-bold text-emerald-700">{simResult.predicted_outcomes.expected_adoption_pct}%</span>
                  </div>

                  <div className="flex justify-between p-2.5 bg-slate-50 rounded-lg">
                    <span className="font-semibold text-slate-700">Successful Livelihood Outcomes Count:</span>
                    <span className="font-bold text-slate-900">{simResult.predicted_outcomes.expected_successful_outcomes_count} Farmers</span>
                  </div>

                  <div className="flex justify-between p-2.5 bg-slate-50 rounded-lg">
                    <span className="font-semibold text-slate-700">Cost Per Farmer:</span>
                    <span className="font-bold text-slate-900">₹{simResult.simulation_params.cost_per_farmer?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-slate-400 text-xs">
                Click "Run Policy Simulation Inference" to compute predicted regional impact.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Intervention ROI Calculator (Function 58) */}
      {activeTab === 'roi' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4 text-xs">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Calculator className="w-4 h-4 text-emerald-600" /> Intervention ROI Input Parameters
            </h3>

            <form onSubmit={handleCalculateROI} className="space-y-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Training Cost Per Farmer (INR):</label>
                <input
                  type="number"
                  value={cost}
                  onChange={e => setCost(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Expected Annual Income Growth (INR):</label>
                <input
                  type="number"
                  value={growth}
                  onChange={e => setGrowth(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-emerald-700"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Model Success Probability (0.0 to 1.0):</label>
                <input
                  type="number"
                  step="0.01"
                  value={prob}
                  onChange={e => setProb(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-800"
                />
              </div>

              <button
                type="submit"
                disabled={calculating}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-lg shadow-xs mt-2"
              >
                {calculating ? 'Calculating ROI...' : 'Calculate Estimated Financial ROI'}
              </button>
            </form>
          </div>

          {/* ROI Calculator Output */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-sm">Calculated Financial Return on Investment</h3>

            {roiResult ? (
              <div className="space-y-4 text-xs">
                <div className="p-5 bg-emerald-50 rounded-xl text-center space-y-1">
                  <span className="text-emerald-700 font-bold uppercase text-xs">Estimated ROI Multiplier</span>
                  <p className="text-4xl font-extrabold text-emerald-600">{roiResult.estimated_roi_multiplier}</p>
                  <p className="text-sm font-bold text-emerald-800">Return Percentage: {roiResult.estimated_roi_percentage}</p>
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <div className="flex justify-between p-2.5 bg-slate-50 rounded-lg">
                    <span className="font-semibold text-slate-700">Net Expected Financial Return:</span>
                    <span className="font-bold text-emerald-700">₹{roiResult.net_expected_return_inr?.toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between p-2.5 bg-slate-50 rounded-lg">
                    <span className="font-semibold text-slate-700">Training Intervention Cost:</span>
                    <span className="font-bold text-slate-900">₹{roiResult.training_cost?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-slate-400 text-xs">
                Click "Calculate Estimated Financial ROI" to see net return calculations.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
