import * as React from 'react';
import { useState, useRef, useEffect, useCallback } from 'react';
import { Paperclip, Send, Plus, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOpenClaw, ConnStatus, ChatMessage } from '@/hooks/use-openclaw';
import type { Strings, AgentId } from '@/data/bdh';
import { AGENTS } from '@/data/bdh';
import { AgentInfoPanel } from '@/components/AgentInfoPanel';

interface Session { id: string; label: string; messages: ChatMessage[] }

function statusColor(s: ConnStatus) {
  if (s === 'connected') return 'bg-emerald-400';
  if (s === 'connecting') return 'bg-amber-400 animate-pulse';
  if (s === 'error') return 'bg-red-400';
  return 'bg-zinc-500';
}

function statusLabel(s: ConnStatus, t: Strings) {
  if (s === 'connected') return t.connected;
  if (s === 'connecting') return t.connecting;
  return t.disconnected;
}

function AgentAvatar({ color, name }: { color?: string; name?: string }) {
  return (
    <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white text-[11px] font-bold"
      style={{ backgroundColor: color ?? '#534AB7' }}>
      {(name ?? 'A')[0]}
    </div>
  );
}

function UserBubble({ msg }: { msg: ChatMessage }) {
  return (
    <div className="flex justify-end gap-2 mb-4">
      <div className="max-w-[72%]">
        {msg.attachments && msg.attachments.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-1 justify-end">
            {msg.attachments.map((f) => (
              <span key={f} className="text-[11px] bg-[#185FA5]/20 text-[#185FA5] rounded px-2 py-0.5 font-mono">{f}</span>
            ))}
          </div>
        )}
        <div className="bg-[#185FA5] text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm leading-relaxed shadow-sm">
          {msg.content}
        </div>
        <div className="text-[10px] text-[#6B7A99] mt-1 text-right">
          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
}

