'use client';
import type { Message } from '@/types';

interface ChatBubbleProps {
  message: Message;
  personaName?: string;
}

export function ChatBubble({ message, personaName }: ChatBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-brand/20 border border-brand/30 flex items-center justify-center text-xs font-bold text-brand mr-2 mt-1 shrink-0">
          AI
        </div>
      )}
      <div
        className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? 'bg-brand text-white rounded-br-sm'
            : 'bg-white/8 text-white/90 border border-white/10 rounded-bl-sm'
        }`}
      >
        {!isUser && personaName && (
          <p className="text-xs font-semibold text-brand/80 mb-1">{personaName}</p>
        )}
        {message.content}
      </div>
    </div>
  );
}

export function StreamingBubble({ content, personaName }: { content: string; personaName?: string }) {
  return (
    <div className="flex justify-start mb-3">
      <div className="w-8 h-8 rounded-full bg-brand/20 border border-brand/30 flex items-center justify-center text-xs font-bold text-brand mr-2 mt-1 shrink-0">
        AI
      </div>
      <div className="max-w-[75%] px-4 py-3 rounded-2xl rounded-bl-sm text-sm leading-relaxed bg-white/8 text-white/90 border border-white/10">
        {personaName && <p className="text-xs font-semibold text-brand/80 mb-1">{personaName}</p>}
        {content}
        <span className="inline-block w-0.5 h-4 bg-brand ml-0.5 animate-pulse" />
      </div>
    </div>
  );
}
