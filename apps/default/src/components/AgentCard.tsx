import * as React from 'react';
import { cn } from '@/lib/utils';

interface Agent {
  id: string;
  name: string;
  color: string;
  bg: string;
  border: string;
  text: string;
  model: string;
  role: string;
  description: string;
  projectId: string;
}

interface AgentCardProps {
  agent: Agent;
  isSelected: boolean;
  onClick: () => void;
}

export function AgentCard({ agent, isSelected, onClick }: AgentCardProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left rounded-xl border p-4 transition-all duration-200',
        'hover:scale-[1.02] hover:shadow-lg',
        isSelected
          ? cn(agent.bg, agent.border, 'border shadow-md')
          : 'bg-card border-border hover:border-muted-foreground/30'
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
          style={{ backgroundColor: agent.color }}
        >
          {agent.name[0]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={cn('text-sm font-bold', isSelected ? agent.text : 'text-foreground')}>
              {agent.name}
            </span>
            <span className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-mono">
              {agent.model}
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{agent.description}</p>
        </div>
      </div>
    </button>
  );
}
