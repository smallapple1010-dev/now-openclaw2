import * as React from 'react';
import { ArrowRight, Clock, Zap, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PIPELINES, AGENTS } from '@/data/constants';

function scheduleIcon(schedule: string) {
  if (schedule.includes('Webhook')) return <Globe size={11} />;
  if (schedule.includes('08:00')) return <Clock size={11} />;
  return <Clock size={11} />;
}

export function PipelineView() {
  return (
    <div className="space-y-4">
      {PIPELINES.map((pipeline) => {
        const agent = AGENTS.find((a) => a.name === pipeline.agent);
        return (
          <div key={pipeline.id} className="bg-card border border-border rounded-xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <div>
                <h3 className="text-sm font-semibold text-foreground">{pipeline.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    {scheduleIcon(pipeline.schedule)}
                    {pipeline.schedule}
                  </span>
                  <span className="text-muted-foreground/40">·</span>
                  <span
                    className={cn('text-xs font-semibold', agent?.text)}
                  >
                    {pipeline.agent}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-xs text-amber-400 font-medium">PENDING</span>
              </div>
            </div>

            {/* Step flow */}
            <div className="px-5 py-4">
              <div className="flex items-center gap-1 flex-wrap">
                {pipeline.steps.map((step, i) => (
                  <React.Fragment key={step}>
                    <div
                      className={cn(
                        'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium',
                        i === 0
                          ? 'bg-primary/15 text-primary border border-primary/30'
                          : i === pipeline.steps.length - 1
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-muted text-muted-foreground border border-border'
                      )}
                    >
                      {i === 0 && <Zap size={10} />}
                      {step}
                    </div>
                    {i < pipeline.steps.length - 1 && (
                      <ArrowRight size={12} className="text-muted-foreground/40 flex-shrink-0" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
