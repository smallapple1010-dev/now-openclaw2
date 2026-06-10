import * as React from 'react';
import { useState } from 'react';
import { ChevronRight, Cpu, ListChecks, AlertTriangle, CheckCircle2, Clock, Circle, CircleDot, Ban, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AGENTS, type Strings, type AgentId, type AgentModelInfo, type AgentTask } from '@/data/bdh';

// ─── Status icon & color helpers ──────────────────────────────────────────────

function modelStatusColor(s: AgentModelInfo['status']) {
  if (s === 'online') return 'text-emerald-400';
  if (s === 'degraded') return 'text-amber-400';
  return 'text-red-400';
}

function modelStatusDot(s: AgentModelInfo['status']) {
  if (s === 'online') return 'bg-emerald-400';
  if (s === 'degraded') return 'bg-amber-400 animate-pulse';
  return 'bg-red-400';
}

function taskStatusIcon(s: AgentTask['status']) {
  if (s === 'completed') return <CheckCircle2 size={12} className="text-emerald-400 flex-shrink-0" />;
  if (s === 'in_progress') return <CircleDot size={12} className="text-amber-400 flex-shrink-0" />;
  if (s === 'blocked') return <Ban size={12} className="text-red-400 flex-shrink-0" />;
  return <Circle size={12} className="text-[#94A3B8] flex-shrink-0" />;
}

function priorityBadge(p: AgentTask['priority'], t: Strings) {
  const map: Record<string, { bg: string; text: string; label: string }> = {
    high:   { bg: 'bg-red-50',   text: 'text-red-600',   label: t.high },
    medium: { bg: 'bg-amber-50', text: 'text-amber-600', label: t.medium },
    low:    { bg: 'bg-slate-50', text: 'text-slate-500', label: t.low },
  };
  const style = map[p];
  return (
    <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded', style.bg, style.text)}>
      {style.label}
    </span>
  );
}

// ─── Model Info Card ──────────────────────────────────────────────────────────

