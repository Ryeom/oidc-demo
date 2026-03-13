import type { FlowStep } from '../types';

// Flow Index 타입 정의
export interface FlowInfo {
  id: string;
  name: string;
  description: string;
  file: string;
}

export interface FlowIndex {
  flows: FlowInfo[];
}

// JSON Flow Configuration 타입 정의
export interface FlowConfig {
  flowName: string;
  description: string;
  participants: Array<{
    id: string;
    label: string;
  }>;
  steps: Array<{
    id: string;
    stage: number;
    from: string;
    to: string;
    label: string;
    sublabel?: string;
    holdAfter?: boolean;
    externalLink?: {
      template: string;
      label: string;
    };
    tooltip?: {
      type: string;
      stepId: string;
    };
  }>;
  stageSeparators?: number[];
  variables?: Record<string, string>;
}

// 변수 치환 컨텍스트
export interface FlowVariables {
  provider?: string;
  issuer?: string;
  jwks_uri?: string;
  [key: string]: string | undefined;
}

/**
 * 템플릿 문자열에서 변수를 치환합니다
 * 예: "{provider} 로그인" -> "Microsoft 로그인"
 */
function replaceVariables(template: string, variables: FlowVariables): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    return variables[key] || match;
  });
}

/**
 * JSON 플로우 설정을 FlowStep 배열로 변환합니다
 */
export function loadFlowFromConfig(
  config: FlowConfig,
  variables: FlowVariables
): FlowStep[] {
  return config.steps.map((step) => {
    const flowStep: FlowStep = {
      id: step.id,
      stage: step.stage as any,
      from: step.from as any,
      to: step.to as any,
      label: replaceVariables(step.label, variables),
      sublabel: step.sublabel ? replaceVariables(step.sublabel, variables) : undefined,
      holdAfter: step.holdAfter,
    };

    // externalLink 처리 (Discovery, JWKS URL 등)
    if (step.externalLink) {
      const url = replaceVariables(step.externalLink.template, variables);
      // URL이 유효한 경우에만 추가 (변수가 치환되지 않은 경우 제외)
      if (url && !url.includes('{') && !url.includes('}')) {
        flowStep.url = url;
      }
    }

    return flowStep;
  });
}

/**
 * 사용 가능한 플로우 목록을 가져옵니다
 */
export async function fetchFlowList(): Promise<FlowInfo[]> {
  const response = await fetch('/flows/index.json');
  if (!response.ok) {
    throw new Error('Failed to load flow index');
  }
  const index: FlowIndex = await response.json();
  return index.flows;
}

/**
 * JSON 파일을 fetch하고 FlowConfig로 파싱합니다
 */
export async function fetchFlowConfig(flowId: string = 'oidc-standard'): Promise<FlowConfig> {
  const response = await fetch(`/flows/${flowId}.json`);
  if (!response.ok) {
    throw new Error(`Failed to load flow config: ${flowId}`);
  }
  return response.json();
}

/**
 * Provider 정보를 기반으로 변수 컨텍스트를 생성합니다
 */
export function createFlowVariables(
  providerName: string,
  issuer?: string
): FlowVariables {
  const displayName = providerName.charAt(0).toUpperCase() + providerName.slice(1);

  const variables: FlowVariables = {
    provider: displayName,
    issuer: issuer,
  };

  // issuer가 있으면 jwks_uri 자동 생성
  if (issuer) {
    // Microsoft Azure AD의 경우
    if (issuer.includes('login.microsoftonline.com')) {
      const tenantMatch = issuer.match(/login\.microsoftonline\.com\/([^\/]+)/);
      if (tenantMatch) {
        const tenant = tenantMatch[1];
        variables.jwks_uri = `https://login.microsoftonline.com/${tenant}/discovery/v2.0/keys`;
      }
    }
    // Google의 경우
    else if (issuer.includes('accounts.google.com')) {
      variables.jwks_uri = 'https://www.googleapis.com/oauth2/v3/certs';
    }
    // 일반적인 경우 (표준 OIDC)
    else {
      // Discovery document에서 가져온 jwks_uri를 사용해야 함
      // 여기서는 기본값으로 표준 경로 사용
      variables.jwks_uri = `${issuer}/.well-known/jwks.json`;
    }
  }

  return variables;
}
