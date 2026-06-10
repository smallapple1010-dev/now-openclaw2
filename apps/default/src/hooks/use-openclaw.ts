import { useEffect, useRef, useState, useCallback } from 'react';

export type ConnStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  agentName?: string;
  agentColor?: string;
  streaming?: boolean;
  timestamp: number;
  attachments?: string[];
}

interface UseOpenClawOptions {
  subdomain: string;
  token: string;
  enabled: boolean;
}

export function useOpenClaw({ subdomain, token, enabled }: UseOpenClawOptions) {
  const [status, setStatus] = useState<ConnStatus>('disconnected');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const streamIdRef = useRef<string | null>(null);
  // Keep enabled in a ref so onclose/reconnect closures always see the current value
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const connect = useCallback(async () => {
    if (!enabledRef.current || !subdomain || !token) return;
    setStatus('connecting');

    try {
      const wsUrl = `wss://${subdomain}:8443/ws?token=${encodeURIComponent(token)}`;
      const ws = new WebSocket(wsUrl, ['vbdh-control.4']);
      wsRef.current = ws;

      ws.onopen = () => {
        if (ws.protocol && ws.protocol !== 'vbdh-control.4') {
          console.warn('[ws] unexpected protocol negotiated:', ws.protocol);
        }
        setStatus('connected');
      };

      ws.onmessage = (evt) => {
        try {
          const data = JSON.parse(evt.data as string);
          if (data.type === 'stream_start') {
            const id = data.id ?? crypto.randomUUID();
            streamIdRef.current = id;
            setMessages((prev) => [...prev, {
              id, role: 'agent', content: '',
              agentName: data.agent, agentColor: data.color,
              streaming: true, timestamp: Date.now(),
            }]);
          } else if (data.type === 'stream_chunk' && streamIdRef.current) {
            setMessages((prev) => prev.map((m) =>
              m.id === streamIdRef.current ? { ...m, content: m.content + (data.text ?? '') } : m
            ));
          } else if (data.type === 'stream_end') {
            setMessages((prev) => prev.map((m) =>
              m.id === streamIdRef.current ? { ...m, streaming: false } : m
            ));
            streamIdRef.current = null;
          } else if (data.type === 'message') {
            setMessages((prev) => [...prev, {
              id: data.id ?? crypto.randomUUID(),
              role: 'agent', content: data.content ?? '',
              agentName: data.agent, agentColor: data.color,
              streaming: false, timestamp: Date.now(),
            }]);
          }
        } catch (_) {}
      };

      ws.onerror = () => setStatus('error');
      ws.onclose = () => {
        setStatus('disconnected');
        if (enabledRef.current) {
          reconnectRef.current = setTimeout(connect, 5000);
        }
      };
    } catch (_) {
      setStatus('error');
      if (enabledRef.current) {
        reconnectRef.current = setTimeout(connect, 5000);
      }
    }
  // baseUrl is derived from subdomain — only depend on the source values
  }, [subdomain, token]);

  // Connect on mount and when enabled toggles. connect's identity is stable
  // (it depends only on subdomain + token, not on derived values).
  useEffect(() => {
    if (!enabled) {
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
      wsRef.current?.close();
      setStatus('disconnected');
      return;
    }
    connect();
    return () => {
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
      wsRef.current?.close();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  const sendMessage = useCallback((text: string, files?: File[]) => {
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(), role: 'user', content: text,
      timestamp: Date.now(), attachments: files?.map((f) => f.name),
    };
    setMessages((prev) => [...prev, userMsg]);

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'message', content: text }));
    }
  }, []);

  const clearMessages = useCallback(() => setMessages([]), []);

  return { status, messages, sendMessage, clearMessages };
}
