'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { usePitchStore } from '@/store/pitch';
import { useAuthStore } from '@/store/auth';
import { ChatBubble, StreamingBubble } from '@/components/ChatBubble';
import { Button } from '@/components/ui/Button';
import type { Outcome } from '@/types';

export default function ChatPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const {
    selectedProduct, selectedDifficulty, selectedPersona,
    transcript, isStreaming, streamingContent, turnCount,
    addMessage, setStreaming, appendStreamChunk, commitStreamedMessage,
    setOutcome, setFetchingFeedback, setFeedback, setSaveResult,
    outcome,
  } = usePitchStore();

  const [input, setInput] = useState('');
  const [ended, setEnded] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Redirect if no pitch is set up
  useEffect(() => {
    if (!selectedProduct || !selectedDifficulty || !selectedPersona) {
      router.replace('/pitch/setup');
    }
  }, []);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, streamingContent]);

  // Auto-focus input
  useEffect(() => {
    if (!isStreaming && !ended) inputRef.current?.focus();
  }, [isStreaming, ended]);

  // Opening message from buyer on mount
  useEffect(() => {
    if (!selectedProduct || !selectedDifficulty || !selectedPersona) return;
    if (transcript.length > 0) return;
    sendToAI([]);
  }, [selectedPersona]);

  async function sendToAI(currentTranscript: typeof transcript) {
    if (!selectedProduct || !selectedDifficulty || !selectedPersona) return;
    setStreaming(true);

    const res = await fetch('/api/pitch/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transcript: currentTranscript,
        product: selectedProduct,
        difficulty: selectedDifficulty,
        buyerPersona: selectedPersona,
      }),
    });

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const text = decoder.decode(value);
      for (const line of text.split('\n')) {
        if (!line.startsWith('data: ')) continue;
        try {
          const data = JSON.parse(line.slice(6));
          if (data.chunk) appendStreamChunk(data.chunk);
          if (data.done || data.error) {
            commitStreamedMessage();
          }
        } catch {}
      }
    }
  }

  async function handleSend() {
    if (!input.trim() || isStreaming || ended) return;
    const userMsg = { role: 'user' as const, content: input.trim() };
    addMessage(userMsg);
    setInput('');

    const nextTranscript = [...transcript, userMsg];
    await sendToAI(nextTranscript);
  }

  async function handleEnd(result: Outcome) {
    setEnded(true);
    setOutcome(result);
    setFetchingFeedback(true);

    const res = await fetch('/api/pitch/end', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transcript,
        product: selectedProduct,
        difficulty: selectedDifficulty,
        outcome: result,
      }),
    });
    const { feedback } = await res.json();
    setFeedback(feedback);
    setFetchingFeedback(false);

    if (user) {
      const saveRes = await fetch('/api/pitch/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          product: selectedProduct,
          difficulty: selectedDifficulty,
          buyerPersona: selectedPersona,
          transcript,
          outcome: result,
          feedback,
        }),
      });
      const saveResult = await saveRes.json();
      setSaveResult(saveResult);
    }

    router.push('/pitch/feedback');
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  if (!selectedProduct || !selectedPersona) return null;

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-brand/20 border border-brand/30 flex items-center justify-center text-sm font-bold text-brand">
            {selectedPersona.avatar}
          </div>
          <div>
            <p className="text-sm font-semibold text-white">{selectedPersona.name}</p>
            <p className="text-xs text-white/40">{selectedPersona.title} · {selectedPersona.company}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-white/30">{turnCount} turns</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold uppercase ${
            selectedDifficulty === 'easy' ? 'bg-green-400/10 text-green-400' :
            selectedDifficulty === 'medium' ? 'bg-yellow-400/10 text-yellow-400' :
            'bg-red-400/10 text-red-400'
          }`}>{selectedDifficulty}</span>
        </div>
      </div>

      {/* Product chip */}
      <div className="mb-4 shrink-0">
        <span className="text-xs px-3 py-1 bg-white/5 border border-white/10 rounded-full text-white/50">
          Pitching: <span className="text-white/80 font-medium">{selectedProduct.name}</span>
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto pb-4">
        {transcript.map((msg, i) => (
          <ChatBubble key={i} message={msg} personaName={msg.role === 'buyer' ? selectedPersona.name : undefined} />
        ))}
        {isStreaming && (
          <StreamingBubble content={streamingContent} personaName={selectedPersona.name} />
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      {!ended && (
        <div className="shrink-0 border-t border-white/8 pt-4 space-y-3">
          <div className="flex gap-2 items-end">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isStreaming}
              placeholder="Your pitch…"
              rows={2}
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/30 resize-none disabled:opacity-40 transition-all"
            />
            <Button onClick={handleSend} disabled={!input.trim() || isStreaming} className="h-[56px] px-5">
              Send
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleEnd('win')}
              disabled={isStreaming || transcript.length < 3}
              className="flex-1"
            >
              ✅ I closed it
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => handleEnd('loss')}
              disabled={isStreaming}
              className="flex-1"
            >
              ❌ They said no
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleEnd('forfeit')}
              disabled={isStreaming}
            >
              Exit
            </Button>
          </div>
        </div>
      )}

      {ended && (
        <div className="shrink-0 border-t border-white/8 pt-4 text-center">
          <p className="text-white/50 text-sm animate-pulse">Generating your feedback report…</p>
        </div>
      )}
    </div>
  );
}
