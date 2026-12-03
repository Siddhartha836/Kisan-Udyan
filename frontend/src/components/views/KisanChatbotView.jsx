import React, { useState, useEffect, useRef } from 'react';
import {
  sendChatMessage,
  recommendCropML,
  diagnosePest,
  calculateFertilizer,
  getGovernmentSchemes,
  checkSchemeEligibility
} from '../../api';
import {
  Bot,
  Send,
  Volume2,
  VolumeX,
  Sparkles,
  Sprout,
  Bug,
  Scale,
  FileText,
  CheckCircle2,
  ShieldCheck,
  PhoneCall,
  RefreshCw,
  Copy,
  Check,
  ExternalLink,
  Sliders,
  ChevronRight,
  AlertTriangle,
  Award
} from 'lucide-react';

export default function KisanChatbotView() {
  const [activeTab, setActiveTab] = useState('chat'); // 'chat', 'crop_ml', 'pest_doctor', 'fertilizer', 'schemes'
  
  // Chat state
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'assistant',
      content: `### 🌾 Namaste! I am Kisan Sahayak — Your Government Agriculture AI Assistant
I provide verified answers on **what to do** and **how to do** for Indian farmers and agricultural officers:

- **🌾 Soil & Crop ML**: Recommend high-yield crops based on your soil NPK & rainfall.
- **🔍 Plant Doctor**: Diagnose crop diseases and get organic remedies & government-approved treatments.
- **⚖️ Fertilizer Calculator**: Calculate exact bags of Urea, DAP, and Potash per acre.
- **🏛️ Government Schemes**: Step-by-step application guidance for **PM-KISAN**, **PMFBY Crop Insurance**, **Kisan Credit Card (KCC)**, and **Drip Irrigation Subsidies**.

*Select a quick question below or type your inquiry to get started.*`,
      intent: 'welcome',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);

  // Crop ML Tool state
  const [soilN, setSoilN] = useState(85);
  const [soilP, setSoilP] = useState(48);
  const [soilK, setSoilK] = useState(40);
  const [ph, setPh] = useState(6.5);
  const [rainfall, setRainfall] = useState(140);
  const [cropResult, setCropResult] = useState(null);
  const [cropLoading, setCropLoading] = useState(false);

  // Pest Doctor state
  const [pestCrop, setPestCrop] = useState('Grapes');
  const [symptomsInput, setSymptomsInput] = useState('white powdery patches on leaves and berry cracking');
  const [pestResult, setPestResult] = useState(null);
  const [pestLoading, setPestLoading] = useState(false);

  // Fertilizer Tool state
  const [fertCrop, setFertCrop] = useState('Wheat');
  const [fertAcres, setFertAcres] = useState(2.0);
  const [fertResult, setFertResult] = useState(null);
  const [fertLoading, setFertLoading] = useState(false);

  // Schemes Tool state
  const [schemes, setSchemes] = useState([]);
  const [schemeSearch, setSchemeSearch] = useState('');
  const [eligibilityData, setEligibilityData] = useState(null);
  const [eligLand, setEligLand] = useState(3.0);
  const [eligCrop, setEligCrop] = useState('Cotton');

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    getGovernmentSchemes().then(res => setSchemes(res.data.schemes || [])).catch(console.error);
  }, []);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || loading) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const res = await sendChatMessage({ message: text, language: 'en' });
      const botMsg = {
        id: Date.now() + 1,
        sender: 'assistant',
        content: res.data.reply,
        intent: res.data.intent,
        tool_card: res.data.tool_card,
        suggested_questions: res.data.suggested_questions,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'assistant',
          content: 'Sorry, I encountered a temporary connection issue. Please check that the server is running or call the Kisan Call Center toll-free at 1800-180-1551.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleRunCropML = async () => {
    setCropLoading(true);
    try {
      const res = await recommendCropML({
        N: soilN,
        P: soilP,
        K: soilK,
        ph: ph,
        rainfall: rainfall
      });
      setCropResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setCropLoading(false);
    }
  };

  const handleRunPestDoctor = async () => {
    setPestLoading(true);
    try {
      const res = await diagnosePest({
        crop: pestCrop,
        symptoms_text: symptomsInput
      });
      setPestResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setPestLoading(false);
    }
  };

  const handleRunFertilizer = async () => {
    setFertLoading(true);
    try {
      const res = await calculateFertilizer({
        crop: fertCrop,
        land_acres: fertAcres
      });
      setFertResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setFertLoading(false);
    }
  };

  const handleCheckEligibility = async () => {
    try {
      const res = await checkSchemeEligibility({
        land_size: eligLand,
        crop: eligCrop,
        state: 'Maharashtra',
        is_landowner: true
      });
      setEligibilityData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSpeak = (text) => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in this browser.');
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const cleanText = text.replace(/[*#>`_-]/g, ' ');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const quickPrompts = [
    { label: '🌾 Recommend crop for my soil', prompt: 'Recommend the best crop for soil with N=85, P=48, K=40, pH=6.5, rainfall=140mm' },
    { label: '🏛️ How to apply for PM-KISAN', prompt: 'How to apply for PM-KISAN scheme step-by-step and what documents are required?' },
    { label: '🐛 White powder on Grape leaves', prompt: 'My grapes have white powdery patches on leaves and cracked berries. What should I do?' },
    { label: '⚖️ Fertilizer for 2 acres Wheat', prompt: 'How much Urea, DAP, and Potash is needed for 2 acres of Wheat?' },
    { label: '💧 55% Drip irrigation subsidy', prompt: 'How to get 55% subsidy on Drip and Sprinkler irrigation under PMKSY?' },
    { label: '💳 Kisan Credit Card (KCC) loan', prompt: 'What is the procedure and eligibility to get a Kisan Credit Card (KCC) at 4% interest?' }
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-950 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-emerald-500/30 text-emerald-200 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              Government Agricultural Intelligence Portal
            </span>
            <span className="bg-white/10 text-emerald-100 text-xs font-semibold px-2.5 py-0.5 rounded-full">
              Kisan AI Sahayak (किसान सहायक)
            </span>
          </div>

          <h2 className="text-2xl font-extrabold flex items-center gap-2">
            <Bot className="w-7 h-7 text-emerald-300" />
            AI Farmer Advisory & Machine Learning Suite
          </h2>

          <p className="text-emerald-100/90 text-xs sm:text-sm">
            Answers <strong>"how to do"</strong> and <strong>"what to do"</strong> across crop management, disease diagnosis, fertilizer dosages, and central/state government welfare schemes.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
            <span className="bg-emerald-900/60 border border-emerald-600/40 text-emerald-200 px-3 py-1 rounded-lg flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5 text-amber-300" />
              Kisan Call Center: <strong>1800-180-1551 (Toll-Free)</strong>
            </span>
            <span className="bg-emerald-900/60 border border-emerald-600/40 text-emerald-200 px-3 py-1 rounded-lg">
              ICAR & CIBRC Certified Guidelines
            </span>
          </div>
        </div>

        <div className="absolute right-4 -bottom-6 opacity-10 pointer-events-none">
          <Sprout className="w-64 h-64 text-white" />
        </div>
      </div>

      {/* Module Navigation Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-xl border border-slate-200 shadow-2xs text-xs font-bold">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            activeTab === 'chat' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Bot className="w-4 h-4" /> 1. Live AI Advisory Dialogue
        </button>

        <button
          onClick={() => { setActiveTab('crop_ml'); if (!cropResult) handleRunCropML(); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            activeTab === 'crop_ml' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Sprout className="w-4 h-4" /> 2. Soil-to-Crop ML Predictor
        </button>

        <button
          onClick={() => { setActiveTab('pest_doctor'); if (!pestResult) handleRunPestDoctor(); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            activeTab === 'pest_doctor' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Bug className="w-4 h-4" /> 3. Plant Doctor & Pest Diagnosis
        </button>

        <button
          onClick={() => { setActiveTab('fertilizer'); if (!fertResult) handleRunFertilizer(); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            activeTab === 'fertilizer' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Scale className="w-4 h-4" /> 4. Fertilizer Dosage Calculator
        </button>

        <button
          onClick={() => setActiveTab('schemes')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            activeTab === 'schemes' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-4 h-4" /> 5. Government Schemes & Eligibility
        </button>
      </div>

      {/* TAB 1: LIVE CHATBOT */}
      {activeTab === 'chat' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Chat Workspace */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-[650px] overflow-hidden">
            {/* Chat Messages Log */}
            <div className="flex-1 p-5 overflow-y-auto space-y-4 text-xs bg-slate-50/50">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.sender === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className={`max-w-[85%] rounded-2xl p-4 shadow-2xs space-y-2 ${
                    msg.sender === 'user'
                      ? 'bg-emerald-600 text-white rounded-tr-none'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                  }`}>
                    {/* Header info */}
                    <div className="flex items-center justify-between gap-4 border-b pb-1.5 text-[10px] opacity-75">
                      <span className="font-bold">
                        {msg.sender === 'user' ? 'You (Farmer / Officer)' : 'Kisan Sahayak AI'}
                      </span>
                      <span>{msg.timestamp}</span>
                    </div>

                    {/* Content formatted */}
                    <div className="whitespace-pre-line leading-relaxed text-xs">
                      {msg.content}
                    </div>

                    {/* Optional Interactive ML Tool Card inside Message */}
                    {msg.tool_card && (
                      <div className="mt-3 p-3 bg-emerald-50/80 border border-emerald-200 rounded-xl space-y-2">
                        <div className="flex items-center justify-between text-emerald-900 font-bold">
                          <span className="flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                            {msg.tool_card.title}
                          </span>
                          <span className="text-[10px] bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full uppercase">
                            ML Verified
                          </span>
                        </div>

                        {msg.tool_card.tool_type === 'crop_recommendation_ml' && (
                          <div className="grid grid-cols-3 gap-2 text-center pt-1">
                            {msg.tool_card.data?.top_recommendations?.map((r, i) => (
                              <div key={i} className="bg-white p-2 rounded-lg border border-emerald-100">
                                <span className="text-[10px] font-bold text-slate-500">#{i+1} Match</span>
                                <p className="font-extrabold text-sm text-emerald-700">{r.crop}</p>
                                <span className="text-[10px] text-emerald-600 font-bold">{r.confidence_pct}%</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {msg.tool_card.tool_type === 'fertilizer_calculator' && (
                          <div className="grid grid-cols-3 gap-2 text-center pt-1">
                            <div className="bg-white p-2 rounded-lg border border-emerald-100">
                              <span className="text-[10px] text-slate-500">Urea Bags</span>
                              <p className="font-extrabold text-emerald-700">{msg.tool_card.data?.commercial_fertilizers_needed?.urea_50kg_bags}</p>
                            </div>
                            <div className="bg-white p-2 rounded-lg border border-emerald-100">
                              <span className="text-[10px] text-slate-500">DAP Bags</span>
                              <p className="font-extrabold text-emerald-700">{msg.tool_card.data?.commercial_fertilizers_needed?.dap_50kg_bags}</p>
                            </div>
                            <div className="bg-white p-2 rounded-lg border border-emerald-100">
                              <span className="text-[10px] text-slate-500">MOP Bags</span>
                              <p className="font-extrabold text-emerald-700">{msg.tool_card.data?.commercial_fertilizers_needed?.mop_potash_50kg_bags}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Actions: Speak & Copy */}
                    {msg.sender === 'assistant' && (
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-[10px]">
                        <button
                          onClick={() => handleSpeak(msg.content)}
                          className="flex items-center gap-1 text-slate-500 hover:text-emerald-700 font-semibold transition-colors"
                        >
                          {speaking ? <VolumeX className="w-3.5 h-3.5 text-red-500" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-600" />}
                          {speaking ? 'Stop Speech' : 'Listen Aloud'}
                        </button>

                        <button
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="flex items-center gap-1 text-slate-500 hover:text-emerald-700 font-semibold transition-colors"
                        >
                          {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          {copiedId === msg.id ? 'Copied' : 'Copy Advisory'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 text-xs text-slate-500 flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                    Kisan Sahayak is synthesizing official guidelines & running ML models...
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-4 bg-white border-t border-slate-200 space-y-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask any 'how to' or 'what to do' (e.g. How to apply for PM-KISAN, fertilizer for 3 acres, crop recommendation)..."
                  className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim() || loading}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-4 py-3 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
                >
                  <Send className="w-4 h-4" /> Send
                </button>
              </form>
            </div>
          </div>

          {/* Quick Prompts & Knowledge Sidebar */}
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" /> Common Farmer Inquiries
              </h4>

              <div className="space-y-2">
                {quickPrompts.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(q.prompt)}
                    className="w-full text-left p-2.5 rounded-lg bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs text-slate-700 hover:text-emerald-900 transition-all font-medium flex items-center justify-between group"
                  >
                    <span>{q.label}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-4 rounded-xl border border-emerald-200 space-y-2 text-xs">
              <h5 className="font-bold text-emerald-950 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700" /> Official Agricultural Helplines
              </h5>
              <p className="text-slate-600 text-[11px]">
                Nationwide 24x7 toll-free support for farmers:
              </p>
              <div className="space-y-1 font-semibold text-emerald-900">
                <p>📞 Kisan Call Center: <strong>1800-180-1551</strong></p>
                <p>🏛️ PM-KISAN Portal: <strong>155261 / 1800-115-526</strong></p>
                <p>🌧️ Crop Insurance: <strong>14447</strong></p>
                <p>⚖️ e-NAM Mandi: <strong>1800-270-0224</strong></p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SOIL-TO-CROP ML PREDICTOR */}
      {activeTab === 'crop_ml' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Soil Input Sliders */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 text-xs">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Sprout className="w-5 h-5 text-emerald-600" />
              <div>
                <h3 className="font-bold text-sm text-slate-900">Soil & Weather Parameters</h3>
                <p className="text-[11px] text-slate-500">Trained Random Forest Multi-Crop Classifier</p>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Nitrogen (N) Content:</span>
                <span className="text-emerald-700 font-bold">{soilN} kg/ha</span>
              </div>
              <input
                type="range" min="10" max="140"
                value={soilN}
                onChange={e => setSoilN(e.target.value)}
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Phosphorus (P) Content:</span>
                <span className="text-emerald-700 font-bold">{soilP} kg/ha</span>
              </div>
              <input
                type="range" min="5" max="145"
                value={soilP}
                onChange={e => setSoilP(e.target.value)}
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Potassium (K) Content:</span>
                <span className="text-emerald-700 font-bold">{soilK} kg/ha</span>
              </div>
              <input
                type="range" min="5" max="205"
                value={soilK}
                onChange={e => setSoilK(e.target.value)}
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Soil pH Level:</span>
                <span className="text-emerald-700 font-bold">{ph} pH</span>
              </div>
              <input
                type="range" min="4.5" max="9.0" step="0.1"
                value={ph}
                onChange={e => setPh(e.target.value)}
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Average Rainfall:</span>
                <span className="text-emerald-700 font-bold">{rainfall} mm</span>
              </div>
              <input
                type="range" min="20" max="300"
                value={rainfall}
                onChange={e => setRainfall(e.target.value)}
                className="w-full accent-emerald-600"
              />
            </div>

            <button
              onClick={handleRunCropML}
              disabled={cropLoading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
            >
              {cropLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Run Crop Recommendation ML
            </button>
          </div>

          {/* Inference Output Cards */}
          <div className="lg:col-span-2 space-y-4">
            {cropResult && (
              <div className="space-y-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Primary ML Recommendation</span>
                    <h3 className="text-2xl font-extrabold text-emerald-700">{cropResult.primary_recommendation}</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Model Confidence</span>
                    <p className="text-2xl font-extrabold text-slate-900">
                      {cropResult.top_recommendations?.[0]?.confidence_pct}%
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {cropResult.top_recommendations?.map((r, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded">
                          Rank #{idx + 1}
                        </span>
                        <span className="text-xs font-bold text-emerald-600">{r.confidence_pct}% Match</span>
                      </div>

                      <h4 className="font-extrabold text-base text-slate-900">{r.crop}</h4>
                      <p className="text-[11px] text-slate-500">Season: <strong>{r.season}</strong></p>
                      <p className="text-[11px] text-slate-500">Yield: <strong>{r.expected_yield}</strong></p>
                      <p className="text-[11px] text-emerald-700 font-bold">MSP: ₹{r.government_msp_inr}/quintal</p>
                    </div>
                  ))}
                </div>

                {/* What To Do Next Box */}
                <div className="bg-emerald-50/70 p-5 rounded-2xl border border-emerald-200 text-xs space-y-2 text-slate-800">
                  <h4 className="font-bold text-emerald-950 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> What To Do Next (Government Guidelines):
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-slate-700">
                    <li>Purchase high-germination certified seed varieties from your local Krishi Seva Kendra.</li>
                    <li>Avail 50% seed subsidy under Sub-Mission on Seeds and Planting Material (SMSP).</li>
                    <li>Apply basal dose of fertilizer before sowing. Calculate required bags using Tab 4.</li>
                    <li>Register for PMFBY crop insurance within the prescribed sowing cut-off date.</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PLANT DOCTOR & PEST DIAGNOSTICS */}
      {activeTab === 'pest_doctor' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 text-xs">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Bug className="w-5 h-5 text-emerald-600" />
              <div>
                <h3 className="font-bold text-sm text-slate-900">Crop Health Check</h3>
                <p className="text-[11px] text-slate-500">ICAR & CIBRC Approved Diagnostics</p>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Select Crop:</label>
              <select
                value={pestCrop}
                onChange={e => setPestCrop(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800"
              >
                <option value="Grapes">Grapes (द्राक्ष)</option>
                <option value="Cotton">Cotton (कापूस)</option>
                <option value="Wheat">Wheat (गहू)</option>
                <option value="Rice">Rice (भात)</option>
                <option value="Tomato">Tomato (टोमॅटो)</option>
                <option value="Maize">Maize (मका)</option>
                <option value="Sugarcane">Sugarcane (ऊस)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Observed Symptoms / Damage:</label>
              <textarea
                rows="4"
                value={symptomsInput}
                onChange={e => setSymptomsInput(e.target.value)}
                placeholder="Describe leaf color, spots, holes, curling, wilting, or insect appearance..."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800"
              />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Quick Symptom Chips:</span>
              <div className="flex flex-wrap gap-1">
                {['white powder on leaves', 'yellow leaf rust', 'pink bollworm holes', 'leaf curl and stunted', 'dead hearts in paddy', 'red rot inside stalk'].map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => { setSymptomsInput(s); }}
                    className="text-[10px] bg-slate-100 hover:bg-emerald-100 text-slate-700 px-2 py-1 rounded-md"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleRunPestDoctor}
              disabled={pestLoading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
            >
              {pestLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Bug className="w-4 h-4" />}
              Diagnose & Get Treatment
            </button>
          </div>

          {/* Diagnostic Results */}
          <div className="lg:col-span-2 space-y-4">
            {pestResult?.primary_diagnosis && (
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Identified Pathogen / Pest</span>
                    <h3 className="text-xl font-bold text-slate-900">{pestResult.primary_diagnosis.disease_name}</h3>
                    <p className="text-xs text-slate-500">Crop: <strong>{pestResult.primary_diagnosis.crop}</strong></p>
                  </div>
                  <div className="text-right">
                    <span className="bg-red-100 text-red-800 font-extrabold px-2.5 py-1 rounded-full text-xs">
                      {pestResult.primary_diagnosis.severity} Severity
                    </span>
                    <p className="text-xs text-emerald-600 font-bold mt-1">
                      {pestResult.primary_diagnosis.confidence_score}% Match
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 space-y-1">
                    <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                      <Sprout className="w-4 h-4 text-emerald-600" /> 1. Organic & Biological Control:
                    </span>
                    <p className="text-slate-700">{pestResult.primary_diagnosis.organic_control}</p>
                  </div>

                  <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 space-y-1">
                    <span className="font-bold text-blue-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-blue-600" /> 2. Government CIBRC Chemical Control & Dosage:
                    </span>
                    <p className="text-slate-700">{pestResult.primary_diagnosis.government_approved_chemical}</p>
                  </div>

                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-1">
                    <span className="font-bold text-amber-900 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600" /> 3. Agronomic Prevention & Field Sanitation:
                    </span>
                    <p className="text-slate-700">{pestResult.primary_diagnosis.prevention_action}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: FERTILIZER CALCULATOR */}
      {activeTab === 'fertilizer' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 text-xs">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Scale className="w-5 h-5 text-emerald-600" />
              <div>
                <h3 className="font-bold text-sm text-slate-900">Fertilizer Calculator</h3>
                <p className="text-[11px] text-slate-500">Exact 50kg Bags Calculation</p>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Target Crop:</label>
              <select
                value={fertCrop}
                onChange={e => setFertCrop(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800"
              >
                <option value="Wheat">Wheat (गहू)</option>
                <option value="Rice">Rice (भात)</option>
                <option value="Cotton">Cotton (कापूस)</option>
                <option value="Sugarcane">Sugarcane (ऊस)</option>
                <option value="Grapes">Grapes (द्राक्ष)</option>
                <option value="Maize">Maize (मका)</option>
                <option value="Tomato">Tomato (टोमॅटो)</option>
                <option value="Potato">Potato (बटाटा)</option>
                <option value="Banana">Banana (केळी)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Land Holding Size:</span>
                <span className="text-emerald-700 font-bold">{fertAcres} Acres</span>
              </div>
              <input
                type="range" min="0.5" max="15.0" step="0.5"
                value={fertAcres}
                onChange={e => setFertAcres(parseFloat(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <button
              onClick={handleRunFertilizer}
              disabled={fertLoading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
            >
              {fertLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Scale className="w-4 h-4" />}
              Calculate Bags Required
            </button>
          </div>

          <div className="lg:col-span-2 space-y-4">
            {fertResult && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Urea (46% N) Needed</span>
                    <p className="text-2xl font-extrabold text-emerald-600">
                      {fertResult.commercial_fertilizers_needed?.urea_50kg_bags} Bags
                    </p>
                    <span className="text-xs text-slate-500">({fertResult.commercial_fertilizers_needed?.urea_total_kg} kg)</span>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">DAP (18:46:0) Needed</span>
                    <p className="text-2xl font-extrabold text-blue-600">
                      {fertResult.commercial_fertilizers_needed?.dap_50kg_bags} Bags
                    </p>
                    <span className="text-xs text-slate-500">({fertResult.commercial_fertilizers_needed?.dap_total_kg} kg)</span>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">MOP Potash Needed</span>
                    <p className="text-2xl font-extrabold text-amber-600">
                      {fertResult.commercial_fertilizers_needed?.mop_potash_50kg_bags} Bags
                    </p>
                    <span className="text-xs text-slate-500">({fertResult.commercial_fertilizers_needed?.mop_total_kg} kg)</span>
                  </div>
                </div>

                {/* Schedule Accordion / Steps */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3 text-xs">
                  <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-emerald-600" /> Split Application Calendar (How & When To Apply)
                  </h4>

                  <div className="space-y-3">
                    {fertResult.split_application_schedule?.map((step, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5">
                        <span className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> {step.stage}
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-slate-700 text-[11px]">
                          <div>Urea: <strong>{step.urea}</strong></div>
                          <div>DAP: <strong>{step.dap}</strong></div>
                          <div>Potash: <strong>{step.mop}</strong></div>
                        </div>
                        <p className="text-[11px] text-slate-500 italic">Instruction: {step.instruction}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: GOVERNMENT SCHEMES & ELIGIBILITY */}
      {activeTab === 'schemes' && (
        <div className="space-y-6">
          {/* Instant Eligibility Checker Widget */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-5 rounded-2xl border border-emerald-200 shadow-xs space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-700" />
                <h3 className="font-extrabold text-emerald-950 text-sm">Instant Government Scheme Eligibility Checker</h3>
              </div>
              <button
                onClick={handleCheckEligibility}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded-lg text-xs"
              >
                Check My Eligibility
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Land Holding (Acres):</label>
                <input
                  type="number" step="0.5" value={eligLand}
                  onChange={e => setEligLand(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Primary Crop Cultivated:</label>
                <input
                  type="text" value={eligCrop}
                  onChange={e => setEligCrop(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold text-slate-800"
                />
              </div>

              <div className="flex items-end">
                <span className="text-xs text-slate-500">
                  Instant analysis for PM-KISAN, PMFBY, KCC, and PMKSY Micro-Irrigation.
                </span>
              </div>
            </div>

            {eligibilityData && (
              <div className="pt-3 border-t border-emerald-200 space-y-2">
                <span className="font-bold text-emerald-900 block">
                  🎉 You are eligible for {eligibilityData.eligible_schemes_count} Government Agricultural Schemes:
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {eligibilityData.eligible_schemes?.map((s, idx) => (
                    <div key={idx} className="p-3 bg-white rounded-xl border border-emerald-100 shadow-2xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{s.name}</span>
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">Eligible</span>
                      </div>
                      <p className="text-[11px] text-emerald-700 font-semibold">{s.benefit}</p>
                      <p className="text-[10px] text-slate-500">Action: {s.action}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Searchable Schemes Directory */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-bold text-slate-900 text-sm">Central & State Government Schemes Directory ({schemes.length})</h3>
              <input
                type="text"
                placeholder="Search schemes (PM-KISAN, Insurance, Drip, Loans)..."
                value={schemeSearch}
                onChange={e => setSchemeSearch(e.target.value)}
                className="p-2 bg-white border border-slate-200 rounded-xl text-xs w-64 focus:outline-none focus:border-emerald-500 font-medium"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {schemes
                .filter(s => !schemeSearch || s.name.toLowerCase().includes(schemeSearch.toLowerCase()) || s.category.toLowerCase().includes(schemeSearch.toLowerCase()))
                .map((s, idx) => (
                  <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2.5 py-0.5 rounded">
                        {s.code}
                      </span>
                      <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2.5 py-0.5 rounded">
                        {s.category}
                      </span>
                    </div>

                    <h4 className="font-bold text-base text-slate-900">{s.name}</h4>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      <strong>Benefits:</strong> {s.benefits}
                    </p>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400">Helpline: {s.helpline}</span>
                      <a
                        href={s.portal_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-700 hover:underline font-bold flex items-center gap-1 text-xs"
                      >
                        Official Portal <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
