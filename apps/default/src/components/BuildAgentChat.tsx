import * as React from 'react';
import { useState, useRef, useEffect } from 'react';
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
import { PromptInput, PromptInputTextarea, PromptInputFooter, PromptInputSubmit } from '@/components/ai-elements/prompt-input';
import { Suggestions, Suggestion } from '@/components/ai-elements/suggestion';
import { AGENT_ID } from '@/data/constants';

type Chat = ReturnType<typeof createAgentChat>;

function ActiveChat({ chat }: { chat: Chat }) {
  const { messages, status, addToolApprovalResponse } = useChat({ chat, id: chat.id });

  const handleSend = async (text: string) => {
    await chat.sendMessage({
      id: ulid(),
      role: 'user',
      parts: [{ type: 'text', text }],
    });
  };

  const hasMessages = messages.length > 0;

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

      {!hasMessages && (
        <Suggestions>
          <Suggestion suggestion="Walk me through Phase 4 — Zep Memory Engine deployment." onClick={handleSend} />
          <Suggestion suggestion="Run a full v3.0 stack verification checklist." onClick={handleSend} />
          <Suggestion suggestion="Check health status of all five agents." onClick={handleSend} />
        </Suggestions>
      )}

      <PromptInput onSubmit={({ text }) => handleSend(text)}>
        <PromptInputTextarea placeholder="Ask BUILD agent anything about the v3.0 stack..." />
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
            <div key={key} className="text-xs text-muted-foreground italic">
              Tool: {part.toolName} [{part.state}]
            </div>
          );
        }
        return null;
      })}
    </>
  );
}

export function BuildAgentChat() {
  const [chat, setChat] = useState<Chat | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartChat = async () => {
    try {
      setLoading(true);
      setError(null);
      const { conversationId } = await createConversation(AGENT_ID);
      setChat(createAgentChat(AGENT_ID, conversationId));
    } catch (e) {
      setError('Failed to connect to BUILD agent. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-6">
        <p className="text-sm text-red-400 text-center">{error}</p>
        <button
          onClick={handleStartChat}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!chat) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-5 p-6">
        <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center">
          <span className="text-2xl font-bold text-indigo-400">B</span>
        </div>
        <div className="text-center">
          <h3 className="text-base font-bold text-foreground mb-1">BUILD Agent</h3>
          <p className="text-sm text-muted-foreground max-w-xs">
            Master orchestrator for BDH Central Dashboard v3.0 — Phases 4 through Final Verification.
          </p>
        </div>
        <button
          onClick={handleStartChat}
          disabled={loading}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition-all disabled:opacity-50 flex items-center gap-2"
        >
          {loading ? (
            <>
              <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Connecting...
            </>
          ) : (
            '🏗️ Connect to BUILD Agent'
          )}
        </button>
      </div>
    );
  }

  return <ActiveChat chat={chat} />;
}
