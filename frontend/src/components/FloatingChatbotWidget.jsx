import React, { useState, useRef, useEffect } from 'react';
import { sendChatMessage } from '../api';
import { Bot, X, Send, Volume2, VolumeX, Maximize2, ShieldCheck, RefreshCw } from 'lucide-react';

export default function FloatingChatbotWidget({ onOpenFullChat }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'assistant',
      content: 'Namaste! I am Kisan Sahayak AI. How can I help you today? Ask me about crop choices, pest control, fertilizer dosages, or government schemes like PM-KISAN & PMFBY.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, loading]);

  const handleSend = async (textToSend) => {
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
          content: 'I had trouble connecting. For immediate assistance, call the Kisan Call Center toll-free at 1800-180-1551.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = (text) => {
    if (!('speechSynthesis' in window)) return;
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

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white p-3.5 rounded-full shadow-2xl hover:shadow-emerald-500/30 transition-all transform hover:scale-105"
          title="Open Kisan Sahayak AI Chatbot"
        >
          <div className="relative">
            <Bot className="w-6 h-6 text-white" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 absolute -top-1 -right-1 animate-ping"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 absolute -top-1 -right-1"></span>
          </div>
          <span className="font-bold text-xs pr-1 hidden sm:inline-block">Kisan AI Sahayak</span>
        </button>
      )}

      {/* Floating Chat Modal */}
      {isOpen && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-80 sm:w-96 h-[500px] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="font-bold text-xs leading-tight flex items-center gap-1">
                  Kisan Sahayak AI <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                </h4>
                <p className="text-[10px] text-emerald-200">Govt Agriculture & ML Advisor</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {onOpenFullChat && (
                <button
                  onClick={() => { setIsOpen(false); onOpenFullChat(); }}
                  title="Open Full Screen Studio"
                  className="p-1 hover:bg-white/10 rounded-lg text-emerald-100 hover:text-white transition-colors"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/10 rounded-lg text-emerald-100 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick chips bar */}
          <div className="bg-slate-50 border-b border-slate-100 p-2 flex gap-1.5 overflow-x-auto text-[10px] no-scrollbar">
            <button
              onClick={() => handleSend('How to apply for PM-KISAN subsidy?')}
              className="px-2 py-1 bg-white border border-slate-200 hover:border-emerald-300 rounded-md font-semibold text-slate-700 shrink-0"
            >
              🏛️ PM-KISAN
            </button>
            <button
              onClick={() => handleSend('Recommend best crop for N=90 P=45 K=40')}
              className="px-2 py-1 bg-white border border-slate-200 hover:border-emerald-300 rounded-md font-semibold text-slate-700 shrink-0"
            >
              🌾 Crop ML
            </button>
            <button
              onClick={() => handleSend('How to get 55% Drip irrigation subsidy?')}
              className="px-2 py-1 bg-white border border-slate-200 hover:border-emerald-300 rounded-md font-semibold text-slate-700 shrink-0"
            >
              💧 Drip Subsidy
            </button>
            <button
              onClick={() => handleSend('What should I do for yellow leaves on Wheat?')}
              className="px-2 py-1 bg-white border border-slate-200 hover:border-emerald-300 rounded-md font-semibold text-slate-700 shrink-0"
            >
              🐛 Plant Doctor
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-3 overflow-y-auto space-y-3 bg-slate-50/50 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex items-start gap-2 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'assistant' && (
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div className={`p-2.5 rounded-xl max-w-[85%] text-[11px] leading-relaxed shadow-2xs ${
                  m.sender === 'user'
                    ? 'bg-emerald-600 text-white rounded-tr-none'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                }`}>
                  <div className="whitespace-pre-line">{m.content}</div>

                  {m.sender === 'assistant' && (
                    <div className="mt-1 pt-1 border-t border-slate-100 flex items-center justify-between text-[9px] text-slate-400">
                      <span>{m.timestamp}</span>
                      <button
                        onClick={() => handleSpeak(m.content)}
                        className="hover:text-emerald-700 flex items-center gap-0.5"
                      >
                        {speaking ? <VolumeX className="w-3 h-3 text-red-500" /> : <Volume2 className="w-3 h-3" />}
                        {speaking ? 'Stop' : 'Listen'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-white p-2.5 rounded-xl border border-slate-200">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                Thinking & consulting agricultural guidelines...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <div className="p-2.5 bg-white border-t border-slate-200">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask what to do or how to do..."
                className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || loading}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white p-2 rounded-xl shrink-0 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
