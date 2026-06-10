import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { Copy, Check, AlertTriangle, CheckCircle2, RefreshCw, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CheckItem { id: string; label: string; }
interface CommandBlock { label?: string; code: string; }
interface PhaseTab {
  id: string; label: string;
  checks: CheckItem[]; commands: CommandBlock[];
  statusChecker?: { label: string; url: string; token?: string };
  infoCard?: React.ReactNode; extraContent?: React.ReactNode;
}
type PhaseStatus = 'not-started' | 'in-progress' | 'complete';

const LS_PREFIX = 'bdh-setup-';
function loadChecks(phaseId: string, ids: string[]): Record<string, boolean> {
  try { const raw = localStorage.getItem(`${LS_PREFIX}${phaseId}`); return raw ? JSON.parse(raw) : Object.fromEntries(ids.map((id) => [id, false])); }
  catch { return Object.fromEntries(ids.map((id) => [id, false])); }
}
function saveChecks(phaseId: string, s: Record<string, boolean>) { localStorage.setItem(`${LS_PREFIX}${phaseId}`, JSON.stringify(s)); }

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); }); }}
      className="flex items-center gap-1 text-[10px] text-[#6B8BAF] hover:text-white px-2 py-1 rounded bg-[#0C1A2E] hover:bg-[#1E3A5F]">
      {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}{copied ? 'Copied' : 'Copy'}
    </button>
  );
}

function Cmd({ block }: { block: CommandBlock }) {
  return (
    <div className="mb-3">
      {block.label && <div className="text-[10px] font-bold text-[#4A6FA5] uppercase mb-1">{block.label}</div>}
      <div className="bg-[#060E1B] border border-[#1E3A5F] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#1E3A5F]/60">
          <span className="text-[10px] text-[#2D4A6E] font-mono">bash</span><CopyButton text={block.code} />
        </div>
        <pre className="text-[11px] text-[#8BA8CC] font-mono px-4 py-3 overflow-x-auto whitespace-pre-wrap break-all leading-relaxed">{block.code}</pre>
      </div>
    </div>
  );
}

