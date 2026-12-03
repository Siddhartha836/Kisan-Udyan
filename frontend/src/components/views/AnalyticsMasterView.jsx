import React, { useState, useEffect } from 'react';
import { getFarmerAnalytics, getDistrictAnalytics, getStateAnalytics, getProviderScorecard, getFarmers } from '../../api';
import { LayoutDashboard, MapPin, Globe, Award, TrendingUp, Users, CheckCircle2 } from 'lucide-react';

export default function AnalyticsMasterView() {
  const [activeTab, setActiveTab] = useState('farmer'); // 'farmer', 'district', 'state', 'provider'
  
  const [farmerData, setFarmerData] = useState(null);
  const [districtData, setDistrictData] = useState(null);
  const [stateData, setStateData] = useState(null);
  const [providerData, setProviderData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getFarmerAnalytics(),
      getDistrictAnalytics('Nashik'),
      getStateAnalytics('Maharashtra'),
      getProviderScorecard()
    ])
      .then(([fRes, dRes, sRes, pRes]) => {
        setFarmerData(fRes.data);
        setDistrictData(dRes.data);
        setStateData(sRes.data);
        setProviderData(pRes.data.provider_scorecards || []);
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

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Multi-Level Analytics & Provider Scorecard Engine</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Farmer personal digital twin, district density, state performance benchmarks, and provider effectiveness scorecards.
          </p>
        </div>
      </div>

      {/* Tabs Switcher (Functions 54, 55, 56, 57) */}
      <div className="flex bg-white p-1.5 rounded-xl border border-slate-200 text-xs font-bold shadow-2xs">
        <button
          onClick={() => setActiveTab('farmer')}
          className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'farmer' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4" /> 1. Farmer Analytics (Func 54)
        </button>

        <button
          onClick={() => setActiveTab('district')}
          className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'district' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <MapPin className="w-4 h-4" /> 2. District Analytics (Func 55)
        </button>

        <button
          onClick={() => setActiveTab('state')}
          className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'state' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Globe className="w-4 h-4" /> 3. State Analytics (Func 56)
        </button>

        <button
          onClick={() => setActiveTab('provider')}
          className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'provider' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Award className="w-4 h-4" /> 4. Provider Performance (Func 57)
        </button>
      </div>

      {/* Tab 1: Farmer Personal Analytics (Function 54) */}
      {activeTab === 'farmer' && farmerData && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4 text-xs">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-base text-slate-900">{farmerData.name} ({farmerData.farmer_id})</h3>
              <p className="text-slate-500">{farmerData.district}, {farmerData.state} • Crop: {farmerData.crop} • Land: {farmerData.land_size} Acres</p>
            </div>
            <span className="bg-emerald-100 text-emerald-800 font-extrabold text-sm px-3 py-1 rounded-full">
              ₹{farmerData.current_income?.toLocaleString()} Annual Income
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="font-bold text-slate-800 mb-2">Assessed Skills & Ratings</h4>
              <div className="space-y-2">
                {(farmerData.skills || []).map((sk, idx) => (
                  <div key={idx} className="flex justify-between p-2 bg-slate-50 rounded-lg">
                    <span className="font-semibold">{sk.skill__name}</span>
                    <span className="font-bold text-emerald-600">{sk.assessment_score} / 100</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-bold text-slate-800 mb-2">Training Enrollments & Certifications</h4>
              <div className="space-y-2">
                {(farmerData.training_enrollments || []).map((tr, idx) => (
                  <div key={idx} className="p-2 bg-slate-50 rounded-lg space-y-1">
                    <div className="flex justify-between font-semibold">
                      <span>{tr.program__title}</span>
                      <span className="font-bold text-emerald-600">{tr.status}</span>
                    </div>
                    <p className="text-slate-500">Attendance: {tr.attendance_pct}% • Certificate: {tr.certificate_id || 'Issued'}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: District Analytics (Function 55) */}
      {activeTab === 'district' && districtData && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4 text-xs">
          <h3 className="font-bold text-base text-slate-900">District Intelligence — {districtData.district}</h3>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl">
              <span className="text-slate-400 font-semibold uppercase">Total Farmers</span>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{districtData.total_farmers}</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl">
              <span className="text-slate-400 font-semibold uppercase">Average Income</span>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1">₹{(districtData.avg_income/100000).toFixed(2)} Lakhs</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl">
              <span className="text-slate-400 font-semibold uppercase">Training Completion</span>
              <p className="text-2xl font-extrabold text-blue-600 mt-1">{districtData.training_completion_rate}%</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl">
              <span className="text-slate-400 font-semibold uppercase">Outcome Success</span>
              <p className="text-2xl font-extrabold text-purple-600 mt-1">{districtData.outcome_success_rate}%</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: State Analytics (Function 56) */}
      {activeTab === 'state' && stateData && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4 text-xs">
          <h3 className="font-bold text-base text-slate-900">State Intelligence — {stateData.state}</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3">District</th>
                  <th className="p-3">Farmer Count</th>
                  <th className="p-3">Avg Annual Income (INR)</th>
                  <th className="p-3">Avg Land Size</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {(stateData.district_performance || []).map((dp, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{dp.district}</td>
                    <td className="p-3 font-semibold text-emerald-700">{dp.farmer_count}</td>
                    <td className="p-3 font-bold">₹{dp.avg_income?.toLocaleString()}</td>
                    <td className="p-3">{dp.avg_land?.toFixed(1)} Acres</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Provider Performance Scorecard (Function 57) */}
      {activeTab === 'provider' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {providerData.map((prov, idx) => (
            <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3 text-xs">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <span className="font-bold text-sm text-slate-900">{prov.provider_name}</span>
                <span className="bg-emerald-600 text-white font-extrabold text-xs px-2.5 py-0.5 rounded">
                  {prov.average_roi_multiplier}x Average ROI
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-slate-400">Completion Rate:</span>
                  <p className="font-bold text-slate-900 text-sm">{prov.completion_rate_pct}%</p>
                </div>
                <div>
                  <span className="text-slate-400">Assessment Score:</span>
                  <p className="font-bold text-emerald-600 text-sm">{prov.assessment_performance_avg} / 100</p>
                </div>
                <div>
                  <span className="text-slate-400">Skill Delta Improvement:</span>
                  <p className="font-bold text-blue-600 text-sm">{prov.skill_improvement_delta}</p>
                </div>
                <div>
                  <span className="text-slate-400">Outcome Success Rate:</span>
                  <p className="font-bold text-purple-600 text-sm">{prov.outcome_success_rate_pct}%</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
