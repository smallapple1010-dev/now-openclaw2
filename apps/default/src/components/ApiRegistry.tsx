import * as React from 'react';
import { useState } from 'react';
import { CheckCircle, Circle, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

const APIS = [
  {
    id: 'newsdata',
    name: 'NewsData.io',
    tier: 'Free — 200 req/day',
    agent: 'CREATE',
    agentColor: 'text-emerald-400',
    use: 'Daily content curation feed',
    needsKey: true,
    placeholder: 'NEWSDATA_API_KEY',
    url: 'https://newsdata.io',
  },
  {
    id: 'openmeteo',
    name: 'Open-Meteo',
    tier: 'Free — No key required',
    agent: 'OPERATE',
    agentColor: 'text-amber-400',
    use: 'Geographic weather scheduling context',
    needsKey: false,
    placeholder: '',
    url: 'https://open-meteo.com',
  },
  {
    id: 'exchangerate',
    name: 'Exchangerate.host',
    tier: 'Free tier',
    agent: 'MONITOR',
    agentColor: 'text-red-400',
    use: 'Real-time currency indexing',
    needsKey: false,
    placeholder: '',
    url: 'https://exchangerate.host',
  },
  {
    id: 'restcountries',
    name: 'REST Countries',
    tier: 'Free — No key required',
    agent: 'MONITOR',
    agentColor: 'text-red-400',
    use: 'Localization and timezone lookups',
    needsKey: false,
    placeholder: '',
    url: 'https://restcountries.com',
  },
  {
    id: 'taskade',
    name: 'Taskade API',
    tier: 'Existing Account',
    agent: 'ALL',
    agentColor: 'text-primary',
    use: 'Global logging and operational visualization',
    needsKey: true,
    placeholder: 'TASKADE_API_KEY',
    url: 'https://taskade.com',
  },
  {
    id: 'fusebase',
    name: 'Fusebase API',
    tier: 'Existing Account',
    agent: 'OPERATE',
    agentColor: 'text-amber-400',
    use: 'CRM contact ingestion and SOP retrieval',
    needsKey: true,
    placeholder: 'FUSEBASE_API_KEY',
    url: 'https://fusebase.com',
  },
  {
    id: 'radaar',
    name: 'Radaar API',
    tier: 'Existing Account',
    agent: 'PUBLISH',
    agentColor: 'text-blue-400',
    use: 'Cross-brand marketing publication pipelines',
    needsKey: true,
    placeholder: 'RADAAR_API_KEY',
    url: 'https://radaar.io',
  },
];

export function ApiRegistry() {
  const [configured, setConfigured] = useState<Set<string>>(new Set());

  const toggle = (id: string) => {
    setConfigured((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const configuredCount = configured.size;

  return (
    <div className="space-y-3">
      <div className="bg-card border border-border rounded-xl p-4 flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">API Credentials Registry</span>
        <span
          className={cn(
            'text-xs font-bold px-2.5 py-1 rounded-full',
            configuredCount === APIS.length
              ? 'bg-emerald-500/15 text-emerald-400'
              : 'bg-muted text-muted-foreground'
          )}
        >
          {configuredCount}/{APIS.length} registered
        </span>
      </div>

      {APIS.map((api, i) => {
        const isConfigured = configured.has(api.id);
        return (
          <div
            key={api.id}
            className={cn(
              'bg-card border rounded-xl p-4 transition-all duration-200',
              isConfigured ? 'border-emerald-500/30' : 'border-border'
            )}
          >
            <div className="flex items-start gap-3">
              <span className="text-xs text-muted-foreground/60 font-mono w-5 flex-shrink-0 mt-0.5">
                {i + 1}.
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">{api.name}</span>
                    <a
                      href={api.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground/50 hover:text-primary transition-colors"
                    >
                      <ExternalLink size={11} />
                    </a>
                  </div>
                  <button
                    onClick={() => toggle(api.id)}
                    className={cn(
                      'flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg transition-all',
                      isConfigured
                        ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    )}
                  >
                    {isConfigured ? (
                      <>
                        <CheckCircle size={11} />
                        Configured
                      </>
                    ) : (
                      <>
                        <Circle size={11} />
                        Mark Done
                      </>
                    )}
                  </button>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className={api.agentColor + ' font-semibold'}>{api.agent}</span>
                  <span className="text-muted-foreground/40">·</span>
                  <span>{api.tier}</span>
                </div>
                <p className="text-xs text-muted-foreground/80 mt-1">{api.use}</p>
                {api.needsKey && (
                  <div className="mt-2 bg-muted/50 rounded-lg px-3 py-1.5 font-mono text-[11px] text-muted-foreground/70">
                    [{api.placeholder}]
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
