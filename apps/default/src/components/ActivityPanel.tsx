import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, ChevronDown, ChevronRight, Clock, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AGENTS, AgentId } from '@/data/bdh';
import type { Strings } from '@/data/bdh';
import axios from 'axios';

interface LogEntry {
  id: string;
  text: string;
  timestamp: string;
  status?: string;
}

interface AgentData {
  agentId: AgentId;
  lastAction: string;
  lastTs: string;
  logs: LogEntry[];
  loading: boolean;
  error?: string;
}

function parseNodes(nodes: any[]): LogEntry[] {
  return nodes
    .filter((n) => n.fieldValues?.['/text'])
    .slice(0, 10)
    .map((n) => ({
      id: n.id,
      text: n.fieldValues['/text'] ?? '',
      timestamp: n.fieldValues['/attributes/@mnts'] ?? n.fieldValues['/attributes/@pbts'] ?? '',
      status: n.fieldValues['/attributes/@mnstatus'] ?? n.fieldValues['/attributes/@pbstatus'] ?? '',
    }));
}

function statusBadge(status: string) {
  if (/pass|done|published/i.test(status)) return 'bg-emerald-100 text-emerald-700';
  if (/fail/i.test(status)) return 'bg-red-100 text-red-700';
  if (/warn/i.test(status)) return 'bg-amber-100 text-amber-700';
  if (/queue|sched/i.test(status)) return 'bg-blue-100 text-blue-700';
  return 'bg-[#F1F5F9] text-[#64748B]';
}

function formatTs(ts: string) {
  if (!ts) return '—';
  try {
    return new Date(ts).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return ts; }
}