function AgentCard({ msg }: { msg: ChatMessage }) {
  const agent = AGENTS.find((a) => a.name === msg.agentName);
  const color = msg.agentColor ?? agent?.color ?? '#534AB7';
  return (
    <div className="flex gap-3 mb-4">
      <AgentAvatar color={color} name={msg.agentName} />
      <div className="max-w-[72%]">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[11px] font-bold" style={{ color }}>{msg.agentName ?? 'Agent'}</span>
          <span className="text-[10px] text-[#6B7A99]">
            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-[#1E293B] leading-relaxed shadow-sm">
          {msg.content}
          {msg.streaming && <span className="inline-block ml-1 animate-pulse text-[#534AB7]">●</span>}
        </div>
      </div>
    </div>
  );
}

function TypingIndicator({ color }: { color: string }) {
  return (
    <div className="flex gap-3 mb-4">
      <AgentAvatar color={color} name="?" />
      <div className="bg-white border border-[#E2E8F0] rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
        <div className="flex gap-1 items-center h-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#94A3B8] animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

interface CommandPanelProps {
  t: Strings;
  subdomain: string;
  token: string;
}

export function CommandPanel({ t, subdomain, token }: CommandPanelProps) {
  const [sessions, setSessions] = useState<Session[]>([{ id: '1', label: 'Session 1', messages: [] }]);
  const [activeSession, setActiveSession] = useState('1');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [agentInfoOpen, setAgentInfoOpen] = useState(true);
  const [selectedAgentId, setSelectedAgentId] = useState<AgentId | null>('build');
  const [input, setInput] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const { status, messages, sendMessage, clearMessages } = useOpenClaw({
    subdomain, token, enabled: !!subdomain && !!token,
  });

  // Sync messages into active session
  useEffect(() => {
    setSessions((prev) => prev.map((s) => s.id === activeSession ? { ...s, messages } : s));
  }, [messages, activeSession]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const currentMessages = sessions.find((s) => s.id === activeSession)?.messages ?? [];
  const isStreaming = currentMessages.some((m) => m.streaming);
  const lastAgentColor = [...currentMessages].reverse().find((m) => m.role === 'agent')?.agentColor ?? '#534AB7';

  const handleSend = () => {
    const text = input.trim();
    if (!text && files.length === 0) return;
    sendMessage(text, files);
    setInput('');
    setFiles([]);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const newSession = () => {
    const id = Date.now().toString();
    const label = `Session ${sessions.length + 1}`;
    setSessions((prev) => [...prev, { id, label, messages: [] }]);
    setActiveSession(id);
    clearMessages();
  };

  return (
    <div className="flex h-full" style={{ background: '#F8FAFC' }}>
      {/* Session sidebar */}
      <div className={cn('flex-shrink-0 border-r border-[#E2E8F0] flex flex-col bg-white transition-all duration-200',
        sidebarOpen ? 'w-48' : 'w-0 overflow-hidden')}>
        <div className="flex items-center justify-between px-3 py-3 border-b border-[#E2E8F0]">
          <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wide">{t.sessions}</span>
        </div>
        <button onClick={newSession}
          className="mx-3 mt-2 mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#534AB7] hover:bg-[#534AB7]/10 rounded-lg px-2 py-1.5 transition-colors">
          <Plus size={12} />{t.newSession}
        </button>
        <div className="flex-1 overflow-y-auto px-2 py-1 space-y-0.5">
          {sessions.map((s) => (
            <button key={s.id} onClick={() => setActiveSession(s.id)}
              className={cn('w-full text-left text-[12px] px-2.5 py-2 rounded-lg transition-colors',
                s.id === activeSession
                  ? 'bg-[#534AB7]/10 text-[#534AB7] font-semibold'
                  : 'text-[#475569] hover:bg-[#F1F5F9]')}>
              {s.label}
              <div className="text-[10px] text-[#94A3B8] mt-0.5">{s.messages.length} msgs</div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="flex-shrink-0 flex items-center gap-3 px-4 py-3 border-b border-[#E2E8F0] bg-white">
          <button onClick={() => setSidebarOpen((v) => !v)}
            className="p-1 rounded hover:bg-[#F1F5F9] text-[#94A3B8] hover:text-[#475569] transition-colors">
            {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
          <div className={cn('w-2.5 h-2.5 rounded-full flex-shrink-0', statusColor(status))} />
          <span className="text-[12px] font-medium text-[#475569]">{statusLabel(status, t)}</span>
          <div className="flex-1" />
          <div className="flex gap-1.5">
            {AGENTS.map((a) => (
              <div key={a.id} title={a.name}
                className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold"
                style={{ backgroundColor: a.color }}>
                {a.name[0]}
              </div>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {currentMessages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
              <div className="grid grid-cols-5 gap-2">
                {AGENTS.map((a) => (
                  <div key={a.id} className="flex flex-col items-center gap-1">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: a.color }}>{a.name[0]}</div>
                    <span className="text-[10px] font-bold" style={{ color: a.color }}>{a.name}</span>
                    <span className="text-[9px] text-[#94A3B8] leading-tight text-center">{a.role}</span>
                  </div>
                ))}
              </div>
              <p className="text-[13px] text-[#94A3B8] mt-2">{t.typeMessage}</p>
            </div>
          )}
          {currentMessages.map((msg) =>
            msg.role === 'user'
              ? <UserBubble key={msg.id} msg={msg} />
              : <AgentCard key={msg.id} msg={msg} />
          )}
          {isStreaming && <TypingIndicator color={lastAgentColor} />}
          <div ref={bottomRef} />
        </div>

        {/* File preview strip */}
        {files.length > 0 && (
          <div className="px-4 py-2 flex gap-2 flex-wrap border-t border-[#E2E8F0] bg-white">
            {files.map((f, i) => (
              <div key={i} className="flex items-center gap-1.5 bg-[#F1F5F9] rounded-lg px-2 py-1">
                <span className="text-[11px] text-[#475569] font-mono">{f.name}</span>
                <button onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
                  className="text-[#94A3B8] hover:text-red-400 transition-colors text-[10px]">✕</button>
              </div>
            ))}
          </div>
        )}

        {/* Input bar */}
        <div className="flex-shrink-0 border-t border-[#E2E8F0] bg-white px-4 py-3">
          <div className="flex items-end gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl px-3 py-2">
            <button onClick={() => fileRef.current?.click()}
              title={t.attach}
              className="flex-shrink-0 p-1 rounded-lg text-[#94A3B8] hover:text-[#534AB7] hover:bg-[#534AB7]/10 transition-colors">
              <Paperclip size={16} />
            </button>
            <input ref={fileRef} type="file" multiple className="hidden"
              onChange={(e) => setFiles((prev) => [...prev, ...Array.from(e.target.files ?? [])])} />
            <textarea ref={textRef} value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey} placeholder={t.typeMessage} rows={1}
              className="flex-1 bg-transparent resize-none text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none leading-relaxed max-h-32 overflow-y-auto" />
            <button onClick={handleSend} disabled={!input.trim() && files.length === 0}
              className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors disabled:opacity-30 text-white"
              style={{ backgroundColor: '#185FA5' }}>
              <Send size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
