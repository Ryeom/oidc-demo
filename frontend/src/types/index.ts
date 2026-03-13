export type StageNumber = 0 | 1 | 2 | 3 | 4;
export type StageStatus = 'ready' | 'in_progress' | 'hold' | 'completed' | 'error';

// WebSocket: Server → Client
export interface WSMessage {
  type: 'stage_update' | 'error' | 'connected';
  stage: StageNumber;
  status: StageStatus;
  description?: string;
  data?: Record<string, unknown>;
}

// WebSocket: Client → Server
export interface ClientMessage {
  type: 'next' | 'reset' | 'start_login';
  provider?: string;
}

export interface ProviderInfo {
  name: string;
  issuer: string;
}

export interface StageData {
  stage: StageNumber;
  status: StageStatus;
  description: string;
  data: Record<string, unknown> | null;
}

export interface IDTokenClaims {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
}

// Sequence Diagram types
export type Participant = 'browser' | 'backend' | 'idp';

export interface RequestInfo {
  method?: string;
  url: string;
  headers?: Record<string, string>;
  params?: Record<string, unknown>;
  body?: Record<string, unknown>;
}

export interface ResponseInfo {
  status: number;
  headers?: Record<string, string>;
  body?: Record<string, unknown> | string;
}

export interface FlowStep {
  id: string;
  stage: StageNumber;
  from: Participant;
  to: Participant;
  label: string;
  sublabel?: string;
  holdAfter?: boolean;
  request?: RequestInfo;
  response?: ResponseInfo;
  url?: string;
  externalLink?: {
    template: string;
    label: string;
  };
}

export type ArrowVisualState = 'future' | 'past' | 'current' | 'hold';
