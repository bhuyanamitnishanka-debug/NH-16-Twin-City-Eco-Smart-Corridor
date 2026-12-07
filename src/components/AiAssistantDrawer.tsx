import { useState, useEffect, useRef } from 'react';
import { X, Send, Sparkles, AlertCircle } from 'lucide-react';
import type { CorridorZone } from '../data/corridorData.ts';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface AiAssistantDrawerProps {
  open: boolean;
  activeZone: CorridorZone | null;
  pendingPrompt: string | null;
  onClearPendingPrompt: () => void;
  onClose: () => void;
}

const SUGGESTED_PROMPTS = [
  'Summarize the 10-year BOT/PPP payback and 12% NHAI revenue share.',
  'How does Wind Zone V (200 km/h) engineering protect the solar spine?',
  'Which corridor zones generate the highest annual EBITDA contribution?',
  'What are the Phase-1 regulatory clearances required before construction?',
];

export function AiAssistantDrawer({
  open,
  activeZone,
  pendingPrompt,
  onClearPendingPrompt,
  onClose,
}: AiAssistantDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Welcome to the Vasuki-Indicus-AI Corridor Briefing Console. Ask any question regarding the 11 NH-16 zones, Wind Zone V (200 km/h) structural specs, or the ₹118.45 Cr BOT/PPP financial model.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/corridor-qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          activeZoneId: activeZone?.id ?? null,
          history: nextMessages.slice(-6),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response from Vasuki-Indicus-AI.');
      }

      setMessages((prev) => [...prev, { role: 'assistant', text: data.answer }]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Vasuki-Indicus-AI.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && pendingPrompt) {
      sendQuestion(pendingPrompt);
      onClearPendingPrompt();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pendingPrompt]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="Vasuki-Indicus-AI Corridor Briefing"
      className="fixed inset-y-0 right-0 z-40 flex w-[min(460px,100vw)] flex-col border-l border-white/15 bg-[#0c121e]/96 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-bold text-slate-50">
            Vasuki-Indicus-AI Briefing
          </h2>
          <p className="text-xs text-slate-400">
            {activeZone
              ? `Context: Zone ${activeZone.index} · ${activeZone.shortName}`
              : 'Context: Full 35 km NH-16 Corridor Pack'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close AI briefing drawer"
          className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 transition-colors hover:bg-white/15 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="corridor-scroll flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`rounded-xl px-4 py-3 text-[13px] leading-relaxed ${
              msg.role === 'user'
                ? 'ml-8 border border-amber-400/25 bg-amber-500/15 text-slate-50'
                : 'mr-4 border border-white/10 bg-white/[0.04] text-slate-200'
            }`}
          >
            <div className="mb-1 text-[11px] font-semibold text-slate-400">
              {msg.role === 'user' ? 'Stakeholder Query' : 'Vasuki-Indicus-AI'}
            </div>
            <div className="whitespace-pre-wrap">{msg.text}</div>
          </div>
        ))}

        {loading && (
          <div className="mr-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs text-slate-300">
            Analyzing corridor engineering & financial model...
          </div>
        )}

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Quick Prompts */}
      <div className="border-t border-white/10 px-5 py-2.5">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
          <Sparkles className="h-3 w-3 text-amber-400" />
          <span>Suggested Executive Briefings</span>
        </div>
        <div className="corridor-scroll flex gap-1.5 overflow-x-auto pb-1">
          {SUGGESTED_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendQuestion(q)}
              disabled={loading}
              className="shrink-0 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] text-slate-300 transition-colors hover:bg-white/15 hover:text-white disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="flex items-center gap-2 border-t border-white/10 px-5 py-3.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about CAPEX, Wind Zone V, or any zone..."
          className="flex-1 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send question"
          className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40"
        >
          <Send className="h-3.5 w-3.5" />
          <span>Ask</span>
        </button>
      </form>
    </div>
  );
}
