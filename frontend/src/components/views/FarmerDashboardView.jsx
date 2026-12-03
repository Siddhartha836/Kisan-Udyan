import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getMyFarmerTwin, enrollFarmerInCourse } from '../../api';
import {
  Sprout,
  DollarSign,
  Award,
  BookOpen,
  TrendingUp,
  MapPin,
  ShieldCheck,
  Bot,
  Scale,
  Bug,
  FileText,
  PhoneCall,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Layers,
  Sparkles
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function FarmerDashboardView({ onNavigate }) {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [enrollSuccess, setEnrollSuccess] = useState('');

  useEffect(() => {
    fetchTwin();
  }, []);

  const fetchTwin = () => {
    setLoading(true);
    getMyFarmerTwin()
      .then((res) => setData(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleEnroll = async (programId) => {
    if (!data?.profile) return;
    setEnrollingId(programId);
    setEnrollSuccess('');
    try {
      await enrollFarmerInCourse({
        farmer_id: data.profile.id,
        program_id: programId
      });
      setEnrollSuccess('Enrolled successfully! You can track attendance in Training tab.');
      fetchTwin();
    } catch (err) {
      console.error(err);
    } finally {
      setEnrollingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  const profile = data?.profile || user?.farmer_profile || {
    name: user?.first_name ? `${user.first_name} ${user.last_name || ''}` : user?.username,
    farmer_id: 'KS-MH-NAS-000001',
    district: user?.district || 'Nashik',
    state: user?.state || 'Maharashtra',
    land_size: 3.2,
    primary_crop: 'Grapes',
    current_income: 210000,
    irrigation_type: 'Traditional / Canal',
    tech_adoption_score: 55,
    cluster_group: 'Cluster A - High-Potential Adopter'
  };

  const skills = data?.skills || [
    { skill__name: 'Smart Irrigation & Fertigation', assessment_score: 65, skill_level: 6, verified: true },
    { skill__name: 'Post-Harvest Cold Storage', assessment_score: 45, skill_level: 4, verified: false },
    { skill__name: 'Organic & Integrated Pest Management', assessment_score: 58, skill_level: 5, verified: true }
  ];

  const enrollments = data?.enrollments || [];
  const recs = data?.recommendations || [];
  
  const incomeHistory = data?.income_history?.length > 0
    ? data.income_history
    : [
        { year: 2024, annual_income: Math.round(profile.current_income * 0.85), source_label: 'Baseline' },
        { year: 2025, annual_income: profile.current_income, source_label: 'Current' },
        { year: 2026, annual_income: Math.round(profile.current_income * 1.18), source_label: 'Post-Training (Target)' },
        { year: 2027, annual_income: Math.round(profile.current_income * 1.35), source_label: '12M Projected' },
      ];

  return (
    <div className="space-y-6">
      {/* Personalized Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-950 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-emerald-500/30 text-emerald-200 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              Verified Government Farmer Twin
            </span>
            <span className="bg-white/10 text-emerald-100 text-xs font-semibold px-2.5 py-0.5 rounded-full">
              ID: {profile.farmer_id}
            </span>
          </div>

          <h2 className="text-2xl font-extrabold flex items-center gap-2">
            Namaste, {profile.name}! 🌾
          </h2>

          <p className="text-emerald-100/90 text-xs sm:text-sm">
            Welcome to your personal farm dashboard. Track your crop health, verified skills, tailored AI recommendations, and government subsidies in one place.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
            <span className="bg-emerald-900/60 border border-emerald-600/40 text-emerald-200 px-3 py-1 rounded-lg flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-300" />
              {profile.village ? `${profile.village}, ` : ''}{profile.district}, {profile.state}
            </span>
            <span className="bg-emerald-900/60 border border-emerald-600/40 text-emerald-200 px-3 py-1 rounded-lg">
              Segment: <strong>{profile.cluster_group}</strong>
            </span>
            <button
              onClick={() => onNavigate('chatbot')}
              className="bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold px-3.5 py-1 rounded-lg flex items-center gap-1.5 shadow-sm transition-all text-xs"
            >
              <Bot className="w-3.5 h-3.5" /> Open Kisan AI Sahayak
            </button>
          </div>
        </div>

        <div className="absolute right-4 -bottom-6 opacity-10 pointer-events-none">
          <Sprout className="w-64 h-64 text-white" />
        </div>
      </div>

      {/* Personal KPI Grid (Only Farmer's Own Data) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">My Land & Crop</span>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Sprout className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{profile.land_size} Acres</p>
          <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1 mt-1">
            Primary: {profile.primary_crop || profile.crop}
          </span>
          <p className="text-[10px] text-slate-400 mt-0.5">Irrigation: {profile.irrigation_type}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">My Annual Income</span>
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">₹{profile.current_income?.toLocaleString()}</p>
          <span className="text-xs text-emerald-600 font-bold flex items-center gap-1 mt-1">
            <TrendingUp className="w-3.5 h-3.5" /> +18.5% Target Growth
          </span>
          <p className="text-[10px] text-slate-400 mt-0.5">Verified via seasonal harvest telemetry</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Tech Readiness</span>
            <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{profile.tech_adoption_score}/100</p>
          <span className="text-xs text-purple-700 font-semibold mt-1 inline-block">
            {profile.tech_adoption_score >= 60 ? 'High Digital Adopter' : 'Moderate Readiness'}
          </span>
          <p className="text-[10px] text-slate-400 mt-0.5">Eligible for Smart Agriculture Grants</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">My Skills Assessed</span>
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{skills.length} Skills</p>
          <button
            onClick={() => onNavigate('skills-assessment')}
            className="text-xs text-emerald-600 font-bold hover:underline mt-1 inline-block"
          >
            Take Skill Quiz & Level Up →
          </button>
          <p className="text-[10px] text-slate-400 mt-0.5">{enrollments.filter(e => e.certificate_id).length} Digital Certificates</p>
        </div>
      </div>

      {enrollSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold flex items-center justify-between">
          <span>{enrollSuccess}</span>
          <button onClick={() => setEnrollSuccess('')} className="text-emerald-900 font-bold">×</button>
        </div>
      )}

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personalized AI Recommendations */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-600" />
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Personalized AI Recommendations for You</h3>
                  <p className="text-[11px] text-slate-500">Custom matched for your crop ({profile.primary_crop}) and land size</p>
                </div>
              </div>
              <button
                onClick={() => onNavigate('recommendations-ai')}
                className="text-xs text-emerald-600 hover:underline font-bold"
              >
                View Full Engine →
              </button>
            </div>

            <div className="space-y-3">
              {recs.slice(0, 2).map((rec, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                          #{idx + 1} Best Match
                        </span>
                        <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded">
                          {rec.category}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 mt-1">{rec.title}</h4>
                      <p className="text-[11px] text-slate-500">Provider: <strong>{rec.provider}</strong> • Duration: {rec.duration_weeks} Weeks • Cost: ₹{rec.cost}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Match Score</span>
                      <p className="text-xl font-extrabold text-emerald-600">{rec.recommendation_score}%</p>
                    </div>
                  </div>

                  {rec.xai_reasons && (
                    <div className="text-[11px] text-slate-700 bg-white p-2.5 rounded-lg border border-slate-100 space-y-1">
                      <span className="font-bold text-emerald-900 text-[10px] block">Why Recommended for Your Farm:</span>
                      {rec.xai_reasons.slice(0, 2).map((r, rIdx) => (
                        <p key={rIdx} className="flex items-center gap-1.5 text-slate-600">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span>{r}</span>
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-semibold text-emerald-700">Subsidized under KisanSkill360</span>
                    <button
                      onClick={() => handleEnroll(rec.program_id)}
                      disabled={enrollingId === rec.program_id}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded-lg text-xs shadow-xs transition-colors"
                    >
                      {enrollingId === rec.program_id ? 'Enrolling...' : 'Enroll in Course'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Income Growth Trajectory (Personal) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">My Annual Income Trajectory</h3>
                <p className="text-[11px] text-slate-500">Historical & projected growth through skill interventions</p>
              </div>
              <button
                onClick={() => onNavigate('outcome-submission')}
                className="text-xs text-emerald-600 hover:underline font-bold"
              >
                Submit Harvest Outcome →
              </button>
            </div>

            <div className="h-60 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={incomeHistory}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value) => [`₹${value.toLocaleString()}`, 'Annual Income']} />
                  <Line type="monotone" dataKey="annual_income" stroke="#059669" strokeWidth={3} dot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column (1 col) - Skills & Quick Helper Tools */}
        <div className="space-y-6">
          {/* My Skills & Quiz Status */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-600" /> My Verified Skills
              </h3>
              <button
                onClick={() => onNavigate('skills-assessment')}
                className="text-emerald-600 font-bold hover:underline text-xs"
              >
                Quiz
              </button>
            </div>

            <div className="space-y-3">
              {skills.map((s, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">{s.skill__name}</span>
                    <span className="font-bold text-emerald-700">Level {s.skill_level}/10</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full"
                      style={{ width: `${Math.min(100, (s.skill_level / 10) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => onNavigate('skills-assessment')}
              className="w-full mt-2 py-2 bg-slate-100 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 font-bold rounded-xl transition-colors text-center block"
            >
              Take Assessment Quiz
            </button>
          </div>

          {/* Quick AI Agriculture Tools */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3 text-xs">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <Bot className="w-4 h-4 text-emerald-600" /> Kisan AI Sahayak Tools
            </h3>
            <p className="text-slate-500 text-[11px]">Instant answers to what to do and how to do:</p>

            <div className="space-y-2">
              <button
                onClick={() => onNavigate('chatbot')}
                className="w-full p-2.5 rounded-xl bg-emerald-50/60 hover:bg-emerald-100/70 border border-emerald-200 text-left font-semibold text-emerald-900 flex items-center justify-between transition-all"
              >
                <span className="flex items-center gap-2">
                  <Sprout className="w-4 h-4 text-emerald-700" /> Soil-to-Crop ML Predictor
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => onNavigate('chatbot')}
                className="w-full p-2.5 rounded-xl bg-amber-50/60 hover:bg-amber-100/70 border border-amber-200 text-left font-semibold text-amber-900 flex items-center justify-between transition-all"
              >
                <span className="flex items-center gap-2">
                  <Bug className="w-4 h-4 text-amber-700" /> Plant Doctor & Pest Cure
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => onNavigate('chatbot')}
                className="w-full p-2.5 rounded-xl bg-blue-50/60 hover:bg-blue-100/70 border border-blue-200 text-left font-semibold text-blue-900 flex items-center justify-between transition-all"
              >
                <span className="flex items-center gap-2">
                  <Scale className="w-4 h-4 text-blue-700" /> Fertilizer Dosage Calculator
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => onNavigate('chatbot')}
                className="w-full p-2.5 rounded-xl bg-purple-50/60 hover:bg-purple-100/70 border border-purple-200 text-left font-semibold text-purple-900 flex items-center justify-between transition-all"
              >
                <span className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-700" /> PM-KISAN & Subsidies
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Official Helplines */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-4 rounded-2xl shadow-sm text-xs space-y-2">
            <h4 className="font-bold flex items-center gap-1.5 text-emerald-300">
              <PhoneCall className="w-4 h-4" /> 24x7 Government Helplines
            </h4>
            <div className="space-y-1 text-slate-300 text-[11px]">
              <p>🌾 Kisan Call Center: <strong className="text-white">1800-180-1551</strong></p>
              <p>🏛️ PM-KISAN Helpline: <strong className="text-white">155261</strong></p>
              <p>🌧️ Crop Insurance: <strong className="text-white">14447</strong></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
