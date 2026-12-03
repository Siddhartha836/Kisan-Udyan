import React, { useState, useEffect } from 'react';
import { getSkillsMaster, takeSkillAssessmentQuiz, getRegionalSkillGaps, getFarmers } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { Award, HelpCircle, CheckCircle2, Target, Play, ShieldCheck, AlertCircle, User } from 'lucide-react';

const QUIZ_QUESTIONS = [
  "Do you monitor soil moisture using tensiometers or digital IoT sensors before irrigation?",
  "Are you familiar with drip fertigation ratios for NPK liquid nutrients?",
  "Do you follow pre-cooling & cold storage temperature protocols immediately after harvest?",
  "Do you check daily crop price trends on e-NAM or mobile market trading portals?",
  "Are you certified for GlobalGAP phytosanitary pesticide residue limits?",
  "Do you practice biological pest control (e.g. pheromone traps) over chemical sprays?",
  "Do you maintain digital records of farm input expenditures and harvest yields?",
  "Can you operate automated drip irrigation timers or solar-powered pumps?",
  "Do you participate in Farmer Producer Organization (FPO) collective selling?",
  "Have you conducted a Soil Health Card laboratory test within the last 12 months?"
];

export default function SkillAssessmentView() {
  const { user } = useAuth();
  const isFarmer = user?.role === 'FARMER';

  const [skills, setSkills] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [regionalGaps, setRegionalGaps] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quiz Modal State
  const [showQuiz, setShowQuiz] = useState(false);
  const [selectedFarmerId, setSelectedFarmerId] = useState('');
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [answers, setAnswers] = useState(Array(10).fill(false));
  const [quizResult, setQuizResult] = useState(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  useEffect(() => {
    fetchData();
  }, [isFarmer, user]);

  const fetchData = () => {
    setLoading(true);
    const promises = [getSkillsMaster(), getRegionalSkillGaps()];
    if (!isFarmer) {
      promises.push(getFarmers());
    }

    Promise.all(promises)
      .then(([skRes, gapRes, fRes]) => {
        setSkills(skRes.data || []);
        setRegionalGaps(gapRes.data.regional_skill_gaps || []);

        if (isFarmer) {
          const fid = user?.farmer_profile?.farmer_id || 'F10482';
          setSelectedFarmerId(fid);
        } else if (fRes) {
          const fList = fRes.data.results || fRes.data || [];
          setFarmers(fList);
          if (fList.length > 0) setSelectedFarmerId(fList[0].farmer_id || fList[0].id);
        }

        if (skRes.data?.length > 0) setSelectedSkillId(skRes.data[0].id);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleAnswerToggle = (idx) => {
    const updated = [...answers];
    updated[idx] = !updated[idx];
    setAnswers(updated);
  };

  const submitQuiz = async () => {
    setSubmittingQuiz(true);
    setQuizResult(null);

    try {
      const res = await takeSkillAssessmentQuiz({
        farmer_id: selectedFarmerId,   // sends farmer_id string e.g. 'F10482'
        skill_id: selectedSkillId,
        answers: answers.map((a) => (a ? 1 : 0)),
      });
      setQuizResult(res.data);
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingQuiz(false);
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
            <Award className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Skill Master & Interactive Assessment Engine</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Standardized Skill Scoring: 0–30 (Beginner), 31–60 (Intermediate), 61–80 (Advanced), 81–100 (Expert).
          </p>
        </div>

        <button
          onClick={() => { setShowQuiz(true); setQuizResult(null); }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg text-xs flex items-center gap-2 shadow-xs"
        >
          <Play className="w-3.5 h-3.5 fill-current" /> Take 10-Question Skill Quiz
        </button>
      </div>

      {/* Skill Master Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {skills.map((s) => (
          <div key={s.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                {s.category}
              </span>
              <span className="text-xs font-semibold text-slate-500">Benchmark: {s.benchmark_score}/100</span>
            </div>

            <h3 className="font-bold text-base text-slate-900">{s.name}</h3>
            <p className="text-xs text-slate-500 line-clamp-2">{s.description}</p>
          </div>
        ))}
      </div>

      {/* Regional Skill Gap Table (Function 30) */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-sm">Regional Skill-Gap Analysis</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Skill Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Current Avg Score</th>
                <th className="p-3">Required Benchmark</th>
                <th className="p-3">Calculated Gap Score</th>
                <th className="p-3">Urgency Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {regionalGaps.map((gap, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="p-3 font-bold text-slate-900">{gap.skill_name}</td>
                  <td className="p-3">{gap.category}</td>
                  <td className="p-3 font-semibold">{gap.current_skill_avg} / 100</td>
                  <td className="p-3">{gap.required_skill_benchmark} / 100</td>
                  <td className="p-3 font-bold text-red-600">{gap.skill_gap_score}</td>
                  <td className="p-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${gap.severity === 'CRITICAL' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                      {gap.severity} 🔴
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quiz Modal */}
      {showQuiz && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-base text-slate-900">Skill Assessment Quiz (10 Questions)</h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  {isFarmer ? 'Assessed Candidate:' : 'Select Farmer:'}
                </label>
                {isFarmer ? (
                  <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900 font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{user?.farmer_profile?.name || user?.first_name || 'Ramesh Patil'} ({user?.farmer_profile?.farmer_id || 'F10482'})</span>
                  </div>
                ) : (
                  <select
                    value={selectedFarmerId}
                    onChange={(e) => setSelectedFarmerId(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-semibold"
                  >
                    {farmers.map((f) => (
                      <option key={f.id} value={f.farmer_id || f.id}>{f.farmer_id} — {f.name}</option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Select Target Skill:</label>
                <select
                  value={selectedSkillId}
                  onChange={(e) => setSelectedSkillId(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-semibold"
                >
                  {skills.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2 text-xs border-t border-b border-slate-100 py-3">
              {QUIZ_QUESTIONS.map((q, idx) => (
                <label key={idx} className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={answers[idx]}
                    onChange={() => handleAnswerToggle(idx)}
                    className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-slate-700 font-medium">{idx + 1}. {q}</span>
                </label>
              ))}
            </div>

            {quizResult && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-xl space-y-1">
                <div className="flex items-center justify-between font-bold">
                  <span>Assessment Calculated Score:</span>
                  <span className="bg-emerald-600 text-white px-2 py-0.5 rounded">{quizResult.assessment_score} / 100</span>
                </div>
                <p>Standardized Level: <strong>{quizResult.proficiency_label}</strong> (Level {quizResult.skill_level}/10)</p>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button onClick={() => setShowQuiz(false)} className="bg-slate-100 text-slate-700 font-bold py-2 px-4 rounded-lg text-xs">
                Close
              </button>
              <button
                onClick={submitQuiz}
                disabled={submittingQuiz}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-5 rounded-lg text-xs shadow-xs"
              >
                {submittingQuiz ? 'Evaluating...' : 'Submit Quiz & Calculate Level'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
