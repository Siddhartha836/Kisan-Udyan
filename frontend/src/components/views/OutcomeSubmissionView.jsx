import React, { useState, useEffect } from 'react';
import { submitOutcomeForm, getIncomeHistory, getFarmers, getMyFarmerTwin } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { FileCheck, TrendingUp, ShieldCheck, CheckCircle2, DollarSign, Calendar, Upload, User } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function OutcomeSubmissionView() {
  const { user } = useAuth();
  const isFarmer = user?.role === 'FARMER';

  const [farmers, setFarmers] = useState([]);
  const [selectedFarmerId, setSelectedFarmerId] = useState('');
  
  // Form State
  const [income, setIncome] = useState('240000');
  const [empStatus, setEmpStatus] = useState('Self-Employed Farmer');
  const [skillUsage, setSkillUsage] = useState('Daily drip fertigation & soil sensors');
  const [businessActivity, setBusinessActivity] = useState('Direct FPO grape export');
  const [relevance, setRelevance] = useState('Highly Relevant');
  const [evidenceType, setEvidenceType] = useState('Document Upload');
  const [docName, setDocName] = useState('soil_health_cert.pdf');

  const [incomeHistory, setIncomeHistory] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [successResult, setSuccessResult] = useState(null);

  useEffect(() => {
    if (isFarmer) {
      if (user?.farmer_profile?.id) {
        setSelectedFarmerId(user.farmer_profile.id);
        fetchHistory(user.farmer_profile.id);
      } else {
        getMyFarmerTwin()
          .then((res) => {
            const fid = res.data?.profile?.id || 1;
            setSelectedFarmerId(fid);
            fetchHistory(fid);
          })
          .catch(() => {
            setSelectedFarmerId(1);
            fetchHistory(1);
          });
      }
    } else {
      getFarmers().then(res => {
        const list = res.data.results || res.data || [];
        setFarmers(list);
        if (list.length > 0) {
          setSelectedFarmerId(list[0].id);
          fetchHistory(list[0].id);
        }
      });
    }
  }, [isFarmer, user]);

  const fetchHistory = (fId) => {
    if (!fId) return;
    getIncomeHistory(fId).then(res => setIncomeHistory(res.data.income_history || []));
  };

  const handleFarmerChange = (e) => {
    const id = e.target.value;
    setSelectedFarmerId(id);
    fetchHistory(id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessResult(null);

    try {
      const res = await submitOutcomeForm({
        farmer_id: selectedFarmerId,
        current_income: parseFloat(income),
        employment_status: empStatus,
        self_employment: true,
        skill_usage: skillUsage,
        business_activity: businessActivity,
        training_relevance: relevance,
        evidence_type: evidenceType,
        evidence_document_name: docName,
      });
      setSuccessResult(res.data);
      fetchHistory(selectedFarmerId);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileCheck className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">
              {isFarmer ? 'My Harvest, Income & Livelihood Outcome Verification' : 'Outcome Verification & Longitudinal Income Trajectory'}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {isFarmer
              ? 'Submit verified seasonal agricultural harvest outcomes to maintain your certified farmer credentials.'
              : 'Submit verified post-training livelihood outcomes with evidence confidence scoring (0–100%).'}
          </p>
        </div>

        {isFarmer ? (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-bold text-emerald-800">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Reporting for: {user?.farmer_profile?.name || user?.first_name || 'Ramesh Patil'} ({user?.farmer_profile?.farmer_id || 'F10482'})</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-600">Farmer:</span>
            <select
              value={selectedFarmerId}
              onChange={handleFarmerChange}
              className="p-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-800"
            >
              {farmers.map(f => (
                <option key={f.id} value={f.id}>{f.farmer_id} - {f.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Outcome Submission Form (Functions 51 & 53) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4 text-xs">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <Upload className="w-4 h-4 text-emerald-600" /> Submit Livelihood Outcome & Evidence (Function 51, 53)
          </h3>

          {successResult && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-lg space-y-1 font-semibold">
              <p className="flex items-center gap-1.5 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {successResult.message}
              </p>
              <p>Evidence Confidence Score: <strong>{successResult.confidence_score}%</strong> ({successResult.evidence_type})</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Current Annual Verified Income (INR):</label>
              <input
                type="number"
                value={income}
                onChange={e => setIncome(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-extrabold text-emerald-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Employment Status:</label>
                <input
                  type="text"
                  value={empStatus}
                  onChange={e => setEmpStatus(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Training Relevance:</label>
                <select
                  value={relevance}
                  onChange={e => setRelevance(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-semibold"
                >
                  <option value="Highly Relevant">Highly Relevant</option>
                  <option value="Moderately Relevant">Moderately Relevant</option>
                  <option value="Low Relevance">Low Relevance</option>
                </select>
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Applied Skill Usage:</label>
              <input
                type="text"
                value={skillUsage}
                onChange={e => setSkillUsage(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            {/* Verification Evidence Selection (Function 53) */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Verification Evidence Type:</label>
                <select
                  value={evidenceType}
                  onChange={e => setEvidenceType(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-800"
                >
                  <option value="Document Upload">Document Upload (95% Conf)</option>
                  <option value="Employer Confirmation">Employer Confirmation (95% Conf)</option>
                  <option value="Provider Confirmation">Provider Confirmation (88% Conf)</option>
                  <option value="Farmer Self Declaration">Farmer Self Declaration (75% Conf)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Document Attachment Name:</label>
                <input
                  type="text"
                  value={docName}
                  onChange={e => setDocName(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-lg shadow-xs mt-2"
            >
              {submitting ? 'Verifying & Saving...' : 'Submit Outcome & Calculate Confidence Score'}
            </button>
          </form>
        </div>

        {/* Longitudinal Income Trajectory (Function 52) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4 text-xs">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" /> Longitudinal Income Trajectory (Function 52)
          </h3>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={incomeHistory}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="year" stroke="#64748b" tickLine={false} />
                <YAxis stroke="#64748b" tickLine={false} tickFormatter={v => `₹${(v/100000).toFixed(1)}L`} />
                <Tooltip formatter={v => [`₹${v.toLocaleString()}`, 'Annual Income']} />
                <Area type="monotone" dataKey="annual_income" stroke="#10b981" fill="#ecfdf5" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-3">
            {incomeHistory.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-bold text-slate-900">{item.year}</span>
                  <span className="text-slate-500">({item.source_label})</span>
                </div>
                <span className="font-extrabold text-emerald-700 text-sm">₹{item.annual_income?.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
