import React, { useState, useEffect } from 'react';
import { getOutcomeFollowups, createOutcomeFollowup, getFarmers } from '../../api';
import { History, Calendar, CheckCircle2, AlertCircle, Plus, ShieldCheck, TrendingUp } from 'lucide-react';

export default function LongitudinalTrackerView() {
  const [followups, setFollowups] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Checkpoint Modal State
  const [showModal, setShowModal] = useState(false);
  const [selectedFarmerId, setSelectedFarmerId] = useState('');
  const [checkpointStage, setCheckpointStage] = useState('1_month');
  const [followUpDate, setFollowUpDate] = useState('2026-10-01');
  const [incomeRecorded, setIncomeRecorded] = useState('240000');
  const [notes, setNotes] = useState('Adopted drip fertigation and direct market access.');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    setLoading(true);
    Promise.all([getOutcomeFollowups(), getFarmers()])
      .then(([fRes, farmRes]) => {
        setFollowups(fRes.data || []);
        const list = farmRes.data.results || farmRes.data || [];
        setFarmers(list);
        if (list.length > 0) setSelectedFarmerId(list[0].id);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleCreateFollowup = async (e) => {
    e.preventDefault();
    try {
      await createOutcomeFollowup({
        farmer_id: selectedFarmerId,
        checkpoint_stage: checkpointStage,
        follow_up_date: followUpDate,
        income_recorded: parseFloat(incomeRecorded),
        response_notes: notes,
      });
      setShowModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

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
            <History className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Longitudinal Outcome Follow-up Tracker</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Automated Checkpoints: 1 Month, 3 Months, 6 Months, and 12 Months post-intervention.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg text-xs flex items-center gap-2 shadow-xs"
        >
          <Plus className="w-4 h-4" /> Log Follow-up Checkpoint
        </button>
      </div>

      {/* Checkpoints Timeline (Function 50) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {['1_month', '3_months', '6_months', '12_months'].map((stage, idx) => {
          const stageFollowups = followups.filter((f) => f.checkpoint_stage === stage);
          const stageName = stage.replace('_', ' ').toUpperCase();

          return (
            <div key={stage} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-emerald-600" /> {stageName}
                </span>
                <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded">
                  {stageFollowups.length} Records
                </span>
              </div>

              <div className="space-y-2">
                {stageFollowups.map((item) => (
                  <div key={item.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>{item.farmer_name}</span>
                      <span className="text-emerald-600">+{item.income_growth_pct}% Growth</span>
                    </div>
                    <p className="text-slate-500">Date: {item.follow_up_date}</p>
                    <p className="text-slate-700 font-semibold">Verified Income: ₹{item.income_recorded?.toLocaleString()}</p>
                    <div className="flex justify-between items-center pt-1">
                      <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded">
                        {item.status}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">{item.verified_confidence}% Confidence</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Log Checkpoint Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-5 max-w-md w-full space-y-4 text-xs">
            <h3 className="font-bold text-sm text-slate-900">Record Follow-up Checkpoint Survey</h3>

            <form onSubmit={handleCreateFollowup} className="space-y-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Select Farmer:</label>
                <select
                  value={selectedFarmerId}
                  onChange={(e) => setSelectedFarmerId(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-800"
                >
                  {farmers.map((f) => (
                    <option key={f.id} value={f.id}>{f.farmer_id} - {f.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Checkpoint Stage:</label>
                  <select
                    value={checkpointStage}
                    onChange={(e) => setCheckpointStage(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-800"
                  >
                    <option value="1_month">1 Month</option>
                    <option value="3_months">3 Months</option>
                    <option value="6_months">6 Months</option>
                    <option value="12_months">12 Months</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Follow-up Date:</label>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Verified Annual Income (INR):</label>
                <input
                  type="number"
                  value={incomeRecorded}
                  onChange={(e) => setIncomeRecorded(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-emerald-700"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Response Notes:</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows="2"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="bg-slate-100 px-3 py-1.5 rounded font-semibold">
                  Cancel
                </button>
                <button type="submit" className="bg-emerald-600 text-white font-bold px-4 py-1.5 rounded">
                  Save Checkpoint
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