const SL: Record<PhaseStatus, string> = { 'not-started': 'Not Started', 'in-progress': 'In Progress', 'complete': 'Complete' };
const SC: Record<PhaseStatus, string> = { 'not-started': 'bg-zinc-600 text-zinc-200', 'in-progress': 'bg-amber-500/20 text-amber-300 border border-amber-500/40', 'complete': 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' };
function StatusBadge({ status, onChange }: { status: PhaseStatus; onChange: (s: PhaseStatus) => void }) {
  const cycle: PhaseStatus[] = ['not-started', 'in-progress', 'complete'];
  return <button onClick={() => onChange(cycle[(cycle.indexOf(status) + 1) % cycle.length])} className={cn('text-[10px] font-bold px-3 py-1 rounded-full', SC[status])}>{SL[status]}</button>;
}

function StatusChecker({ label, url, token }: { label: string; url: string; token?: string }) {
  const [res, setRes] = useState<{ code: number | null; ok: boolean; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const check = async () => {
    setBusy(true); setRes(null);
    try {
      const h: Record<string, string> = {}; if (token) h['Authorization'] = `Bearer ${token}`;
      const r = await fetch(url, { headers: h, signal: AbortSignal.timeout(8000) });
      setRes({ code: r.status, ok: r.ok, msg: r.ok ? 'Reachable' : r.statusText });
    } catch (e: unknown) { setRes({ code: null, ok: false, msg: e instanceof Error ? e.message : 'Unreachable' }); }
    finally { setBusy(false); }
  };
  return (
    <div className="flex items-center gap-3 mt-4">
      <button onClick={check} disabled={busy} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1E3A5F] hover:bg-[#2D4A6E] text-white text-[12px] font-semibold disabled:opacity-50">
        <RefreshCw size={13} className={busy ? 'animate-spin' : ''} />{label}
      </button>
      {res && <div className={cn('flex items-center gap-1.5 text-[12px] font-mono px-3 py-1.5 rounded-lg', res.ok ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300')}>
        {res.ok ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}{res.code != null ? `HTTP ${res.code}` : ''} {res.msg}
      </div>}
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="mt-4 bg-[#0F2240] border border-[#1E3A5F] rounded-xl px-5 py-4 text-[12px] text-[#8BA8CC] leading-relaxed">{children}</div>;
}

function DT({ headers, rows }: { headers: string[]; rows: (string | React.ReactNode)[][] }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-[#1E3A5F]">
      <table className="w-full text-[11px] text-left">
        <thead><tr className="bg-[#0F2240]">{headers.map((h) => <th key={h} className="px-3 py-2 text-[#4A6FA5] font-bold uppercase border-b border-[#1E3A5F]">{h}</th>)}</tr></thead>
        <tbody>{rows.map((row, ri) => <tr key={ri} className={ri % 2 === 0 ? 'bg-[#060E1B]' : 'bg-[#0A1628]'}>{row.map((cell, ci) => <td key={ci} className="px-3 py-2 text-[#8BA8CC] border-b border-[#1E3A5F]/40">{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function PhaseChecklist({ phaseId, checks, onCnt }: { phaseId: string; checks: CheckItem[]; onCnt: (c: number, t: number) => void }) {
  const [st, setSt] = useState<Record<string, boolean>>(() => loadChecks(phaseId, checks.map((c) => c.id)));
  useEffect(() => { onCnt(Object.values(st).filter(Boolean).length, checks.length); }, [st, checks.length, onCnt]);
  const tog = (id: string) => setSt((p) => { const n = { ...p, [id]: !p[id] }; saveChecks(phaseId, n); return n; });
  const rst = () => { const c = Object.fromEntries(checks.map((c) => [c.id, false])); setSt(c); saveChecks(phaseId, c); };
  return (
    <div>
      <div className="space-y-2">{checks.map((item) => (
        <label key={item.id} className="flex items-start gap-3 cursor-pointer group" onClick={() => tog(item.id)}>
          <div className={cn('mt-0.5 w-4 h-4 rounded flex-shrink-0 flex items-center justify-center border', st[item.id] ? 'bg-emerald-500 border-emerald-500' : 'border-[#2D4A6E] group-hover:border-[#4A6FA5]')}>
            {st[item.id] && <Check size={10} className="text-white" />}
          </div>
          <span className={cn('text-[12px] leading-relaxed', st[item.id] ? 'text-[#4A6FA5] line-through' : 'text-[#8BA8CC]')}>{item.label}</span>
        </label>
      ))}</div>
      <button onClick={rst} className="mt-4 text-[11px] text-[#4A6FA5] hover:text-red-400 flex items-center gap-1.5"><RefreshCw size={11} /> Reset Phase</button>
    </div>
  );
}

function H({ children }: { children: React.ReactNode }) {
  return <h3 className="text-[11px] font-bold text-[#4A6FA5] uppercase tracking-widest mb-3 mt-6 flex items-center gap-2"><div className="flex-1 h-px bg-[#1E3A5F]" />{children}<div className="flex-1 h-px bg-[#1E3A5F]" /></h3>;
}


function GlobalRules() {
  return (
    <div className="bg-amber-950/40 border border-amber-600/40 rounded-xl px-5 py-4 mb-4">
      <div className="flex items-center gap-2 mb-2"><AlertTriangle size={14} className="text-amber-400" /><span className="text-[11px] font-black text-amber-300 uppercase tracking-widest">Global Setup Rules</span></div>
      <ul className="space-y-1.5">{[
        'Never manually stop or remove the OpenClaw Docker container.',
        'Never pipe raw JSON payloads directly to local models — always trim first.',
        'Never expose Ollama (11434), n8n (5678), or Zep (8000) to the public internet.',
        'Never proceed to the next phase until all checklist items in the current phase are checked.',
      ].map((r, i) => <li key={i} className="flex items-start gap-2 text-[11px] text-amber-200/80"><span className="text-amber-400 flex-shrink-0">⚠</span>{r}</li>)}</ul>
    </div>
  );
}

function PBar({ checked, total }: { checked: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((checked / total) * 100);
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1.5"><span className="text-[11px] font-bold text-[#4A6FA5]">Overall Progress</span><span className="text-[11px] font-mono text-[#8BA8CC]">{checked} / {total} — {pct}%</span></div>
      <div className="h-2 bg-[#1E3A5F] rounded-full overflow-hidden"><div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: pct === 100 ? '#10b981' : '#534AB7' }} /></div>
    </div>
  );
}

// ── Phase 0 & 1 data ──────────────────────────────────────────────────────────
function p01(tok: string, sub: string): PhaseTab[] { return [
  { id:'phase0', label:'Phase 0: Stabilize',
    checks:[{id:'p0-c1',label:'OpenClaw container is running (docker ps | grep openclaw returns a result)'},{id:'p0-c2',label:'Admin API started successfully on port 3002'},{id:'p0-c3',label:'Admin API auto-start cron rule injected inside container'},{id:'p0-c4',label:'Port 3002 confirmed listening (ss -tlnp | grep 3002)'},{id:'p0-c5',label:'Full public chain test returns JSON (port 8443)'},{id:'p0-c6',label:'Taskade DevTools shows no 401 or CORS errors'},{id:'p0-c7',label:'All 5 agents write log entries to their Taskade projects'}],
    commands:[
      {code:'docker ps | grep openclaw'},
      {code:`docker exec $(docker ps | grep openclaw | awk '{print $1}') bash -c "fuser -k 3002/tcp 2>/dev/null; rm -f /data/.openclaw/admin-api/server.pid; cd /data/.openclaw/admin-api && ./control.sh start"`},
      {code:`docker exec $(docker ps | grep openclaw | awk '{print $1}') cat /data/.openclaw/admin-api/server.log`},
      {code:`docker exec $(docker ps | grep openclaw | awk '{print $1}') bash -c "cd /data/.openclaw/admin-api && PORT=3002 ADMIN_TOKEN=${tok} nohup node server.js > server.log 2>&1 & echo $! > server.pid && echo 'Started PID:' $(cat server.pid)"`},
      {code:`docker exec $(docker ps | grep openclaw | awk '{print $1}') bash -c "echo '@reboot cd /data/.openclaw/admin-api && PORT=3002 ADMIN_TOKEN=${tok} nohup node server.js > server.log 2>&1 &' | crontab -"`},
      {code:`curl -k -H "Authorization: Bearer ${tok}" "https://${sub}:8443/api/files?path=/"`},
    ],
    statusChecker:{label:'Check Admin API (8443)',url:`https://${sub}:8443/api/files?path=/`,token:tok},
  },
  { id:'phase1', label:'Phase 1: Security',
    checks:[{id:'p1-c1',label:'Cloudflare SSL set to Full (Strict)'},{id:'p1-c2',label:'Cloudflare origin certificate created and downloaded'},{id:'p1-c3',label:'cert.pem saved to /etc/ssl/cloudflare/cert.pem on VPS'},{id:'p1-c4',label:'key.pem saved to /etc/ssl/cloudflare/key.pem on VPS'},{id:'p1-c5',label:'Nginx updated to reference new Cloudflare certificates'},{id:'p1-c6',label:'Nginx config test passes and service reloaded'},{id:'p1-c7',label:'Subdomain renamed to randomized string in Cloudflare DNS'},{id:'p1-c8',label:'Nginx server_name updated to new subdomain'},{id:'p1-c9',label:'All app references updated to new subdomain'}],
    commands:[{code:'mkdir -p /etc/ssl/cloudflare'},{code:'nano /etc/ssl/cloudflare/cert.pem'},{code:'nano /etc/ssl/cloudflare/key.pem'},{code:'sudo nano /etc/nginx/sites-available/openclaw'},{code:'sudo nginx -t && sudo systemctl reload nginx'},{code:'ufw status'},{code:'ufw allow 8443 && ufw reload'}],
  },
];}


// ── Phase 2 & 3 data ──────────────────────────────────────────────────────────
function p23(): PhaseTab[] { return [
  { id:'phase2', label:'Phase 2: MCP Servers',
    checks:[{id:'p2-c1',label:'Taskade MCP server added in OpenClaw Admin Panel → MCP Servers tab'},{id:'p2-c2',label:'Taskade MCP assigned to all 5 agents'},{id:'p2-c3',label:'Test prompt confirms log entry appears in Taskade project'},{id:'p2-c4',label:'Fusebase MCP server added'},{id:'p2-c5',label:'Fusebase MCP assigned to OPERATE agent only'},{id:'p2-c6',label:'OPERATE agent successfully queries a Fusebase contact'},{id:'p2-c7',label:'Radaar MCP server added'},{id:'p2-c8',label:'Radaar MCP assigned to PUBLISH agent only'},{id:'p2-c9',label:'PUBLISH agent successfully drafts a test post'}],
    commands:[],
    infoCard:(<Card><div className="flex items-start gap-2"><ExternalLink size={14} className="text-[#534AB7] mt-0.5 flex-shrink-0" /><span>Navigate to <strong className="text-white">OpenClaw dashboard → Admin Panel → MCP Servers tab</strong>. Retrieve API keys from the <strong className="text-white">Credentials tab</strong> first.</span></div></Card>),
    extraContent:(<DT headers={['Service','Where to Find Key','Assign To']} rows={[['Taskade','Taskade → Settings → API → Personal token','All 5 agents'],['Fusebase','Fusebase → Settings → Integrations → API','OPERATE only'],['Radaar','Radaar → Settings → API','PUBLISH only']]} />),
  },
  { id:'phase3', label:'Phase 3: Ollama',
    checks:[{id:'p3-c1',label:'Ollama container deployed with OLLAMA_KEEP_ALIVE=-1'},{id:'p3-c2',label:'curl http://localhost:11434/api/tags returns JSON'},{id:'p3-c3',label:'smollm2:1.7b pulled and present'},{id:'p3-c4',label:'qwen2.5:3b pulled and present'},{id:'p3-c5',label:'deepseek-r1:1.5b pulled and present'},{id:'p3-c6',label:'llama3.2:3b pulled and present'},{id:'p3-c7',label:'ollama list confirms all 4 models'},{id:'p3-c8',label:'Total RAM usage confirmed below 13 GB'},{id:'p3-c9',label:'Each agent routed to correct local model in OpenClaw config'}],
    commands:[{code:'docker run -d --name ollama -p 11434:11434 -e OLLAMA_KEEP_ALIVE=-1 -v ollama_data:/root/.ollama ollama/ollama'},{code:'curl http://localhost:11434/api/tags'},{code:'ollama pull smollm2:1.7b'},{code:'ollama pull qwen2.5:3b'},{code:'ollama pull deepseek-r1:1.5b'},{code:'ollama pull llama3.2:3b'},{code:'ollama list'},{code:'free -h'}],
    statusChecker:{label:'Check Ollama API',url:'http://localhost:11434/api/tags'},
    extraContent:(<DT headers={['Agent','Model']} rows={[['Main Orchestrator','smollm2:1.7b'],['CREATE','llama3.2:3b'],['PUBLISH','llama3.2:3b'],['OPERATE','qwen2.5:3b'],['MONITOR','deepseek-r1:1.5b'],['BUILD','qwen2.5:3b']]} />),
  },
];}


// ── Phase 4 & 5 data ──────────────────────────────────────────────────────────
function p45(): PhaseTab[] { return [
  { id:'phase4', label:'Phase 4: Zep Memory',
    checks:[{id:'p4-c1',label:'Zep container deployed on port 8000'},{id:'p4-c2',label:'curl http://localhost:8000/healthz returns 200'},{id:'p4-c3',label:'All 5 agent prompts updated with Zep write-back rule'},{id:'p4-c4',label:'All 5 agent prompts updated with Zep pre-task query rule'},{id:'p4-c5',label:'Data categorization rule enforced in all agent prompts'},{id:'p4-c6',label:'AAAK compression mandate added to BUILD agent prompt'},{id:'p4-c7',label:'Test write and retrieve cycle confirms Zep is functional'}],
    commands:[{code:'docker run -d --name zep -p 8000:8000 -v zep_data:/app/data ghcr.io/getzep/zep:latest'},{code:'curl http://localhost:8000/healthz'}],
    statusChecker:{label:'Check Zep Health',url:'http://localhost:8000/healthz'},
    infoCard:(<Card><div className="text-[10px] font-bold text-[#4A6FA5] uppercase mb-2">Valid Zep Categories</div><div className="flex flex-wrap gap-2">{['brand_rules','client_notes','sop_references','tool_configs','learned_patterns','voice_ids'].map((c)=><span key={c} className="bg-[#1E3A5F] px-2 py-0.5 rounded text-[11px] font-mono text-[#8BA8CC]">{c}</span>)}</div></Card>),
  },
  { id:'phase5', label:'Phase 5: n8n',
    checks:[{id:'p5-c1',label:'n8n container deployed on port 5678 with basic auth enforced'},{id:'p5-c2',label:'curl -I http://localhost:5678 returns 200 or 401'},{id:'p5-c3',label:'n8n dashboard accessible internally'},{id:'p5-c4',label:'JavaScript safe trim rule acknowledged and applied to all pipelines'},{id:'p5-c5',label:'Pipeline 1 built: NewsData Safe Trim Flywheel'},{id:'p5-c6',label:'Pipeline 2 built: Taskade Operational Health Watchdog'},{id:'p5-c7',label:'Pipeline 3 built: Fusebase CRM Lead Ingestion Hook'},{id:'p5-c8',label:'Test run of each pipeline produces a Taskade log entry'}],
    commands:[{code:'docker run -d --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n -e N8N_BASIC_AUTH_ACTIVE=true -e N8N_BASIC_AUTH_USER=admin -e N8N_BASIC_AUTH_PASSWORD=CHANGE_TO_SECURE_PASSWORD n8nio/n8n'},{code:'curl -I http://localhost:5678'}],
    statusChecker:{label:'Check n8n',url:'http://localhost:5678'},
    extraContent:(<div className="mt-2"><div className="text-[11px] font-bold text-[#4A6FA5] uppercase mb-2">Safe Trim — paste into every n8n HTTP pipeline</div><Cmd block={{code:`const raw = $input.first().json;\nconst trimmed = raw.results.map(item => ({\n  title: item.title,\n  date: item.pubDate,\n  source: item.source_id,\n  summary: item.description ? item.description.slice(0, 300) : ''\n}));\nreturn { json: { articles: trimmed } };`}} /></div>),
  },
];}


// ── Phase 6 data ──────────────────────────────────────────────────────────────
function p6(): PhaseTab[] { return [
  { id:'phase6', label:'Phase 6: External APIs',
    checks:[{id:'p6-c1',label:'NewsData.io key registered — assigned to CREATE'},{id:'p6-c2',label:'Open-Meteo configured (no key) — assigned to OPERATE'},{id:'p6-c3',label:'Exchangerate.host configured (no key) — assigned to MONITOR'},{id:'p6-c4',label:'REST Countries configured (no key) — assigned to MONITOR'},{id:'p6-c5',label:'Taskade API key registered — assigned to ALL agents'},{id:'p6-c6',label:'Fusebase API key registered — assigned to OPERATE'},{id:'p6-c7',label:'Radaar API key registered — assigned to PUBLISH'},{id:'p6-c8',label:'Fish Audio key registered — assigned to CREATE'},{id:'p6-c9',label:'WordPress key registered — assigned to PUBLISH'},{id:'p6-c10',label:'GenPage key registered — assigned to PUBLISH'},{id:'p6-c11',label:'Manychat key registered — assigned to PUBLISH'},{id:'p6-c12',label:'Google Workspace key registered — assigned to OPERATE and MONITOR'},{id:'p6-c13',label:'OneDrive key registered — assigned to MONITOR'},{id:'p6-c14',label:'Obsidian key registered — assigned to MONITOR and OPERATE'},{id:'p6-c15',label:'GitHub key registered — assigned to BUILD'},{id:'p6-c16',label:'n8n key registered — assigned to BUILD'},{id:'p6-c17',label:'All credentials show green Configured status in Credentials tab'}],
    commands:[],
    extraContent:(<DT headers={['#','Service','Cost','Agent','Where to Get Key']} rows={[['1','NewsData.io','Free 200 req/day','CREATE','newsdata.io → API Keys'],['2','Open-Meteo','Free, no key','OPERATE','No registration needed'],['3','Exchangerate.host','Free','MONITOR','No registration needed'],['4','REST Countries','Free, no key','MONITOR','No registration needed'],['5','Taskade','Existing account','ALL','Taskade → Settings → API'],['6','Fusebase','Existing account','OPERATE','Fusebase → Settings → Integrations'],['7','Radaar','Existing account','PUBLISH','Radaar → Settings → API'],['8','Fish Audio','Paid','CREATE','Fish Audio dashboard → API Keys'],['9','WordPress','Existing','PUBLISH','WordPress → Users → Application Passwords'],['10','GenPage','Existing','PUBLISH','GenPage dashboard → API Keys'],['11','Manychat','Existing','PUBLISH','Manychat → Settings → API'],['12','Google Workspace','Existing','OPERATE/MONITOR','Google Cloud Console → Credentials'],['13','OneDrive','Existing','MONITOR','Microsoft Azure → App registrations'],['14','Obsidian','Existing','MONITOR/OPERATE','Obsidian → Local REST API plugin'],['15','GitHub','Existing','BUILD','GitHub → Settings → Developer settings'],['16','n8n','Self-hosted','BUILD','n8n → Settings → API']]} />),
  },
];}

// ── SetupPanel export ─────────────────────────────────────────────────────────
export function SetupPanel({ token = '', subdomain = '' }: { token?: string; subdomain?: string }) {
  const phases = [...p01(token, subdomain), ...p23(), ...p45(), ...p6()];
  const [active, setActive] = useState(0);
  const [statuses, setStatuses] = useState<Record<string, PhaseStatus>>(() => { try { return JSON.parse(localStorage.getItem('bdh-setup-statuses') ?? '{}'); } catch { return {}; } });
  const setSt = (id: string, s: PhaseStatus) => setStatuses((p) => { const n = { ...p, [id]: s }; localStorage.setItem('bdh-setup-statuses', JSON.stringify(n)); return n; });
  const [counts, setCounts] = useState<Record<string, { c: number; t: number }>>({});
  const onCnt = useCallback((id: string, c: number, t: number) => setCounts((p) => ({ ...p, [id]: { c, t } })), []);
  const totC = Object.values(counts).reduce((s, v) => s + v.c, 0);
  const totT = phases.reduce((s, p) => s + p.checks.length, 0);
  const ph = phases[active];

  return (
    <div className="h-full flex flex-col bg-[#060E1B] overflow-hidden">
      <div className="flex-1 overflow-y-auto px-5 pt-5 pb-8">
        <GlobalRules />
        <PBar checked={totC} total={totT} />
        <div className="flex gap-1 flex-wrap mb-5 bg-[#0C1A2E] p-1 rounded-xl border border-[#1E3A5F]">
          {phases.map((p, i) => (
            <button key={p.id} onClick={() => setActive(i)}
              className={cn('flex-1 min-w-0 text-[10px] font-bold px-2 py-2 rounded-lg text-center leading-tight', active === i ? 'bg-[#534AB7] text-white' : 'text-[#4A6FA5] hover:text-[#8BA8CC] hover:bg-[#0F2240]')}>
              {p.label}
            </button>
          ))}
        </div>
        <div key={ph.id}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-[15px] font-black text-white">{ph.label}</h2>
            <StatusBadge status={statuses[ph.id] ?? 'not-started'} onChange={(s) => setSt(ph.id, s)} />
          </div>
          <H>Verification Checklist</H>
          <PhaseChecklist phaseId={ph.id} checks={ph.checks} onCnt={(c, t) => onCnt(ph.id, c, t)} />
          {ph.infoCard}
          {ph.extraContent && (<><H>Reference</H>{ph.extraContent}</>)}
          {ph.commands.length > 0 && (<><H>Commands</H>{ph.commands.map((cmd, i) => <Cmd key={i} block={cmd} />)}</>)}
          {ph.statusChecker && (<><H>Live Status</H><StatusChecker label={ph.statusChecker.label} url={ph.statusChecker.url} token={ph.statusChecker.token} /></>)}
        </div>
      </div>
    </div>
  );
}