function AgentActivityCard({ data, t, onRefresh }: { data: AgentData; t: Strings; onRefresh: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const agent = AGENTS.find((a) => a.id === data.agentId)!;

  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3" style={{ borderLeft: `4px solid ${agent.color}` }}>
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
          style={{ backgroundColor: agent.color }}>
          {agent.name[0]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold" style={{ color: agent.color }}>{agent.name}</span>
            <span className="text-[10px] text-[#94A3B8] font-mono">{agent.model}</span>
          </div>
          <div className="text-[11px] text-[#64748B]">{agent.role}</div>
        </div>
        <button onClick={onRefresh}
          className={cn('p-1.5 rounded-lg text-[#94A3B8] hover:text-[#475569] hover:bg-[#F1F5F9] transition-colors', data.loading && 'animate-spin')}>
          <RefreshCw size={13} />
        </button>
      </div>

      {/* Last action */}
      <div className="px-4 py-2.5 border-t border-[#F1F5F9]">
        <div className="text-[10px] text-[#94A3B8] font-medium uppercase tracking-wide mb-1">{t.lastAction}</div>
        {data.loading ? (
          <div className="h-4 bg-[#F1F5F9] rounded animate-pulse w-3/4" />
        ) : (
          <div className="flex items-start gap-2">
            <div className="text-[12px] text-[#334155] flex-1 leading-snug">{data.lastAction || t.noEntries}</div>
            {data.lastTs && (
              <span className="text-[10px] text-[#94A3B8] flex-shrink-0 flex items-center gap-0.5">
                <Clock size={9} />{formatTs(data.lastTs)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Expandable log */}
      <div className="border-t border-[#F1F5F9]">
        <button onClick={() => setExpanded((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-2 text-[11px] font-semibold text-[#64748B] hover:bg-[#F8FAFC] transition-colors">
          <span className="flex items-center gap-1"><Activity size={11} />{t.apiLog} ({data.logs.length})</span>
          {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        </button>
        {expanded && (
          <div className="px-4 pb-3 space-y-1.5 max-h-48 overflow-y-auto">
            {data.logs.length === 0 && <p className="text-[11px] text-[#94A3B8]">{t.noEntries}</p>}
            {data.logs.map((log) => (
              <div key={log.id} className="flex items-start gap-2 text-[11px]">
                {log.status && (
                  <span className={cn('flex-shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px]', statusBadge(log.status))}>
                    {log.status.split('-').pop()}
                  </span>
                )}
                <span className="text-[#334155] flex-1 leading-snug">{log.text}</span>
                {log.timestamp && (
                  <span className="text-[#94A3B8] flex-shrink-0">{formatTs(log.timestamp)}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface ActivityPanelProps { t: Strings }

export function ActivityPanel({ t }: ActivityPanelProps) {
  const [agentData, setAgentData] = useState<Record<AgentId, AgentData>>(
    () => Object.fromEntries(AGENTS.map((a) => [a.id, {
      agentId: a.id as AgentId, lastAction: '', lastTs: '', logs: [], loading: false,
    }])) as Record<AgentId, AgentData>
  );

  const fetchAgent = useCallback(async (agentId: AgentId) => {
    const agent = AGENTS.find((a) => a.id === agentId)!;
    setAgentData((prev) => ({ ...prev, [agentId]: { ...prev[agentId], loading: true } }));
    try {
      const res = await axios.get(`/api/taskade/projects/${agent.projectId}/nodes`);
      const nodes = res.data?.payload?.nodes ?? [];
      const logs = parseNodes(nodes);
      const first = logs[0];
      setAgentData((prev) => ({
        ...prev,
        [agentId]: { ...prev[agentId], loading: false, logs, lastAction: first?.text ?? '', lastTs: first?.timestamp ?? '' },
      }));
    } catch {
      setAgentData((prev) => ({ ...prev, [agentId]: { ...prev[agentId], loading: false, error: 'fetch failed' } }));
    }
  }, []);

  const fetchAll = useCallback(() => {
    AGENTS.forEach((a) => fetchAgent(a.id as AgentId));
  }, [fetchAgent]);

  useEffect(() => {
    fetchAll();
    const timer = setInterval(fetchAll, 60000);
    return () => clearInterval(timer);
  }, [fetchAll]);

  // Global feed: merge all logs, sort by timestamp, take 20
  const allLogs = Object.values(agentData)
    .flatMap((d) => d.logs.map((l) => ({ ...l, agentId: d.agentId })))
    .sort((a, b) => (b.timestamp > a.timestamp ? 1 : -1))
    .slice(0, 20);

  return (
    <div className="p-5 space-y-5" style={{ background: '#F8FAFC', minHeight: '100%' }}>
      {/* Global feed */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#F1F5F9]">
          <span className="text-sm font-bold text-[#1E293B] flex items-center gap-2">
            <Activity size={14} className="text-[#534AB7]" />{t.allActivity}
          </span>
          <button onClick={fetchAll} className="text-[11px] text-[#534AB7] hover:underline flex items-center gap-1">
            <RefreshCw size={11} />{t.refresh}
          </button>
        </div>
        <div className="divide-y divide-[#F1F5F9] max-h-56 overflow-y-auto">
          {allLogs.length === 0 && (
            <p className="text-[12px] text-[#94A3B8] px-4 py-3">{t.loading}</p>
          )}
          {allLogs.map((entry, i) => {
            const agent = AGENTS.find((a) => a.id === entry.agentId)!;
            return (
              <div key={entry.id + i} className="flex items-center gap-3 px-4 py-2.5">
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0"
                  style={{ backgroundColor: agent.color }}>{agent.name[0]}</div>
                <span className="text-[12px] text-[#334155] flex-1 leading-snug">{entry.text}</span>
                <span className="text-[10px] text-[#94A3B8] flex-shrink-0">{formatTs(entry.timestamp)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Agent grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {AGENTS.map((agent) => (
          <AgentActivityCard
            key={agent.id}
            data={agentData[agent.id as AgentId]}
            t={t}
            onRefresh={() => fetchAgent(agent.id as AgentId)}
          />
        ))}
      </div>
    </div>
  );
}
