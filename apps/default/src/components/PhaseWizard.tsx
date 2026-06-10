import * as React from 'react';
import { useState } from 'react';
import {
  CheckCircle, XCircle, Clock, ChevronRight, ChevronDown,
  Terminal, Copy, Check, AlertTriangle, Upload, HelpCircle,
  ArrowRight, ArrowLeft, RefreshCw, Shield, Cpu, Wifi,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type StepStatus = 'pending' | 'pass' | 'fail' | 'skip';

interface StepDef {
  id: string;
  label: string;
  detail: string;
  command?: string;
  pastePrompt?: string;
  autoCheck?: (paste: string) => boolean;
}

interface PhaseDef {
  id: number;
  label: string;
  name: string;
  color: string;
  icon: React.ReactNode;
  steps: StepDef[];
}

const PHASES: PhaseDef[] = [
  {
    id: 0, label: 'Phase 0', name: 'Production Baseline', color: '#6366f1',
    icon: <Shield size={15} />,
    steps: [
      { id: 'p0-s1', label: 'OpenClaw container running',
        detail: 'Run the command on your VPS. Look for a container with "openclaw" and "Up" status.',
        command: 'docker ps | grep openclaw',
        pastePrompt: 'Paste docker ps output',
        autoCheck: (s) => /openclaw/i.test(s) && /up/i.test(s) },
      { id: 'p0-s2', label: 'Admin API ping returns HTTP 200',
        detail: 'Ping the Admin API internally. Should return 200.',
        command: 'curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:18789/healthz',
        pastePrompt: 'Paste the HTTP status code (200 expected)',
        autoCheck: (s) => s.trim() === '200' },
      { id: 'p0-s3', label: 'Cron restart recovery confirmed',
        detail: 'Check that a cron job or systemd service restarts OpenClaw on reboot.',
        command: 'crontab -l | grep openclaw || systemctl status openclaw 2>/dev/null | head -5',
        pastePrompt: 'Paste cron/systemd output',
        autoCheck: (s) => /openclaw|active|restart/i.test(s) },
      { id: 'p0-s4', label: 'Public port 8443 — no 502 errors',
        detail: 'Curl your public OpenClaw subdomain on 8443. Confirm no 502.',
        command: 'curl -s -o /dev/null -w "%{http_code}" https://[SUBDOMAIN].bcall.dev:8443',
        pastePrompt: 'Paste HTTP status code (must not be 502)',
        autoCheck: (s) => !/502/.test(s.trim()) },
      { id: 'p0-s5', label: 'Taskade DevTools — no 401 or CORS errors',
        detail: 'Open DevTools on Taskade dashboard. Check Console and Network for 401 or CORS errors.',
        pastePrompt: 'Describe what you see (type "clean" if no errors)',
        autoCheck: (s) => !/401|cors/i.test(s) },
      { id: 'p0-s6', label: 'All five agents logging to project boards',
        detail: 'Check each of the 5 agent project boards in Taskade for a recent log entry within 24h.',
        pastePrompt: 'Paste last log date for each: BUILD, CREATE, PUBLISH, OPERATE, MONITOR' },
    ],
  },
  {
    id: 1, label: 'Phase 1', name: 'Security', color: '#8b5cf6',
    icon: <Shield size={15} />,
    steps: [
      { id: 'p1-s1', label: 'Cloudflare SSL/TLS — Full (Strict)',
        detail: 'In Cloudflare dashboard, SSL/TLS, Overview — confirm mode is "Full (Strict)".',
        pastePrompt: 'Type "confirmed" or describe what you see',
        autoCheck: (s) => /full.*(strict)|strict/i.test(s) },
      { id: 'p1-s2', label: 'Nginx references valid Cloudflare origin certs',
        detail: 'Check Nginx config points to Cloudflare origin cert.',
        command: 'grep -r "ssl_certificate" /etc/nginx/ | head -5',
        pastePrompt: 'Paste grep output showing cert paths',
        autoCheck: (s) => /ssl_certificate/i.test(s) },
      { id: 'p1-s3', label: 'Public subdomain randomized',
        detail: 'Confirm your bcall.dev subdomain is a random string (not "admin" or "openclaw").',
        pastePrompt: 'Paste your full subdomain e.g. xk7r2p.bcall.dev',
        autoCheck: (s) => /[a-z0-9]{4,}\.bcall\.dev/i.test(s) },
      { id: 'p1-s4', label: 'All iframe links updated',
        detail: 'Confirm all iframe embeds reference your current randomized subdomain.',
        pastePrompt: 'Type "confirmed" or paste the subdomain used',
        autoCheck: (s) => s.trim().length > 3 },
    ],
  },
  {
    id: 2, label: 'Phase 2', name: 'Connectors', color: '#3b82f6',
    icon: <Wifi size={15} />,
    steps: [
      { id: 'p2-s1', label: 'Taskade MCP connector active',
        detail: 'In OpenClaw settings, Connectors — confirm Taskade MCP connector is active/green.',
        pastePrompt: 'Paste connector status or type "active"',
        autoCheck: (s) => /active|connected|green|ok/i.test(s) },
      { id: 'p2-s2', label: 'Fusebase MCP connector active',
        detail: 'Confirm the Fusebase MCP connector is active in OpenClaw.',
        pastePrompt: 'Paste connector status or type "active"',
        autoCheck: (s) => /active|connected|green|ok/i.test(s) },
      { id: 'p2-s3', label: 'Radaar MCP connector active',
        detail: 'Confirm the Radaar MCP connector is active in OpenClaw.',
        pastePrompt: 'Paste connector status or type "active"',
        autoCheck: (s) => /active|connected|green|ok/i.test(s) },
      { id: 'p2-s4', label: 'Agents execute tool calls successfully',
        detail: 'Send a test message to BUILD agent to create a simple Taskade task. Confirm success.',
        pastePrompt: 'Paste agent response or type "confirmed"',
        autoCheck: (s) => s.trim().length > 5 },
    ],
  },
  {
    id: 3, label: 'Phase 3', name: 'Local Intelligence', color: '#06b6d4',
    icon: <Cpu size={15} />,
    steps: [
      { id: 'p3-s1', label: 'smollm2:1.7b installed',
        detail: 'Run ollama list and confirm smollm2:1.7b is present.',
        command: 'ollama list',
        pastePrompt: 'Paste full ollama list output',
        autoCheck: (s) => /smollm2/i.test(s) },
      { id: 'p3-s2', label: 'qwen2.5:3b installed',
        detail: 'Confirm qwen2.5:3b appears in ollama list.',
        pastePrompt: 'Paste ollama list or type "confirmed"',
        autoCheck: (s) => /qwen2\.5/i.test(s) },
      { id: 'p3-s3', label: 'deepseek-r1:1.5b installed',
        detail: 'Confirm deepseek-r1:1.5b appears in ollama list.',
        pastePrompt: 'Paste ollama list or type "confirmed"',
        autoCheck: (s) => /deepseek/i.test(s) },
      { id: 'p3-s4', label: 'llama3.2:3b installed',
        detail: 'Confirm llama3.2:3b appears in ollama list.',
        pastePrompt: 'Paste ollama list or type "confirmed"',
        autoCheck: (s) => /llama3\.2/i.test(s) },
      { id: 'p3-s5', label: 'RAM under load below 13 GB',
        detail: 'Run free -h while at least 2 agents are loaded. Confirm used RAM is under 13 GB.',
        command: 'free -h',
        pastePrompt: 'Paste free -h output',
        autoCheck: (s) => {
          const m = s.match(/Mem:\s+[\d.]+[GMKi]+\s+([\d.]+)([GMK])/i);
          if (!m) return false;
          if (m[2].toUpperCase() === 'G') return parseFloat(m[1]) < 13;
          return true;
        } },
      { id: 'p3-s6', label: 'Agent routing maps each agent to local model',
        detail: 'Confirm: BUILD=llama3.2:3b, CREATE/PUBLISH=qwen2.5:3b, OPERATE=smollm2:1.7b, MONITOR=deepseek-r1:1.5b.',
        pastePrompt: 'Paste routing config or confirm each mapping',
        autoCheck: (s) => s.trim().length > 5 },
    ],
  },
];

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleClick = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button onClick={handleClick} className="p-1 rounded hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground">
      {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
    </button>
  );
}

