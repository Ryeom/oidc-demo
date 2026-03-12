import { useEffect, useRef, useCallback } from 'react';
import { useFlowStore } from '../store/useFlowStore';
import type { ClientMessage, WSMessage, ProviderInfo } from '../types';

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const setConnected = useFlowStore((s) => s.setConnected);
  const setProviders = useFlowStore((s) => s.setProviders);
  const handleStageUpdate = useFlowStore((s) => s.handleStageUpdate);
  const reset = useFlowStore((s) => s.reset);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);

    ws.onmessage = (event) => {
      const msg: WSMessage = JSON.parse(event.data);
      switch (msg.type) {
        case 'connected':
          if (msg.data?.providers) {
            setProviders(msg.data.providers as ProviderInfo[]);
          }
          break;
        case 'stage_update':
          handleStageUpdate(msg);
          // Stage 1: open IdP auth URL in a popup
          if (msg.stage === 1 && msg.data?.auth_url) {
            const authUrl = msg.data.auth_url as string;
            window.open(authUrl, '_blank', 'width=500,height=700,popup=yes');
          }
          break;
        case 'error':
          console.error('Server error:', msg);
          break;
      }
    };

    return () => {
      ws.close();
    };
  }, [setConnected, setProviders, handleStageUpdate]);

  const send = useCallback((msg: ClientMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  const startLogin = useCallback(
    (provider: string) => send({ type: 'start_login', provider }),
    [send],
  );
  const sendNext = useCallback(() => send({ type: 'next' }), [send]);
  const sendReset = useCallback(() => {
    send({ type: 'reset' });
    reset();
  }, [send, reset]);

  return { startLogin, sendNext, sendReset };
}
