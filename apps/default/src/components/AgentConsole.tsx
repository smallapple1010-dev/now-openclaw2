import * as React from 'react';
import { useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { isToolUIPart } from 'ai';
import type { UIMessage } from 'ai';
import { ulid } from 'ulidx';
import { createConversation, createAgentChat } from '@/lib/agent-chat/v2';
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation';
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message';
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from '@/components/ai-elements/prompt-input';
import { Suggestions, Suggestion } from '@/components/ai-elements/suggestion';
import { ExternalLink } from 'lucide-react';
import { AGENTS } from '@/data/constants';
import { cn } from '@/lib/utils';

type AgentData = (typeof AGENTS)[number];
type Chat = ReturnType<typeof createAgentChat>;

// ── per-agent chat state ─────────────────────────────────────────────────────

interface AgentChatState {
  chat: Chat | null;
  loading: boolean;
  error: string | null;
}

// ── active chat view ─────────────────────────────────────────────────────────

function ActiveChat({ chat, agent }: { chat: Chat; agent: AgentData }) {
  const { messages, status, addToolApprovalResponse } = useChat({ chat, id: chat.id });

  const handleSend = async (text: string) => {
    await chat.sendMessage({ id: ulid(), role: 'user', parts: [{ type: 'text', text }] });
  };

  const hasMessages = messages.length > 0;

  const starters = {
    build: ['Walk me through Phase 4 deployment.', 'Run a full v3.0 verification.', 'Check all agent health status.'],
    create: ['Run the NewsData content curation pipeline.', 'Generate social media captions for today.', 'Check pipeline status.'],
    publish: ['What posts are currently queued in Radaar?', 'Log a completed publication run.', 'What is the current posting schedule?'],
    operate: ['Walk me through the CRM lead ingestion steps.', 'What leads have been ingested recently?', 'Pull weather context for scheduling.'],
    monitor: ['Run the Operational Health Watchdog.', 'Are there any SILENT agent alerts?', 'Pull current exchange rates.'],
  };

  const agentStarters = starters[agent.id as keyof typeof starters] ?? [];

  return (
    <div className="flex flex-col h-full">
      <Conversation>
        <ConversationContent>
          {messages.map((msg) => (
            <Message key={msg.id} from={msg.role}>
              <MessageContent>
                <MessageParts message={msg} onApprove={addToolApprovalResponse} />
              </MessageContent>
            </Message>
          ))}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      {!hasMessages && agentStarters.length > 0 && (
        <Suggestions>
          {agentStarters.map((s) => (
            <Suggestion key={s} suggestion={s} onClick={handleSend} />
          ))}
        </Suggestions>
      )}

      <PromptInput onSubmit={({ text }) => handleSend(text)}>
        <PromptInputTextarea placeholder={`Ask ${agent.name} agent anything...`} />
        <PromptInputFooter>
          <PromptInputSubmit status={status} />
        </PromptInputFooter>
      </PromptInput>
    </div>
  );
}

function MessageParts({
  message,
  onApprove,
}: {
  message: UIMessage;
  onApprove: ReturnType<typeof useChat>['addToolApprovalResponse'];
}) {
  return (
    <>
      {message.parts.map((part, i) => {
        const key = `${message.id}-${i}`;
        if (part.type === 'text') {
          return message.role === 'user' ? (
            <p key={key} className="text-sm">{part.text}</p>
          ) : (
            <MessageResponse key={key}>{part.text}</MessageResponse>
          );
        }
        if (isToolUIPart(part)) {
          return (
            <div key={key} className="text-xs text-muted-foreground italic px-2 py-1 bg-muted rounded">
              🔧 {part.toolName} [{part.state}]
            </div>
          );
        }
        return null;
      })}
    </>
  );
}

// ── connect screen ───────────────────────────────────────────────────────────

function ConnectScreen({
  agent,
  loading,
  error,
  onConnect,
}: {
  agent: AgentData;
  loading: boolean;
  error: string | null;
  onConnect: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-5 p-6">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white shadow-lg"
        style={{ backgroundColor: agent.color }}
      >
        {agent.name[0]}
      </div>
      <div className="text-center">
        <h3 className="text-base font-bold text-foreground mb-1">{agent.name} Agent</h3>
        <p className="text-xs text-muted-foreground mb-0.5 font-semibold">{agent.role}</p>
        <p className="text-sm text-muted-foreground max-w-xs">{agent.description}</p>
        <div className="mt-2 inline-flex items-center gap-1 bg-muted rounded-full px-2.5 py-1 text-[10px] font-mono text-muted-foreground">
          {agent.model}
        </div>
      </div>

      {error && <p className="text-xs text-red-400 text-center max-w-xs">{error}</p>}

      <button
        onClick={onConnect}
        disabled={loading}
        className="px-5 py-2.5 text-white rounded-xl text-sm font-semibold transition-all disabled:opacity-50 flex items-center gap-2 shadow-md hover:brightness-110"
        style={{ backgroundColor: agent.color }}
      >
        {loading ? (
          <>
            <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Connecting...
          </>
        ) : (
          `Connect to ${agent.name}`
        )}
      </button>
    </div>
  );
}

// ── main console ─────────────────────────────────────────────────────────────

export function AgentConsole() {
  const [selectedId, setSelectedId] = useState<string>('build');
  const [chatStates, setChatStates] = useState<Record<string, AgentChatState>>(() =>
    Object.fromEntries(AGENTS.map((a) => [a.id, { chat: null, loading: false, error: null }]))
  );

  const selectedAgent = AGENTS.find((a) => a.id === selectedId)!;
  const state = chatStates[selectedId];

  const handleConnect = async (agentId: string, taskadeAgentId: string) => {
    setChatStates((prev) => ({
      ...prev,
      [agentId]: { ...prev[agentId], loading: true, error: null },
    }));
    try {
      const { conversationId } = await createConversation(taskadeAgentId);
      const chat = createAgentChat(taskadeAgentId, conversationId);
      setChatStates((prev) => ({
        ...prev,
        [agentId]: { chat, loading: false, error: null },
      }));
    } catch {
      setChatStates((prev) => ({
        ...prev,
        [agentId]: { ...prev[agentId], loading: false, error: 'Failed to connect. Please retry.' },
      }));
    }
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Agent selector sidebar */}
      <div className="w-48 flex-shrink-0 border-r border-border flex flex-col">
        <div className="p-3 border-b border-border">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
            Agent Fleet
          </p>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {AGENTS.map((agent) => {
            const agentState = chatStates[agent.id];
            const isConnected = agentState.chat !== null;
            const isSelected = selectedId === agent.id;

            return (
              <button
                key={agent.id}
                onClick={() => setSelectedId(agent.id)}
                className={cn(
                  'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-all',
                  isSelected
                    ? 'bg-accent text-foreground'
                    : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                )}
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
                  style={{ backgroundColor: agent.color }}
                >
                  {agent.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold leading-tight truncate">{agent.name}</div>
                  <div className="text-[10px] text-muted-foreground truncate">{agent.role}</div>
                </div>
                {/* Connection status dot */}
                <div
                  className={cn(
                    'w-1.5 h-1.5 rounded-full flex-shrink-0',
                    isConnected ? 'bg-emerald-400' : 'bg-muted-foreground/30'
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Link to open in Taskade */}
        <div className="p-3 border-t border-border">
          <a
            href={selectedAgent.publicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
          >
            <ExternalLink size={11} />
            Open in Taskade
          </a>
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-hidden">
        {state.chat ? (
          <ActiveChat chat={state.chat} agent={selectedAgent} />
        ) : (
          <ConnectScreen
            agent={selectedAgent}
            loading={state.loading}
            error={state.error}
            onConnect={() => handleConnect(selectedAgent.id, selectedAgent.agentId)}
          />
        )}
      </div>
    </div>
  );
}