const STATUS_BORDER: Record<StepStatus, string> = {
  pending: 'border-muted bg-muted/30',
  pass: 'border-emerald-500/40 bg-emerald-500/10',
  fail: 'border-red-500/40 bg-red-500/10',
  skip: 'border-muted/50 bg-muted/20 opacity-50',
};

interface StepCardProps {
  step: StepDef;
  status: StepStatus;
  isActive: boolean;
  onPass: () => void;
  onFail: () => void;
  onSkip: () => void;
  onExpand: () => void;
}

function StepCard({ step, status, isActive, onPass, onFail, onSkip, onExpand }: StepCardProps) {
  const [paste, setPaste] = useState('');
  const [autoResult, setAutoResult] = useState<boolean | null>(null);

  const handleChange = (val: string) => {
    setPaste(val);
    setAutoResult(step.autoCheck && val.trim() ? step.autoCheck(val) : null);
  };

  let icon: React.ReactNode;
  if (status === 'pass') icon = <CheckCircle size={14} className="text-emerald-400 flex-shrink-0" />;
  else if (status === 'fail') icon = <XCircle size={14} className="text-red-400 flex-shrink-0" />;
  else if (status === 'skip') icon = <ArrowRight size={14} className="text-muted-foreground/40 flex-shrink-0" />;
  else icon = <div className="w-3.5 h-3.5 rounded-full border-2 border-muted-foreground/40 flex-shrink-0" />;

  return (
    <div className={cn('rounded-xl border transition-all duration-200',
      isActive ? 'border-primary/50 bg-primary/5' : STATUS_BORDER[status],
      status === 'pending' && !isActive && 'opacity-70')}>
      <button onClick={onExpand} className="w-full flex items-center gap-3 px-4 py-3 text-left">
        {icon}
        <span className={cn('text-sm font-medium flex-1', isActive ? 'text-foreground' : 'text-foreground/80')}>
          {step.label}
        </span>
        {isActive ? <ChevronDown size={13} className="text-muted-foreground" /> : <ChevronRight size={13} className="text-muted-foreground" />}
      </button>
      {isActive && (
        <div className="px-4 pb-4 space-y-3 border-t border-border/50 pt-3">
          <p className="text-xs text-muted-foreground leading-relaxed">{step.detail}</p>
          {step.command && (
            <div className="bg-black/30 rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/5">
                <div className="flex items-center gap-1.5">
                  <Terminal size={11} className="text-muted-foreground" />
                  <span className="text-[10px] text-muted-foreground font-mono">VPS Terminal</span>
                </div>
                <CopyBtn text={step.command} />
              </div>
              <div className="px-3 py-2.5">
                <code className="text-[12px] font-mono text-emerald-300 break-all">{step.command}</code>
              </div>
            </div>
          )}
          {step.pastePrompt && (
            <div className="space-y-1.5">
              <label className="text-[11px] text-muted-foreground font-medium flex items-center gap-1">
                <Upload size={10} /> {step.pastePrompt}
              </label>
              <textarea value={paste} onChange={(e) => handleChange(e.target.value)}
                placeholder={step.pastePrompt} rows={3}
                className="w-full rounded-lg bg-muted/60 border border-border text-xs font-mono text-foreground placeholder:text-muted-foreground/50 px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-primary/50" />
              {autoResult !== null && (
                <div className={cn('flex items-center gap-1.5 text-[11px] font-medium rounded-lg px-2.5 py-1.5',
                  autoResult ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                             : 'bg-amber-500/10 text-amber-400 border border-amber-500/20')}>
                  {autoResult
                    ? <><CheckCircle size={11} /> Looks good — confirm below.</>
                    : <><AlertTriangle size={11} /> Output unexpected — review carefully.</>}
                </div>
              )}
            </div>
          )}
          <div className="flex items-center gap-2 pt-1">
            <button onClick={onPass} className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 text-xs font-semibold rounded-lg py-2 transition-colors border border-emerald-500/30">
              <CheckCircle size={12} /> Pass
            </button>
            <button onClick={onFail} className="flex-1 flex items-center justify-center gap-1.5 bg-red-500/15 hover:bg-red-500/25 text-red-400 text-xs font-semibold rounded-lg py-2 transition-colors border border-red-500/30">
              <XCircle size={12} /> Fail
            </button>
            <button onClick={onSkip} className="flex items-center gap-1 bg-muted hover:bg-muted/70 text-muted-foreground text-xs rounded-lg px-3 py-2 transition-colors">
              Skip
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface PhasePanelProps {
  phase: PhaseDef;
  statuses: StepStatus[];
  onUpdate: (idx: number, status: StepStatus) => void;
}

function PhasePanel({ phase, statuses, onUpdate }: PhasePanelProps) {
  const firstPending = statuses.findIndex((s) => s !== 'pass' && s !== 'skip');
  const [activeStep, setActiveStep] = useState<number | null>(firstPending === -1 ? null : firstPending);
  const passCount = statuses.filter((s) => s === 'pass').length;
  const total = phase.steps.length;
  const allDone = statuses.every((s) => s === 'pass' || s === 'skip');

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: phase.color + '25', border: `1px solid ${phase.color}50` }}>
          <span style={{ color: phase.color }}>{phase.icon}</span>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-foreground">{phase.name}</h2>
            <span className="text-[10px] font-mono text-muted-foreground">{phase.label}</span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500"
                style={{ width: `${(passCount / total) * 100}%`, backgroundColor: phase.color }} />
            </div>
            <span className="text-[10px] text-muted-foreground font-mono">{passCount}/{total}</span>
          </div>
        </div>
        {allDone && <CheckCircle size={16} className="text-emerald-400 flex-shrink-0" />}
      </div>
      <div className="space-y-2">
        {phase.steps.map((step, idx) => (
          <StepCard key={step.id} step={step} status={statuses[idx]} isActive={activeStep === idx}
            onExpand={() => setActiveStep(activeStep === idx ? null : idx)}
            onPass={() => { onUpdate(idx, 'pass'); const n = statuses.findIndex((s, i) => i > idx && s === 'pending'); setActiveStep(n === -1 ? null : n); }}
            onFail={() => onUpdate(idx, 'fail')}
            onSkip={() => { onUpdate(idx, 'skip'); const n = statuses.findIndex((s, i) => i > idx && s === 'pending'); setActiveStep(n === -1 ? null : n); }} />
        ))}
      </div>
    </div>
  );
}

type AllStatuses = Record<number, StepStatus[]>;
function initStatuses(): AllStatuses {
  const s: AllStatuses = {};
  PHASES.forEach((p) => { s[p.id] = p.steps.map(() => 'pending'); });
  return s;
}

export function PhaseWizard() {
  const [statuses, setStatuses] = useState<AllStatuses>(initStatuses);
  const [activePhase, setActivePhase] = useState<number>(0);

  const updateStep = (phaseId: number, stepIdx: number, status: StepStatus) => {
    setStatuses((prev) => {
      const copy = { ...prev };
      const arr = [...copy[phaseId]];
      arr[stepIdx] = status;
      copy[phaseId] = arr;
      return copy;
    });
  };

  const phaseProgress = (phaseId: number) => {
    const arr = statuses[phaseId];
    const pass = arr.filter((s) => s === 'pass').length;
    const skip = arr.filter((s) => s === 'skip').length;
    if (pass + skip === arr.length) return 'done';
    if (arr.some((s) => s === 'fail')) return 'fail';
    if (arr.some((s) => s === 'pass')) return 'partial';
    return 'pending';
  };

  const totalChecks = PHASES.reduce((a, p) => a + p.steps.length, 0);
  const passedChecks = PHASES.reduce((a, p) => a + statuses[p.id].filter((s) => s === 'pass').length, 0);
  const allDone = PHASES.every((p) => phaseProgress(p.id) === 'done');
  const currentPhase = PHASES.find((p) => p.id === activePhase)!;

  return (
    <div className="space-y-4">
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-foreground">Phase 0-3 Verification Wizard</span>
          <span className={cn('text-xs font-bold px-2.5 py-1 rounded-full',
            allDone ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400')}>
            {passedChecks}/{totalChecks} passed
          </span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${(passedChecks / totalChecks) * 100}%` }} />
        </div>
        {allDone && (
          <p className="mt-2 text-xs text-emerald-400 font-medium">
            All phases verified. Ready for Phase 4 (Zep Memory).
          </p>
        )}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {PHASES.map((phase) => {
          const prog = phaseProgress(phase.id);
          const isActive = activePhase === phase.id;
          const passed = statuses[phase.id].filter((s) => s === 'pass').length;
          const pct = (passed / phase.steps.length) * 100;
          return (
            <button key={phase.id} onClick={() => setActivePhase(phase.id)}
              className={cn('rounded-xl border p-3 text-left transition-all',
                isActive ? 'border-primary/50 bg-primary/10'
                : prog === 'done' ? 'border-emerald-500/30 bg-emerald-500/5'
                : prog === 'fail' ? 'border-red-500/30 bg-red-500/5'
                : 'border-border bg-card hover:bg-muted/50')}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold" style={{ color: phase.color }}>{phase.label}</span>
                {prog === 'done' && <CheckCircle size={11} className="text-emerald-400" />}
                {prog === 'fail' && <XCircle size={11} className="text-red-400" />}
                {prog === 'partial' && <Clock size={11} className="text-amber-400" />}
              </div>
              <div className="text-[11px] font-medium text-foreground/80 leading-tight">{phase.name}</div>
              <div className="mt-2 h-1 rounded-full bg-muted overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: phase.color }} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <PhasePanel phase={currentPhase} statuses={statuses[currentPhase.id]}
          onUpdate={(stepIdx, status) => updateStep(currentPhase.id, stepIdx, status)} />
        <div className="flex items-center justify-between mt-5 pt-4 border-t border-border">
          <button onClick={() => setActivePhase((p) => Math.max(0, p - 1))} disabled={activePhase === 0}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
            <ArrowLeft size={12} /> Previous
          </button>
          <button onClick={() => setStatuses(initStatuses())}
            className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors">
            <RefreshCw size={10} /> Reset All
          </button>
          <button onClick={() => setActivePhase((p) => Math.min(PHASES.length - 1, p + 1))} disabled={activePhase === PHASES.length - 1}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
            Next <ArrowRight size={12} />
          </button>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3">
        <HelpCircle size={13} className="text-blue-400 flex-shrink-0 mt-0.5" />
        <p className="text-[11px] text-blue-300/80 leading-relaxed">
          Run each terminal command on your VPS, paste the output, then click Pass or Fail.
          Auto-detection highlights when the output looks correct.
        </p>
      </div>
    </div>
  );
}
