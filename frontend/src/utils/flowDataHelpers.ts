import type { StageData, StageNumber } from '../types';

// Extract actual request/response data from stage history for each arrow
export function getArrowTooltipData(
  stepId: string,
  stage: StageNumber,
  stageHistory: Map<StageNumber, StageData>
): { request?: any; response?: any } | null {
  const stageData = stageHistory.get(stage);
  if (!stageData?.data) return null;

  const data = stageData.data;

  // Check if data already contains request/response (from backend)
  if (data.request || data.response) {
    return {
      request: data.request as any,
      response: data.response as any,
    };
  }

  // Map step ID to actual data from the flow
  switch (stepId) {
    case 'auth-1': // 로그인 요청
      return {
        request: {
          method: 'POST',
          url: '/api/login',
          body: { provider: data.provider || 'microsoft' },
        },
        response: {
          status: 200,
          body: { message: 'Starting OIDC flow' },
        },
      };

    case 'auth-2': // 인증 URL 생성
      return {
        request: null,
        response: {
          status: 200,
          body: {
            auth_url: data.auth_url,
            state: data.state,
            nonce: data.nonce,
          },
        },
      };

    case 'auth-3': // 인증 요청
      return {
        request: {
          method: 'GET',
          url: '/authorize',
          params: {
            client_id: typeof data.client_id === 'string' && data.client_id.length > 30
              ? data.client_id.substring(0, 30) + '...'
              : data.client_id,
            redirect_uri: 'http://localhost:8080/api/callback',
            response_type: data.response_type,
            scope: data.scope,
            state: typeof data.state === 'string' && data.state.length > 30
              ? data.state.substring(0, 30) + '...'
              : data.state,
            nonce: typeof data.nonce === 'string' && data.nonce.length > 30
              ? data.nonce.substring(0, 30) + '...'
              : data.nonce,
          },
        },
        response: {
          status: 302,
          headers: { Location: 'Login page' },
        },
      };

    case 'login-1': // Microsoft 로그인
      return {
        request: {
          method: 'POST',
          url: '/login',
          body: {
            username: '사용자 이메일',
            password: '****',
            consent: 'granted',
          },
        },
        response: {
          status: 200,
          body: { message: 'Login successful, redirecting...' },
        },
      };

    case 'code-1': // 리다이렉트 + 코드 (IdP → Browser)
      return {
        request: null,
        response: {
          status: 302,
          headers: {
            Location: `/callback?code=${typeof data.code === 'string' ? data.code.substring(0, 20) : 'AUTH_CODE'}&state=${data.state || 'abc123'}`,
          },
        },
      };

    case 'code-2': // code + state 전달 (Browser → Backend)
      return {
        request: {
          method: 'GET',
          url: '/api/callback',
          params: {
            code: typeof data.code === 'string' ? data.code.substring(0, 20) + '...' : 'AUTH_CODE',
            state: data.state || 'abc123',
          },
        },
        response: {
          status: 200,
          body: { message: 'State validated, proceeding...' },
        },
      };

    case 'token-1': // 코드→토큰 교환
      return {
        request: {
          method: 'POST',
          url: '/token',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: {
            grant_type: 'authorization_code',
            code: '****',
            client_id: '****',
            client_secret: '****',
          },
        },
      };

    case 'token-2': // 토큰 발급
      return {
        response: {
          status: 200,
          body: {
            access_token: data.access_token ? '****' : undefined,
            id_token: data.id_token ? '****' : undefined,
            token_type: data.token_type,
            expires_in: data.expires_in,
          },
        },
      };

    case 'discovery-1': // Discovery Document 요청
      return {
        request: {
          method: 'GET',
          url: '/.well-known/openid-configuration',
        },
      };

    case 'discovery-2': // Discovery Document 응답
      return {
        response: {
          status: 200,
          body: {
            issuer: data.issuer || 'https://login.microsoftonline.com/...',
            authorization_endpoint: '/oauth/authorize',
            token_endpoint: '/oauth/token',
            jwks_uri: '/.well-known/jwks.json',
            userinfo_endpoint: '/userinfo',
          },
        },
      };

    case 'jwks-1': // JWKS 요청
      return {
        request: {
          method: 'GET',
          url: '/.well-known/jwks.json',
        },
      };

    case 'jwks-2': // JWKS 응답
      return {
        response: {
          status: 200,
          body: {
            keys: [
              {
                kid: 'key-id-1',
                kty: 'RSA',
                use: 'sig',
                alg: 'RS256',
                n: 'public-key-modulus...',
                e: 'AQAB',
              },
            ],
          },
        },
      };

    case 'verify-1': // ID Token 검증
      return {
        request: null,
        response: {
          status: 'internal',
          body: {
            '1. 서명 검증 (signature_valid)': {
              result: '✅ 유효함',
              description: 'JWKS 공개키로 JWT 서명 검증'
            },
            '2. 발급자 확인 (iss_match)': {
              result: '✅ 일치',
              description: 'token의 iss가 IdP URL과 일치하는지 확인'
            },
            '3. 대상자 확인 (aud_match)': {
              result: '✅ 일치',
              description: 'token의 aud가 우리 client_id와 일치하는지 확인'
            },
            '4. 만료시간 검증 (exp_valid)': {
              result: '✅ 유효함',
              description: 'token이 만료되지 않았는지 확인'
            },
            '5. at_hash 검증': {
              result: '✅ 일치',
              description: 'access_token의 해시값이 id_token의 at_hash와 일치하는지 확인'
            }
          },
        },
      };

    case 'session-1': // 로그인 완료
      return {
        response: {
          status: 302,
          headers: {
            Location: '/main',
            'Set-Cookie': 'session_id=xxx; HttpOnly; Secure',
          },
        },
      };

    default:
      return null;
  }
}