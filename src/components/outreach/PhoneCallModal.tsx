import React, { useState, useEffect } from 'react';
import {
  Phone,
  PhoneCall,
  PhoneOff,
  Mic,
  MicOff,
  X,
  Clock,
  Sparkles,
  CheckCircle2,
  Building,
  FileText,
  MessageSquare,
  Volume2,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { formatCurrency } from '../../utils/formatters';

export const PhoneCallModal: React.FC = () => {
  const { phoneCallTarget, closePhoneCall, logLeadActivity, currentTenant } = useCRM();

  const [callState, setCallState] = useState<'ringing' | 'connected' | 'ended'>('connected');
  const [callSeconds, setCallSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [callOutcome, setCallOutcome] = useState('Call completed — reviewed quotation deliverables and answered questions.');
  const [callStatusPreset, setCallStatusPreset] = useState<'interested' | 'revision' | 'voicemail' | 'closed'>('interested');
  const [logged, setLogged] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (phoneCallTarget && callState === 'connected') {
      interval = setInterval(() => {
        setCallSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [phoneCallTarget, callState]);

  if (!phoneCallTarget) return null;

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    setCallState('ended');
  };

  const handleSaveActivity = () => {
    if (phoneCallTarget.leadId) {
      logLeadActivity(phoneCallTarget.leadId, {
        type: 'call',
        title: `Outreach Phone Call (${callStatusPreset.toUpperCase()})`,
        note: `Duration: ${formatTimer(callSeconds)} | Summary: ${callOutcome} (Ref: ${phoneCallTarget.quotationNumber || 'General'})`,
      });
    }
    setLogged(true);
    setTimeout(() => {
      closePhoneCall();
      setLogged(false);
      setCallSeconds(0);
      setCallState('connected');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col">
        {/* Header with Call Status */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              callState === 'connected' ? 'bg-emerald-500/20 text-emerald-400 animate-pulse' : 'bg-slate-800 text-slate-400'
            }`}>
              <PhoneCall className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <span>Direct Voice Outreach</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                  callState === 'connected' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-300'
                }`}>
                  {callState === 'connected' ? `Live • ${formatTimer(callSeconds)}` : 'Call Ended'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {phoneCallTarget.company} • {phoneCallTarget.phone}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closePhoneCall}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Prospect & Quotation Context Bar */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-white rounded-xl border border-slate-200">
            <div className="text-[10px] font-bold text-slate-400 uppercase">Prospect</div>
            <div className="font-bold text-slate-900 mt-0.5">{phoneCallTarget.name}</div>
            <div className="text-[11px] text-slate-500">{phoneCallTarget.company}</div>
          </div>

          <div className="p-3 bg-white rounded-xl border border-slate-200">
            <div className="text-[10px] font-bold text-slate-400 uppercase">Proposal Value</div>
            <div className="font-bold text-blue-600 mt-0.5">
              {phoneCallTarget.currencySymbol || currentTenant.currencySymbol}
              {phoneCallTarget.dealValue?.toLocaleString() || 'Quote Active'}
            </div>
            <div className="text-[11px] text-slate-500">{phoneCallTarget.quotationNumber || 'Lead in Pipeline'}</div>
          </div>
        </div>

        {/* Talk Track & Objection Handling Tips */}
        <div className="p-5 space-y-4">
          <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-blue-900 font-bold text-[11px]">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Real-Time Sales Talk Track & Tips:
            </div>
            <ul className="text-[11px] text-blue-800 space-y-1 list-disc pl-4 leading-relaxed">
              <li>
                <strong>Warm Opener:</strong> <em>"Hi {phoneCallTarget.name}, this is {currentTenant.name} sales team. I saw you had a chance to review our commercial quotation..."</em>
              </li>
              <li>
                <strong>Clarify Scope:</strong> Confirm if the listed line items and timelines match their expectations.
              </li>
              <li>
                <strong>Closing Question:</strong> <em>"Would you like us to proceed with signing and onboard your team this week?"</em>
              </li>
            </ul>
          </div>

          {/* Call Controls */}
          {callState === 'connected' ? (
            <div className="flex items-center justify-center gap-4 py-2">
              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                className={`p-3 rounded-full border transition-colors ${
                  isMuted ? 'bg-amber-100 border-amber-300 text-amber-700' : 'bg-slate-100 border-slate-200 text-slate-700'
                }`}
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              <button
                type="button"
                onClick={handleEndCall}
                className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-full shadow-lg transition-colors"
              >
                <PhoneOff className="w-5 h-5" />
                End Call
              </button>
            </div>
          ) : (
            <div className="p-3 bg-slate-100 rounded-xl text-center text-xs font-semibold text-slate-700">
              Call Finished (Duration: {formatTimer(callSeconds)})
            </div>
          )}

          {/* Outcome Logger */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700">
              Log Call Result to Lead History
            </label>

            {/* Quick preset chips */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'interested', label: '🔥 Highly Interested / Ready' },
                { id: 'revision', label: '📝 Requested Revisions' },
                { id: 'voicemail', label: '📞 Left Voicemail' },
                { id: 'closed', label: '🎉 Agreed & Closing Deal' },
              ].map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setCallStatusPreset(preset.id as any);
                    setCallOutcome(`Outcome: ${preset.label}. Discussed proposal deliverables and pricing.`);
                  }}
                  className={`text-[10px] px-2.5 py-1 rounded-lg border font-semibold transition-colors ${
                    callStatusPreset === preset.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              value={callOutcome}
              onChange={(e) => setCallOutcome(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-blue-500 resize-none"
              placeholder="Call notes & next steps..."
            />

            <button
              type="button"
              disabled={logged}
              onClick={handleSaveActivity}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
            >
              {logged ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Logged in Lead Activity!
                </>
              ) : (
                'Save Call Notes & Close'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