function ModelCard({ info, t }: { info: AgentModelInfo; t: Strings }) {
  return (
    <div className="px-4 py-3 border-b border-[#E2E8F0]">
      <div className="flex items-center gap-2 mb-3">
        <Cpu size={13} className="text-[#64748B] flex-shrink-0" />
        <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wide">{t.modelInfo}</span>
        <div className="flex-1" />
        <div className={cn('w-2 h-2 rounded-full', modelStatusDot(info.status))} />
        <span className={cn('text-[10px] font-semibold', modelStatusColor(info.status))}>{t[info.status]}</span>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-[10px] text-[#94A3B8]">{t.provider}</span>
          <span className="text-[11px] font-semibold text-[#1E293B]">{info.provider}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[10px] text-[#94A3B8]">{t.parameters}</span>
          <span className="text-[11px] font-semibold text-[#1E293B] font-mono">{info.parameters}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[10px] text-[#94A3B8]">{t.contextWindow}</span>
          <span className="text-[11px] font-semibold text-[#1E293B] font-mono">{info.contextWindow}</span>
        </div>
      </div>

      <div className="mt-3">
        <span className="text-[10px] text-[#94A3B8] block mb-1.5">{t.strengths}</span>
        <div className="flex flex-wrap gap-1">
          {info.strengths.map((s) => (
            <span key={s} className="text-[9px] bg-[#F1F5F9] text-[#475569] rounded-full px-2 py-0.5 font-medium">
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Task List ────────────────────────────────────────────────────────────────

function TaskList({ tasks, t }: { tasks: AgentTask[]; t: Strings }) {
  const [expanded, setExpanded] = useState(true);

  const counts = {
    total: tasks.length,
    inProgress: tasks.filter((x) => x.status === 'in_progress').length,
    pending: tasks.filter((x) => x.status === 'pending').length,
    blocked: tasks.filter((x) => x.status === 'blocked').length,
    completed: tasks.filter((x) => x.status === 'completed').length,
  };

  return (
    <div>
      {/* Header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-2 px-4 py-3 hover:bg-[#F8FAFC] transition-colors border-b border-[#E2E8F0]"
      >
        <ListChecks size={13} className="text-[#64748B] flex-shrink-0" />
        <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wide">{t.agentTasks}</span>
        <div className="flex-1" />
        <div className="flex items-center gap-1.5">
          {counts.inProgress > 0 && (
            <span className="text-[9px] bg-amber-50 text-amber-600 font-bold rounded-full px-1.5 py-0.5">{counts.inProgress}</span>
          )}
          {counts.blocked > 0 && (
            <span className="text-[9px] bg-red-50 text-red-600 font-bold rounded-full px-1.5 py-0.5">{counts.blocked}</span>
          )}
          <span className="text-[10px] text-[#94A3B8] font-mono">{counts.completed}/{counts.total}</span>
        </div>
        <ChevronRight size={12} className={cn('text-[#94A3B8] transition-transform', expanded && 'rotate-90')} />
      </button>

      {/* Task rows */}
      {expanded && (
        <div className="divide-y divide-[#F1F5F9] max-h-[340px] overflow-y-auto">
          {tasks.map((task) => {
            const isDone = task.status === 'completed';
            const isBlocked = task.status === 'blocked';
            return (
              <div
                key={task.id}
                className={cn(
                  'px-4 py-2.5 flex items-start gap-2.5 hover:bg-[#F8FAFC] transition-colors',
                  isDone && 'opacity-50',
                  isBlocked && 'bg-red-50/30',
                )}
              >
                {isBlocked ? (
                  <AlertTriangle size={12} className="text-red-400 flex-shrink-0 mt-0.5" />
                ) : (
                  taskStatusIcon(task.status)
                )}
                <div className="flex-1 min-w-0">
                  <div className={cn('text-[11px] leading-snug', isDone ? 'text-[#94A3B8] line-through' : 'text-[#1E293B]')}>
                    {task.title}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    {priorityBadge(task.priority, t)}
                    {task.due && (
                      <span className="flex items-center gap-0.5 text-[9px] text-[#94A3B8]">
                        <Clock size={9} />
                        {task.due}
                      </span>
                    )}
                    {isBlocked && (
                      <span className="text-[9px] text-red-400 font-semibold">{t.taskBlocked}</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {expanded && tasks.length === 0 && (
        <div className="px-4 py-6 text-center text-[11px] text-[#94A3B8]">{t.noEntries}</div>
      )}
    </div>
  );
}

// ─── Main Panel ───────────────────────────────────────────────────────────────

interface AgentInfoPanelProps {
  t: Strings;
  open: boolean;
  onToggle: () => void;
  selectedAgentId: AgentId | null;
  onSelectAgent: (id: AgentId) => void;
}

export function AgentInfoPanel({ t, open, onToggle, selectedAgentId, onSelectAgent }: AgentInfoPanelProps) {
  const agent = selectedAgentId ? AGENTS.find((a) => a.id === selectedAgentId) ?? null : null;

  return (
    <>
      {/* Toggle button — always visible */}
      <button
        onClick={onToggle}
        title={t.agentInfo}
        className={cn(
          'flex-shrink-0 w-8 h-8 flex items-center justify-center transition-all',
          'border-l border-[#E2E8F0] bg-white hover:bg-[#F1F5F9] text-[#94A3B8] hover:text-[#475569]',
          open && 'bg-[#F1F5F9] text-[#475569]',
        )}
      >
        <ChevronRight size={14} className={cn('transition-transform', open && 'rotate-180')} />
      </button>

      {/* Panel */}
      <div
        className={cn(
          'flex-shrink-0 border-l border-[#E2E8F0] bg-white flex flex-col overflow-hidden transition-all duration-200',
          open ? 'w-64' : 'w-0',
        )}
      >
        {/* Agent selector pills */}
        <div className="px-3 py-3 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-1.5 flex-wrap">
            {AGENTS.map((a) => {
              const isActive = selectedAgentId === a.id;
              const hasIssues = a.tasks.some((t) => t.status === 'blocked');
              return (
                <button
                  key={a.id}
                  onClick={() => onSelectAgent(a.id)}
                  title={`${a.name} — ${a.modelInfo.name} ${a.modelInfo.parameters}`}
                  className={cn(
                    'relative flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold transition-all',
                    isActive
                      ? 'text-white shadow-sm'
                      : 'text-[#64748B] hover:text-[#334155] bg-[#F1F5F9] hover:bg-[#E2E8F0]',
                  )}
                  style={isActive ? { backgroundColor: a.color } : undefined}
                >
                  {a.name}
                  {hasIssues && !isActive && (
                    <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-red-400" />
                  )}
                  {isActive && a.modelInfo.status !== 'online' && (
                    <Zap size={9} className="text-white/80" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        {agent ? (
          <div className="flex-1 overflow-y-auto">
            <ModelCard info={agent.modelInfo} t={t} />
            <TaskList tasks={[...agent.tasks]} t={t} />
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-4">
            <p className="text-[11px] text-[#94A3B8] text-center leading-relaxed">{t.noActiveAgent}</p>
          </div>
        )}

        {/* Footer stats */}
        {agent && (
          <div className="flex-shrink-0 px-3 py-2 border-t border-[#E2E8F0] flex items-center justify-between">
            <span className="text-[9px] text-[#94A3B8] font-mono">{agent.model}</span>
            <div className="flex items-center gap-1.5">
              <div className={cn('w-1.5 h-1.5 rounded-full', modelStatusDot(agent.modelInfo.status))} />
              <span className="text-[9px] text-[#64748B]">{agent.role.split('&')[0].trim()}</span>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
