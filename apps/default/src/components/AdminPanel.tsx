import * as React from 'react';
import { useState, useRef, useCallback } from 'react';
import {
  ChevronDown, ChevronRight, Eye, EyeOff, CheckCircle,
  XCircle, Upload, Trash2, Download, Search, Folder, File,
  AlertCircle, Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AGENTS, CREDENTIALS, MEMORY_CATEGORIES, MemoryCategory } from '@/data/bdh';
import type { Strings } from '@/data/bdh';

type AdminTab = 'settings' | 'documents' | 'files' | 'memory' | 'credentials';

// ─── Agent Settings Tab ───────────────────────────────────────────────────────

const MAX_CHARS = 4000;

function AgentSettingsTab({ t }: { t: Strings }) {
  const [prompts, setPrompts] = useState<Record<string, string>>(
    Object.fromEntries(AGENTS.map((a) => [a.id, '']))
  );
  const [expanded, setExpanded] = useState<string | null>(null);
  const [saved, setSaved] = useState<Record<string, boolean>>({});

  const handleSave = (id: string) => {
    setSaved((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => setSaved((prev) => ({ ...prev, [id]: false })), 2000);
  };

  return (
    <div className="space-y-2">
      {AGENTS.map((agent) => {
        const isOpen = expanded === agent.id;
        const chars = prompts[agent.id].length;
        return (
          <div key={agent.id} className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white">
            <button onClick={() => setExpanded(isOpen ? null : agent.id)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#F8FAFC] transition-colors">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold"
                style={{ backgroundColor: agent.color }}>{agent.name[0]}</div>
              <span className="font-semibold text-[13px]" style={{ color: agent.color }}>{agent.name}</span>
              <span className="text-[11px] text-[#94A3B8] flex-1 text-left">{agent.role}</span>
              {isOpen ? <ChevronDown size={14} className="text-[#94A3B8]" /> : <ChevronRight size={14} className="text-[#94A3B8]" />}
            </button>
            {isOpen && (
              <div className="px-4 pb-4 border-t border-[#F1F5F9]">
                <div className="flex items-center justify-between mt-3 mb-1.5">
                  <label className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">{t.systemPrompt}</label>
                  <span className="text-[10px] text-[#94A3B8]">{chars}/{MAX_CHARS} {t.chars}</span>
                </div>
                <textarea value={prompts[agent.id]}
                  onChange={(e) => setPrompts((prev) => ({ ...prev, [agent.id]: e.target.value.slice(0, MAX_CHARS) }))}
                  rows={8} placeholder={`Enter system prompt for ${agent.name}…`}
                  className="w-full border border-[#E2E8F0] rounded-xl px-3 py-2.5 text-[13px] text-[#334155] placeholder:text-[#CBD5E1] resize-none focus:outline-none focus:ring-2 font-mono leading-relaxed"
                  style={{ '--tw-ring-color': agent.color + '40' } as React.CSSProperties} />
                <div className="flex justify-end mt-2">
                  <button onClick={() => handleSave(agent.id)}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-[12px] font-semibold text-white transition-colors"
                    style={{ backgroundColor: saved[agent.id] ? '#10b981' : agent.color }}>
                    {saved[agent.id] ? <><CheckCircle size={12} />Saved!</> : t.save}
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Documents Tab ────────────────────────────────────────────────────────────

interface DocFile { name: string; size: string; agent: string }

function DocumentsTab({ t }: { t: Strings }) {
  const [files, setFiles] = useState<DocFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [selectedAgent, setSelectedAgent] = useState(AGENTS[0].id);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    simulateUpload(dropped);
  }, [selectedAgent]);

  const simulateUpload = (newFiles: File[]) => {
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p === null) return null;
        if (p >= 100) { clearInterval(interval); setProgress(null); return null; }
        return p + 20;
      });
    }, 200);
    setTimeout(() => {
      setFiles((prev) => [...prev, ...newFiles.map((f) => ({
        name: f.name,
        size: (f.size / 1024).toFixed(1) + ' KB',
        agent: selectedAgent,
      }))]);
    }, 1200);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <label className="text-[12px] font-semibold text-[#64748B]">Upload to:</label>
        <select value={selectedAgent} onChange={(e) => setSelectedAgent(e.target.value)}
          className="border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-[13px] text-[#334155] bg-white focus:outline-none">
          {AGENTS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn('border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all',
          dragging ? 'border-[#534AB7] bg-[#534AB7]/5' : 'border-[#E2E8F0] hover:border-[#534AB7]/50 hover:bg-[#F8FAFC]')}>
        <Upload size={28} className={cn('mx-auto mb-3', dragging ? 'text-[#534AB7]' : 'text-[#CBD5E1]')} />
        <p className="text-[13px] text-[#64748B]">{t.uploadFiles}</p>
        <input ref={inputRef} type="file" multiple className="hidden"
          onChange={(e) => simulateUpload(Array.from(e.target.files ?? []))} />
      </div>

      {progress !== null && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] text-[#64748B]">
            <span>Uploading…</span><span>{progress}%</span>
          </div>
          <div className="h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
            <div className="h-full bg-[#534AB7] rounded-full transition-all duration-200" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {files.length > 0 && (
        <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white">
          {files.map((f, i) => {
            const agent = AGENTS.find((a) => a.id === f.agent)!;
            return (
              <div key={i} className="flex items-center gap-3 px-4 py-2.5 border-b border-[#F1F5F9] last:border-0">
                <File size={14} className="text-[#94A3B8] flex-shrink-0" />
                <span className="text-[12px] text-[#334155] flex-1 font-mono">{f.name}</span>
                <span className="text-[10px] text-[#94A3B8]">{f.size}</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: agent.color }}>{agent.name}</span>
                <button onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
                  className="p-1 rounded hover:bg-red-50 text-[#94A3B8] hover:text-red-400 transition-colors">
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── File Browser Tab ─────────────────────────────────────────────────────────

const MOCK_TREE = [
  { name: '/home/bdh', children: ['app/', 'logs/', 'models/'] },
  { name: '/var/log', children: ['nginx/', 'openclaw.log', 'n8n.log'] },
  { name: '/opt/openclaw', children: ['config.yaml', 'agents/', 'data/'] },
];

const MOCK_FILES = [
  { name: 'openclaw.log', size: '1.2 MB', modified: '2025-06-01' },
  { name: 'config.yaml', size: '4 KB', modified: '2025-05-28' },
  { name: 'agents.json', size: '12 KB', modified: '2025-05-25' },
  { name: 'backup-2025-05.tar.gz', size: '340 MB', modified: '2025-05-31' },
];

function FileBrowserTab({ t }: { t: Strings }) {
  const [selectedPath, setSelectedPath] = useState(MOCK_TREE[0].name);
  const [expanded, setExpanded] = useState<string[]>([MOCK_TREE[0].name]);

  const toggle = (name: string) =>
    setExpanded((prev) => prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]);

  return (
    <div className="flex gap-4 h-[480px]">
      {/* Tree */}
      <div className="w-48 flex-shrink-0 border border-[#E2E8F0] rounded-xl bg-white overflow-y-auto">
        <div className="px-3 py-2 border-b border-[#F1F5F9] text-[10px] font-bold text-[#94A3B8] uppercase tracking-wide">VPS Tree</div>
        {MOCK_TREE.map((dir) => {
          const isExp = expanded.includes(dir.name);
          return (
            <div key={dir.name}>
              <button onClick={() => { toggle(dir.name); setSelectedPath(dir.name); }}
                className={cn('w-full flex items-center gap-1.5 px-3 py-1.5 text-[12px] hover:bg-[#F8FAFC] transition-colors text-left',
                  selectedPath === dir.name ? 'text-[#534AB7] font-semibold bg-[#534AB7]/5' : 'text-[#475569]')}>
                <Folder size={12} />{dir.name.split('/').pop()}
                {isExp ? <ChevronDown size={11} className="ml-auto" /> : <ChevronRight size={11} className="ml-auto" />}
              </button>
              {isExp && dir.children.map((c) => (
                <button key={c} onClick={() => setSelectedPath(dir.name + '/' + c)}
                  className="w-full flex items-center gap-1.5 pl-7 pr-3 py-1.5 text-[11px] text-[#64748B] hover:bg-[#F8FAFC] transition-colors text-left">
                  <File size={10} />{c}
                </button>
              ))}
            </div>
          );
        })}
      </div>

      {/* File list */}
      <div className="flex-1 border border-[#E2E8F0] rounded-xl bg-white overflow-hidden flex flex-col">
        <div className="px-4 py-2.5 border-b border-[#F1F5F9] text-[11px] font-mono text-[#64748B]">{selectedPath}</div>
        <div className="flex-1 overflow-y-auto divide-y divide-[#F1F5F9]">
          {MOCK_FILES.map((f) => (
            <div key={f.name} className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F8FAFC] transition-colors group">
              <File size={13} className="text-[#94A3B8] flex-shrink-0" />
              <span className="text-[12px] text-[#334155] flex-1 font-mono">{f.name}</span>
              <span className="text-[11px] text-[#94A3B8]">{f.size}</span>
              <span className="text-[11px] text-[#94A3B8]">{f.modified}</span>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-1 rounded hover:bg-[#185FA5]/10 text-[#185FA5] transition-colors" title={t.download}>
                  <Download size={12} />
                </button>
                <button className="p-1 rounded hover:bg-red-50 text-[#94A3B8] hover:text-red-400 transition-colors" title={t.deleteFile}>
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Memory Tab ───────────────────────────────────────────────────────────────

const MOCK_MEMORIES = [
  { id: '1', category: 'Voice IDs', title: 'BDH Primary Voice', content: 'Warm, professional, bilingual. Avoid corporate jargon. Lead with value.' },
  { id: '2', category: 'Brand Rules', title: 'Logo Usage', content: 'Never stretch the logo. Minimum clear space = height of the B letterform.' },
  { id: '3', category: 'Client Notes', title: 'Client A Preferences', content: 'Prefers weekly reports on Mondays. Timezone: EST. Decision maker: Sarah.' },
  { id: '4', category: 'SOPs', title: 'Content Approval Flow', content: '1. Draft → 2. Internal review → 3. Client approval → 4. Schedule in Radaar.' },
  { id: '5', category: 'Tool Configs', title: 'Radaar Schedule Config', content: 'Post at 9am, 1pm, 6pm EST. Avoid weekends for B2B clients.' },
  { id: '6', category: 'Learned Patterns', title: 'High-engagement Topics', content: 'Behind-the-scenes content outperforms polished posts by 3.2x on Instagram.' },
  { id: '7', category: 'Voice IDs', title: 'French Voice Notes', content: 'Use tu form for social. Vous for email and formal proposals.' },
  { id: '8', category: 'Brand Rules', title: 'Color Palette', content: 'Primary: #0C1A2E. Accent: #534AB7. Never use pure black backgrounds.' },
];

function MemoryTab({ t }: { t: Strings }) {
  const [category, setCategory] = useState<MemoryCategory>('All');
  const [search, setSearch] = useState('');

  const filtered = MOCK_MEMORIES.filter((m) =>
    (category === 'All' || m.category === category) &&
    (m.title.toLowerCase().includes(search.toLowerCase()) || m.content.toLowerCase().includes(search.toLowerCase()))
  );

  const catColor: Record<string, string> = {
    'Voice IDs': '#D85A30', 'Brand Rules': '#534AB7', 'Client Notes': '#185FA5',
    'SOPs': '#1D9E75', 'Tool Configs': '#BA7517', 'Learned Patterns': '#64748B',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t.search}
            className="pl-8 pr-3 py-1.5 border border-[#E2E8F0] rounded-lg text-[12px] bg-white focus:outline-none focus:ring-2 focus:ring-[#534AB7]/30 w-48" />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {MEMORY_CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCategory(c)}
              className={cn('px-3 py-1 rounded-full text-[11px] font-semibold transition-colors',
                category === c ? 'bg-[#534AB7] text-white' : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]')}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="columns-1 sm:columns-2 lg:columns-3 gap-3 space-y-3">
        {filtered.map((m) => (
          <div key={m.id} className="break-inside-avoid bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2 mb-2">
              <span className="text-[12px] font-bold text-[#1E293B] leading-tight">{m.title}</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 text-white"
                style={{ backgroundColor: catColor[m.category] ?? '#64748B' }}>{m.category}</span>
            </div>
            <p className="text-[12px] text-[#475569] leading-relaxed">{m.content}</p>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-[13px] text-[#94A3B8] col-span-full">{t.noEntries}</p>
        )}
      </div>
    </div>
  );
}

// ─── Credentials Tab ──────────────────────────────────────────────────────────

type CredStatus = 'unknown' | 'ok' | 'fail' | 'testing';

function CredentialsTab({ t }: { t: Strings }) {
  const [creds, setCreds] = useState(
    CREDENTIALS.map((c) => ({ ...c, value: '', revealed: false, status: 'unknown' as CredStatus }))
  );

  const testCred = (id: string) => {
    setCreds((prev) => prev.map((c) => c.id === id ? { ...c, status: 'testing' } : c));
    setTimeout(() => {
      setCreds((prev) => prev.map((c) => c.id === id ? { ...c, status: c.value ? 'ok' : 'fail' } : c));
    }, 1500);
  };

  const statusEl = (s: CredStatus) => {
    if (s === 'ok') return <span className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold"><CheckCircle size={11} />OK</span>;
    if (s === 'fail') return <span className="flex items-center gap-1 text-[11px] text-red-500 font-semibold"><XCircle size={11} />Fail</span>;
    if (s === 'testing') return <Loader2 size={13} className="animate-spin text-[#94A3B8]" />;
    return <span className="flex items-center gap-1 text-[11px] text-[#94A3B8]"><AlertCircle size={11} />Unknown</span>;
  };

  return (
    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white">
      <div className="grid grid-cols-[1fr_1fr_100px_80px_80px] gap-0 border-b border-[#F1F5F9] px-4 py-2 bg-[#F8FAFC]">
        {[t.apiKey, 'Service', 'Agent', t.status, t.actions].map((h) => (
          <span key={h} className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-wide">{h}</span>
        ))}
      </div>
      {creds.map((cred, i) => (
        <div key={cred.id} className={cn('grid grid-cols-[1fr_1fr_100px_80px_80px] gap-0 items-center px-4 py-2.5 border-b border-[#F1F5F9] last:border-0', i % 2 === 0 ? 'bg-white' : 'bg-[#FAFBFC]')}>
          <div className="flex items-center gap-2 min-w-0 pr-2">
            <input
              type={cred.revealed ? 'text' : 'password'}
              value={cred.value}
              onChange={(e) => setCreds((prev) => prev.map((c) => c.id === cred.id ? { ...c, value: e.target.value, status: 'unknown' } : c))}
              placeholder="••••••••••••••••"
              className="flex-1 bg-transparent text-[12px] font-mono text-[#334155] placeholder:text-[#CBD5E1] focus:outline-none min-w-0"
            />
            <button onClick={() => setCreds((prev) => prev.map((c) => c.id === cred.id ? { ...c, revealed: !c.revealed } : c))}
              className="flex-shrink-0 text-[#CBD5E1] hover:text-[#64748B] transition-colors">
              {cred.revealed ? <EyeOff size={12} /> : <Eye size={12} />}
            </button>
          </div>
          <span className="text-[12px] text-[#475569] pr-2">{cred.label}</span>
          <span className="text-[11px] font-bold text-[#94A3B8]">{cred.agent}</span>
          <div>{statusEl(cred.status as CredStatus)}</div>
          <button onClick={() => testCred(cred.id)}
            className="text-[11px] font-semibold text-[#534AB7] hover:underline transition-colors w-fit">
            {t.testConn}
          </button>
        </div>
      ))}
    </div>
  );
}

// ─── Admin Panel ──────────────────────────────────────────────────────────────

interface AdminPanelProps { t: Strings; isMobile?: boolean }

export function AdminPanel({ t, isMobile }: AdminPanelProps) {
  const [tab, setTab] = useState<AdminTab>('settings');

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'settings', label: t.agentSettings },
    { id: 'documents', label: t.documents },
    { id: 'files', label: t.fileBrowser },
    { id: 'memory', label: t.memory },
    { id: 'credentials', label: t.credentials },
  ];

  return (
    <div className="flex flex-col h-full" style={{ background: '#F8FAFC' }}>
      {/* Tab bar */}
      <div className="flex-shrink-0 border-b border-[#E2E8F0] bg-white px-5">
        {isMobile ? (
          <select value={tab} onChange={(e) => setTab(e.target.value as AdminTab)}
            className="w-full my-2 border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-[13px] bg-white focus:outline-none">
            {tabs.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        ) : (
          <div className="flex gap-0">
            {tabs.map((tb) => (
              <button key={tb.id} onClick={() => setTab(tb.id)}
                className={cn('px-4 py-3 text-[12px] font-semibold border-b-2 transition-all',
                  tab === tb.id
                    ? 'border-[#534AB7] text-[#534AB7]'
                    : 'border-transparent text-[#64748B] hover:text-[#334155] hover:border-[#E2E8F0]')}>
                {tb.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {tab === 'settings' && <AgentSettingsTab t={t} />}
        {tab === 'documents' && <DocumentsTab t={t} />}
        {tab === 'files' && <FileBrowserTab t={t} />}
        {tab === 'memory' && <MemoryTab t={t} />}
        {tab === 'credentials' && <CredentialsTab t={t} />}
      </div>
    </div>
  );
}
