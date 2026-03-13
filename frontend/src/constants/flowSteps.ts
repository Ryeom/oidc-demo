import type { FlowStep } from '../types';

// Provider configuration interface
export interface ProviderFlowConfig {
  name: string; // e.g., "microsoft", "google", "kakao"
  displayName?: string; // e.g., "Microsoft", "Google", "Kakao"
  discoveryUrl?: string;
  jwksUrl?: string;
}

// 동적으로 FlowSteps를 생성하는 함수
export function generateFlowSteps(config: ProviderFlowConfig): FlowStep[] {
  const displayName = config.displayName || config.name.charAt(0).toUpperCase() + config.name.slice(1);

  return [
    // Stage 1: Authorization Request
    {
      id: 'auth-1',
      stage: 1,
      from: 'browser',
      to: 'backend',
      label: `1. "${displayName} 로그인" 클릭`,
      sublabel: 'POST /api/login',
    },
    {
      id: 'auth-2',
      stage: 1,
      from: 'backend',
      to: 'browser',
      label: '2. 302 Redirect to IdP',
      sublabel: 'state 생성 및 세션 저장',
      url: '인증 엔드포인트',
      holdAfter: true,
    },
    {
      id: 'auth-3',
      stage: 1,
      from: 'browser',
      to: 'idp',
      label: '3. 로그인 페이지 접속',
      sublabel: 'GET /oauth/authorize',
    },

    // Stage 2: Code Acquisition & State Validation
    {
      id: 'login-1',
      stage: 2,
      from: 'browser',
      to: 'idp',
      label: '4. 인증 & 동의',
      sublabel: 'ID/PW 입력 → 권한 동의',
    },
    {
      id: 'code-1',
      stage: 2,
      from: 'idp',
      to: 'backend',
      label: '5. 302 Redirect (code + state)',
      sublabel: '?code=AUTH_CODE&state=abc123',
    },
    {
      id: 'code-2',
      stage: 2,
      from: 'backend',
      to: 'backend',
      label: '6. state 검증',
      sublabel: 'CSRF 방지 검증',
      holdAfter: true,
    },

    // Stage 3: Token Exchange (Server to Server)
    {
      id: 'token-1',
      stage: 3,
      from: 'backend',
      to: 'idp',
      label: '7. POST /oauth/token',
      sublabel: 'code → token 교환 요청',
      url: '토큰 엔드포인트',
    },
    {
      id: 'token-2',
      stage: 3,
      from: 'idp',
      to: 'backend',
      label: '8. Token Response',
      sublabel: '{access_token, id_token, refresh_token}',
      holdAfter: true,
    },

    // Stage 4: ID Token Verification & Session
    {
      id: 'discovery-1',
      stage: 4,
      from: 'backend',
      to: 'idp',
      label: '9. Discovery Document 요청',
      sublabel: 'GET /.well-known/openid-configuration',
      url: config.discoveryUrl,
    },
    {
      id: 'discovery-2',
      stage: 4,
      from: 'idp',
      to: 'backend',
      label: '10. Discovery Document 응답',
      sublabel: 'JWKS 엔드포인트 확인',
      url: config.discoveryUrl,
    },
    {
      id: 'jwks-1',
      stage: 4,
      from: 'backend',
      to: 'idp',
      label: '11. 공개키 목록 요청',
      sublabel: 'GET /discovery/keys',
      url: config.jwksUrl,
    },
    {
      id: 'jwks-2',
      stage: 4,
      from: 'idp',
      to: 'backend',
      label: '12. JWKS (공개키 목록)',
      sublabel: '공개키 캐싱 (TTL 설정)',
      url: config.jwksUrl,
    },
    {
      id: 'verify-1',
      stage: 4,
      from: 'backend',
      to: 'backend',
      label: '13. ID Token 검증',
      sublabel: 'Signature, iss, aud, exp 검증',
    },
    {
      id: 'session-1',
      stage: 4,
      from: 'backend',
      to: 'browser',
      label: '14. 302 Redirect to /main',
      sublabel: '세션 생성 및 로그인 완료',
    },
  ];
}

// 기본 FlowSteps (Microsoft 기준, 하위 호환성 유지)
export const FLOW_STEPS: FlowStep[] = generateFlowSteps({
  name: 'microsoft',
  displayName: 'Microsoft',
  discoveryUrl: 'https://login.microsoftonline.com/3b59f0fc-32e1-4c16-b12d-e99f3f2077e2/v2.0/.well-known/openid-configuration',
  jwksUrl: 'https://login.microsoftonline.com/3b59f0fc-32e1-4c16-b12d-e99f3f2077e2/discovery/v2.0/keys',
});

export const PARTICIPANTS = [
  { id: 'browser' as const, label: '브라우저 (사용자)' },
  { id: 'backend' as const, label: '백엔드 (RP)' },
  { id: 'idp' as const, label: 'IdP (인증 제공자)' },
];
