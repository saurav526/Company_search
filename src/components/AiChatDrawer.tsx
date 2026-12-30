// Slide-over AI chat drawer that sends questions to Gemini 2.5 Flash or runs the built-in local analytics assistant.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Check,
  Filter,
  KeyRound,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import {
  buildGeminiContextString,
  retrieveGroundedContext,
  runDynamicLocalCopilot,
  type SuggestedFilterAction,
} from '../lib/ai/registryAssistant';
import { formatInrCompact } from '../lib/formatters';
import type { CompanyRecord, SearchFilters } from '../lib/search/types';
import { getStatusTheme } from '../lib/statusTheme';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  engineLabel?: string;
  companies?: CompanyRecord[];
  suggestedAction?: SuggestedFilterAction;
}

interface AiChatDrawerProps {
  open: boolean;
  initialPrompt?: string | null;
  allCompanies: CompanyRecord[];
  allStates: string[];
  activeQuery: string;
  activeFilters: SearchFilters;
  onClose: () => void;
  onClearInitialPrompt: () => void;
  onInspectCompany: (company: CompanyRecord) => void;
  onApplyAction: (action: SuggestedFilterAction) => void;
}

const STARTER_PROMPTS = [
  'Which state has the most Strike Off companies?',
  'Which company used to be Everline Foods?',
  'Top 3 companies by paid-up capital in Gujarat',
  'Compare Manthan Logistics entities in Telangana',
];

