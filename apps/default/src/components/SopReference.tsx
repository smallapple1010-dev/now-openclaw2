import * as React from 'react';
import { useState } from 'react';
import { Copy, Check, AlertTriangle, Shield, Cpu, Database, Workflow, Key } from 'lucide-react';
import { cn } from '@/lib/utils';

const CRITICAL_RULES = [
  {
    icon: <Shield size={14} />,
    text: 'Never stop/remove the OpenClaw Docker container — depends on Hostinger gateway at 127.0.0.1:18789',
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
  },
  {
    icon: <Workflow size={14} />,
    text: 'Never pipe raw external JSON to local models — enforce JavaScript trim pass in n8n first (300 char max)',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
  },
  {
    icon: <Shield size={14} />,
    text: 'Never expose ports 11434, 5678, or 8000 publicly — all traffic via Nginx proxy with SSL',
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
  },
  {
    icon: <Check size={14} />,
    text: 'Always confirm each phase verified before proceeding to the next',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
  },
];

const COMMANDS = [
  {
    label: 'Deploy Zep Container',
    cmd: 'docker run -d --name zep -p 8000:8000 -v zep_data:/app/data ghcr.io/getzep/zep:latest',
  },
  {
    label: 'Verify Zep Health',
    cmd: 'curl http://localhost:8000/healthz',
  },
  {
    label: 'Verify Ollama Models',
    cmd: 'ollama list',
  },
  {
    label: 'Check n8n Service',
    cmd: 'curl -I http://localhost:5678',
  },
  {
    label: 'Check OpenClaw Container',
    cmd: 'docker ps | grep openclaw',
  },
  {
    label: 'Check RAM Usage',
    cmd: 'free -h',
  },
];

const ZEP_CATEGORIES = [
  'brand_rules',
  'client_notes',
  'sop_references',
  'tool_configs',
  'learned_patterns',
  'voice_ids',
];

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="flex-shrink-0 p-1 rounded hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground"
    >
      {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
    </button>
  );
}

export function SopReference() {
  return (
    <div className="space-y-5">
      {/* System Info */}
      <div className="bg-card border border-border rounded-xl p-4 space-y-2">
        <div className="flex items-center gap-2 mb-3">
          <Cpu size={14} className="text-primary" />
          <span className="text-sm font-semibold text-foreground">VPS Context</span>
        </div>
        {[
          ['IP', '147.93.116.67'],
          ['Host', 'Hostinger KVM 4 — Ubuntu 24.04 LTS'],
          ['RAM', '16 GB'],
          ['OpenClaw', 'https://[SUBDOMAIN].bcall.dev:8443'],
        ].map(([label, value]) => (
          <div key={label} className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground w-16 flex-shrink-0">{label}</span>
            <code className="font-mono text-foreground/80 bg-muted rounded px-1.5 py-0.5">{value}</code>
          </div>
        ))}
      </div>

      {/* Ollama Models */}
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Database size={14} className="text-cyan-400" />
          <span className="text-sm font-semibold text-foreground">Ollama Model Stack</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { model: 'smollm2:1.7b', agent: 'OPERATE' },
            { model: 'qwen2.5:3b', agent: 'CREATE/PUBLISH' },
            { model: 'deepseek-r1:1.5b', agent: 'MONITOR' },
            { model: 'llama3.2:3b', agent: 'BUILD' },
          ].map(({ model, agent }) => (
            <div key={model} className="bg-muted rounded-lg px-3 py-2">
              <div className="font-mono text-xs text-foreground/90">{model}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">{agent}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Critical Rules */}
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle size={14} className="text-red-400" />
          <span className="text-sm font-semibold text-foreground">Critical Operating Rules</span>
        </div>
        <div className="space-y-2">
          {CRITICAL_RULES.map((rule, i) => (
            <div
              key={i}
              className={cn('flex items-start gap-2 rounded-lg border px-3 py-2', rule.bg, rule.border)}
            >
              <span className={cn('mt-0.5 flex-shrink-0', rule.color)}>{rule.icon}</span>
              <p className={cn('text-xs leading-relaxed', rule.color)}>{rule.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Terminal Commands */}
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm font-semibold text-foreground">Quick Commands</span>
        </div>
        <div className="space-y-2">
          {COMMANDS.map((c) => (
            <div key={c.label} className="bg-muted rounded-lg overflow-hidden">
              <div className="px-3 py-1 text-[10px] text-muted-foreground border-b border-border/50">
                {c.label}
              </div>
              <div className="flex items-center gap-2 px-3 py-2">
                <code className="flex-1 text-[11px] font-mono text-foreground/90 break-all">{c.cmd}</code>
                <CopyButton text={c.cmd} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Zep Categories */}
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Database size={14} className="text-emerald-400" />
          <span className="text-sm font-semibold text-foreground">Zep Data Categories</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {ZEP_CATEGORIES.map((cat) => (
            <span
              key={cat}
              className="font-mono text-[11px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full"
            >
              {cat}
            </span>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          All Zep writes must be tagged with one of the above categories.
        </p>
      </div>

      {/* JS Trim Template */}
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-foreground">n8n Safe Trim Template</span>
          <CopyButton text={`const raw = $input.first().json;\nconst trimmed = raw.results.map(item => ({\n  title: item.title,\n  date: item.pubDate,\n  source: item.source_id,\n  summary: item.description ? item.description.slice(0, 300) : ''\n}));\nreturn { json: { articles: trimmed } };`} />
        </div>
        <pre className="text-[11px] font-mono text-foreground/80 bg-muted rounded-lg p-3 overflow-x-auto leading-relaxed">
{`const raw = $input.first().json;
const trimmed = raw.results.map(item => ({
  title: item.title,
  date: item.pubDate,
  source: item.source_id,
  summary: item.description
    ? item.description.slice(0, 300)
    : ''
}));
return { json: { articles: trimmed } };`}
        </pre>
      </div>
    </div>
  );
}
