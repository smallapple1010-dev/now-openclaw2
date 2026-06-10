import * as React from 'react';
import { useState } from 'react';
import { CheckCircle, XCircle, Clock, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PHASES } from '@/data/constants';

type CheckStatus = 'pending' | 'pass' | 'fail';

interface CheckState {
  [phaseId: number]: CheckStatus[];
}

function initState(): CheckState {
  const s: CheckState = {};
  PHASES.forEach((p) => {
    s[p.id] = p.checks.map(() => 'pending');
  });
  return s;
}

export function VerificationTracker() {
  const [checks, setChecks] = useState<CheckState>(initState);
  const [expanded, setExpanded] = useState<number[]>([4, 5, 6]);

  const toggle = (id: number) => {
    setExpanded((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const cycleCheck = (phaseId: number, idx: number) => {
    setChecks((prev) => {
      const phases = { ...prev };
      const arr = [...phases[phaseId]];
      const order: CheckStatus[] = ['pending', 'pass', 'fail'];
      const next = order[(order.indexOf(arr[idx]) + 1) % order.length];
      arr[idx] = next;
      phases[phaseId] = arr;
      return phases;
    });
  };

  const phaseStatus = (phaseId: number) => {
    const arr = checks[phaseId];
    if (arr.every((c) => c === 'pass')) return 'pass';
    if (arr.some((c) => c === 'fail')) return 'fail';
    if (arr.some((c) => c === 'pass')) return 'partial';
    return 'pending';
  };

  const overallPass = PHASES.every((p) => phaseStatus(p.id) === 'pass');
  const totalChecks = PHASES.reduce((a, p) => a + p.checks.length, 0);
  const passedChecks = PHASES.reduce(
    (a, p) => a + checks[p.id].filter((c) => c === 'pass').length,
    0
  );

  return (
    <div className="space-y-3">
      {/* Summary bar */}
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-foreground">
            Stack Verification — v3.0
          </span>
          <span
            className={cn(
              'text-xs font-bold px-2.5 py-1 rounded-full',
              overallPass
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'bg-amber-500/15 text-amber-400'
            )}
          >
            {passedChecks}/{totalChecks} passed
          </span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${(passedChecks / totalChecks) * 100}%` }}
          />
        </div>
        {overallPass && (
          <p className="mt-2 text-xs text-emerald-400 font-medium">
            ✅ BDH Central Dashboard v3.0 installation COMPLETE
          </p>
        )}
      </div>

      {/* Phase list */}
      {PHASES.map((phase) => {
        const status = phaseStatus(phase.id);
        const isExpanded = expanded.includes(phase.id);
        const passCount = checks[phase.id].filter((c) => c === 'pass').length;

        return (
          <div key={phase.id} className="bg-card border border-border rounded-xl overflow-hidden">
            <button
              onClick={() => toggle(phase.id)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors"
            >
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: phase.color }}
              />
              <span className="text-xs font-mono text-muted-foreground w-14 text-left">
                {phase.label}
              </span>
              <span className="text-sm font-medium text-foreground flex-1 text-left">
                {phase.name}
              </span>
              <span className="text-xs text-muted-foreground">
                {passCount}/{phase.checks.length}
              </span>
              {status === 'pass' && <CheckCircle size={14} className="text-emerald-400 flex-shrink-0" />}
              {status === 'fail' && <XCircle size={14} className="text-red-400 flex-shrink-0" />}
              {(status === 'pending' || status === 'partial') && (
                <Clock size={14} className="text-amber-400 flex-shrink-0" />
              )}
              {isExpanded ? (
                <ChevronDown size={14} className="text-muted-foreground" />
              ) : (
                <ChevronRight size={14} className="text-muted-foreground" />
              )}
            </button>

            {isExpanded && (
              <div className="border-t border-border px-4 py-3 space-y-2">
                {phase.checks.map((check, idx) => {
                  const st = checks[phase.id][idx];
                  return (
                    <button
                      key={idx}
                      onClick={() => cycleCheck(phase.id, idx)}
                      className={cn(
                        'w-full flex items-center gap-3 rounded-lg px-3 py-2 text-left transition-all',
                        st === 'pass' && 'bg-emerald-500/10 hover:bg-emerald-500/15',
                        st === 'fail' && 'bg-red-500/10 hover:bg-red-500/15',
                        st === 'pending' && 'bg-muted/50 hover:bg-muted'
                      )}
                    >
                      {st === 'pass' && <CheckCircle size={14} className="text-emerald-400 flex-shrink-0" />}
                      {st === 'fail' && <XCircle size={14} className="text-red-400 flex-shrink-0" />}
                      {st === 'pending' && (
                        <div className="w-3.5 h-3.5 rounded-full border-2 border-muted-foreground/40 flex-shrink-0" />
                      )}
                      <span
                        className={cn(
                          'text-xs font-mono',
                          st === 'pass' && 'text-emerald-400',
                          st === 'fail' && 'text-red-400',
                          st === 'pending' && 'text-muted-foreground'
                        )}
                      >
                        {check}
                      </span>
                    </button>
                  );
                })}
                <p className="text-[10px] text-muted-foreground/60 pt-1">
                  Click any item to cycle: pending → pass → fail
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