const SESSION_KEY_STORAGE = 'filesure_gemini_api_key';

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-xs leading-relaxed sm:text-[13px]">
      {lines.map((line, idx) => {
        if (!line.trim()) return <div key={idx} className="h-1" />;
        const segments = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
        return (
          <p key={idx} className="break-words">
            {segments.map((seg, sIdx) => {
              if (seg.startsWith('**') && seg.endsWith('**')) {
                return (
                  <strong key={sIdx} className="font-semibold text-slate-950">
                    {seg.slice(2, -2)}
                  </strong>
                );
              }
              if (seg.startsWith('`') && seg.endsWith('`')) {
                return (
                  <code
                    key={sIdx}
                    className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] font-semibold text-blue-900"
                  >
                    {seg.slice(1, -1)}
                  </code>
                );
              }
              if (seg.startsWith('*') && seg.endsWith('*') && seg.length > 2) {
                return (
                  <em key={sIdx} className="italic text-slate-700">
                    {seg.slice(1, -1)}
                  </em>
                );
              }
              return <span key={sIdx}>{seg}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
}

export function AiChatDrawer({
  open,
  initialPrompt,
  allCompanies,
  allStates,
  activeQuery,
  activeFilters,
  onClose,
  onClearInitialPrompt,
  onInspectCompany,
  onApplyAction,
}: AiChatDrawerProps) {
  const prefersReduced = useReducedMotion();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      engineLabel: 'FileSure AI · Gemini 2.5 Flash',
      content:
        'Ask any question about the 600 companies — find entities despite typos, trace former names (`old_name`), compare duplicate entities, decode CINs, or run state, status, and capital analytics.',
    },
  ]);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [serverGeminiReady, setServerGeminiReady] = useState<boolean | null>(null);
  const [userApiKey, setUserApiKey] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return window.sessionStorage.getItem(SESSION_KEY_STORAGE) ?? '';
  });
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [keyInput, setKeyInput] = useState('');
  const [keyError, setKeyError] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    fetch('/api/ai-chat')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (!cancelled && data && typeof data.configured === 'boolean') {
          setServerGeminiReady(data.configured);
        } else if (!cancelled) {
          setServerGeminiReady(false);
        }
      })
      .catch(() => {
        if (!cancelled) setServerGeminiReady(false);
      });

    window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  }, [messages, isSending, prefersReduced]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    setKeyError(null);

    const lastCompanies =
      [...messages].reverse().find((m) => m.role === 'assistant' && m.companies?.length)
        ?.companies ?? [];

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setDraft('');
    setIsSending(true);

    const retrieval = retrieveGroundedContext(
      trimmed,
      allCompanies,
      allStates,
      lastCompanies
    );
    const registryContext = buildGeminiContextString(
      retrieval,
      allCompanies,
      activeQuery,
      activeFilters
    );

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (userApiKey.trim()) {
        headers['x-gemini-api-key'] = userApiKey.trim();
      }

      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => m.id !== 'welcome')
            .map((m) => ({ role: m.role, content: m.content })),
          registryContext,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        mode?: string;
        model?: string;
        reply?: string;
        error?: string;
      } | null;

      if (res.ok && data && data.mode === 'gemini' && data.reply) {
        const matched = retrieval.matchedCompanies.slice(0, 5);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            engineLabel: `Gemini (${data.model ?? 'gemini-2.5-flash'})`,
            content: data.reply!,
            companies: matched,
            suggestedAction: retrieval.suggestedAction,
          },
        ]);
        setIsSending(false);
        return;
      }

      if (!res.ok && data?.error) {
        setKeyError(data.error);
      }
    } catch {
      // Fall back smoothly to dynamic local grounded engine when offline
    }

    const local = runDynamicLocalCopilot(trimmed, allCompanies, allStates, lastCompanies);
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        engineLabel: 'Registry Analytics Engine',
        content: local.reply,
        companies: local.companies,
        suggestedAction: local.suggestedAction,
      },
    ]);
    setIsSending(false);
  };

  useEffect(() => {
    if (open && initialPrompt && initialPrompt.trim()) {
      const prompt = initialPrompt;
      onClearInitialPrompt();
      void sendMessage(prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialPrompt]);

  const geminiLive = Boolean(serverGeminiReady || userApiKey.trim());

  const saveSessionKey = () => {
    const clean = keyInput.trim();
    setUserApiKey(clean);
    if (typeof window !== 'undefined') {
      if (clean) window.sessionStorage.setItem(SESSION_KEY_STORAGE, clean);
      else window.sessionStorage.removeItem(SESSION_KEY_STORAGE);
    }
    setKeyInput('');
    setKeyError(null);
    setShowKeyBox(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="FileSure Gemini AI Registry Chat"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={prefersReduced ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="border-b border-slate-200 bg-[#0e1b33] px-4 py-3.5 text-white sm:px-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/20 text-sky-300 ring-1 ring-white/15">
                    <Bot className="h-5 w-5" />
                  </span>
                  <h2 className="truncate font-display text-base font-bold leading-tight text-white">
                    FileSure AI
                  </h2>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowKeyBox((v) => !v)}
                    title="Connect Gemini API key"
                    aria-label="Connect Gemini API key"
                    className={`inline-flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition-colors ${
                      showKeyBox
                        ? 'border-sky-400 bg-sky-500/20 text-white'
                        : 'border-white/15 bg-white/10 text-slate-200 hover:bg-white/15'
                    }`}
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>{geminiLive ? 'Key' : 'Add Key'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMessages((prev) => [prev[0]])}
                    title="Reset conversation"
                    aria-label="Reset conversation"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-slate-200 hover:bg-white/15"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close AI chat"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-slate-200 hover:bg-white/15"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:pl-[46px]">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-200">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      geminiLive ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                  />
                  {geminiLive ? 'Gemini 2.5 Flash Live' : 'Local Engine · Key Optional'}
                </span>
              </div>

              {/* Optional Gemini Key Bar */}
              {showKeyBox && (
                <div className="mt-3 rounded-xl border border-white/15 bg-slate-900/75 p-3 text-xs">
                  <p className="text-slate-200">
                    {serverGeminiReady
                      ? 'Server Gemini key is active. You may optionally override it for this session:'
                      : 'Paste a Google AI Studio Gemini API key (stored only in browser sessionStorage) to power open-ended reasoning with Gemini 2.5 Flash.'}
                  </p>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="password"
                      value={keyInput}
                      onChange={(e) => setKeyInput(e.target.value)}
                      placeholder={
                        userApiKey ? '•••••••• (session key set)' : 'Paste AIza... Gemini API key'
                      }
                      className="min-h-[36px] flex-1 rounded-lg border border-white/20 bg-white/10 px-2.5 text-xs text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={saveSessionKey}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-blue-600 px-3 font-semibold text-white hover:bg-blue-500"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{keyInput.trim() ? 'Save' : 'Clear'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {serverGeminiReady === false && !userApiKey && !showKeyBox && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-200/80 bg-blue-50/90 px-4 py-2 text-[11px] text-blue-950">
                <span>
                  Running prompt-adaptive local analytics. Want live{' '}
                  <strong>Gemini 2.5 Flash</strong> LLM replies?
                </span>
                <button
                  type="button"
                  onClick={() => setShowKeyBox(true)}
                  className="font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-900"
                >
                  Connect Gemini Key
                </button>
              </div>
            )}

            {keyError && (
              <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
                {keyError} Using prompt-adaptive local analytics for this reply.
              </div>
            )}

            {/* Message Feed */}
            <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/70 px-4 py-4 sm:px-5">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 shadow-sm ${
                      msg.role === 'user'
                        ? 'bg-[#0e1b33] text-white'
                        : 'border border-slate-200/90 bg-white text-slate-800'
                    }`}
                  >
                    {msg.role === 'assistant' && msg.engineLabel && (
                      <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                        <Sparkles className="h-3 w-3" />
                        <span>{msg.engineLabel}</span>
                      </div>
                    )}

                    {msg.role === 'user' ? (
                      <p className="break-words text-xs leading-relaxed sm:text-[13px]">
                        {msg.content}
                      </p>
                    ) : (
                      renderFormattedText(msg.content)
                    )}
                  </div>

                  {/* Interactive Company Dossier Chips */}
                  {msg.role === 'assistant' && msg.companies && msg.companies.length > 0 && (
                    <div className="mt-2 flex w-full max-w-[92%] flex-col gap-1.5">
                      {msg.companies.map((c) => {
                        const theme = getStatusTheme(c.status);
                        return (
                          <button
                            key={c.companyNumber}
                            type="button"
                            onClick={() => onInspectCompany(c)}
                            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/40"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-display text-xs font-bold text-slate-900">
                                {c.name}
                              </p>
                              <p className="tabular-numerals truncate font-mono text-[10px] text-slate-500">
                                {c.companyNumber} · {c.state} · {formatInrCompact(c.paidUpCapitalInr)}
                              </p>
                            </div>
                            <span
                              className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${theme.pillClasses}`}
                            >
                              {c.status}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Apply Filter / Compare Action */}
                  {msg.role === 'assistant' && msg.suggestedAction && (
                    <button
                      type="button"
                      onClick={() => {
                        onApplyAction(msg.suggestedAction!);
                        onClose();
                      }}
                      className="mt-2 inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800 hover:bg-blue-100"
                    >
                      <Filter className="h-3.5 w-3.5" />
                      <span>{msg.suggestedAction.label}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}

              {isSending && (
                <div className="flex items-start">
                  <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 shadow-sm">
                    Analyzing your prompt over 600 corporate records…
                  </div>
                </div>
              )}

              {messages.length === 1 && !isSending && (
                <div className="space-y-2 pt-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Example questions
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {STARTER_PROMPTS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => void sendMessage(p)}
                        className="flex min-h-[40px] items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/40 hover:text-slate-950"
                      >
                        <span className="min-w-0 break-words">{p}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(draft);
              }}
              className="border-t border-slate-200 bg-white p-3 sm:p-4"
            >
              <div className="flex items-center gap-2 rounded-2xl border border-slate-300 bg-slate-50/70 p-1.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/20">
                <input
                  ref={inputRef}
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={500}
                  placeholder="Ask anything about companies, stats, CINs, or filters…"
                  className="min-h-[40px] w-full min-w-0 bg-transparent px-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || isSending}
                  aria-label="Send message"
                  className="inline-flex h-10 min-w-[40px] shrink-0 items-center justify-center rounded-xl bg-[#0e1b33] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#172b4f] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
