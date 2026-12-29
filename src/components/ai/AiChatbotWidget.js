'use client';
import { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Loader2, Sparkles, Recycle } from 'lucide-react';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const QUICK_PROMPTS = [
  'Which category should old laptops & chargers go in?',
  'How are plastics and glass recycled?',
  'How does EcoSort calculate pickup fees?',
];

export function AiChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: 'Hi! I am EcoSort AI. Ask me how to sort waste, which category fits your items, how pickup pricing works, or practical recycling tips.',
    },
  ]);

  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, sending]);

  const sendMessage = async (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || sending) return;

    setInput('');
    setError('');
    const nextMessages = [...messages, { role: 'user', text: clean }];
    setMessages(nextMessages);
    setSending(true);

    try {
      const { data } = await api.post('/ai/chat', {
        message: clean,
        history: nextMessages.slice(1, -1),
      });
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: data?.reply || 'No response received.' },
      ]);
    } catch (err) {
      setError(getErrorMessage(err, 'EcoSort AI is unavailable right now.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Floating Launcher */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Recycling AI Assistant"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-white shadow-elevated transition-transform hover:scale-105"
        >
          <Bot className="h-5 w-5" />
          <span className="hidden sm:inline">EcoSort AI</span>
        </button>
      )}

      {/* Chat Drawer */}
      {open && (
        <div className="fixed bottom-5 right-5 z-50 flex h-[520px] max-h-[82vh] w-[92vw] max-w-[390px] flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-primary px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
                <Recycle className="h-4 w-4 text-emerald-200" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-none">EcoSort Recycling AI</p>
                <p className="text-[11px] text-emerald-100/80 mt-0.5 flex items-center gap-1">
                  <Sparkles className="h-3 w-3" /> Powered by Gemini
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1 hover:bg-white/15"
              aria-label="Close AI Assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-alabaster">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-primary text-white rounded-br-sm'
                      : 'bg-white border border-border text-foreground rounded-bl-sm shadow-sm'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-border bg-white px-3.5 py-2 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  Thinking...
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}

            {messages.length === 1 && !sending && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-medium text-muted-foreground">Try asking:</p>
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="block w-full rounded-xl border border-border bg-white px-3 py-2 text-left text-xs text-foreground hover:bg-forest-50 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-border bg-white p-3"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about recycling or sorting..."
              disabled={sending}
              className="h-9 text-xs sm:text-sm"
            />
            <Button type="submit" size="icon" disabled={sending || !input.trim()} className="h-9 w-9 shrink-0">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
