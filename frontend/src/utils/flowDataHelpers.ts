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

  // Check if data already contains request/response WITH body (from backend)
  // If backend data exists but has no body, fall through to mock data
  if (((data as any).request?.body || (data as any).response?.body) && (data.request || data.response)) {
    return {
      request: data.request as any,
      response: data.response as any,
    };
  }

  // Map step ID to actual data from the flow
  switch (stepId) {
    case 'auth-1': // Browser → Backend: 로그인 요청
      return {
        request: {
          method: 'GET',
          url: '/auth/login',
          params: {
            redirect_uri: 'https://byb.com/login/callback'
          }
        }
      };

    case 'fe-callback-verify': // FE_CALLBACK 검증
      return {
        response: {
          status: 'internal',
          body: {
            received_callback: 'https://byb.com/login/callback',
            allowed_callbacks: [
              'https://byb.com/login/callback',
              'https://byb.com/oauth/callback',
              'http://localhost:5173/login/callback'
            ],
            validation: '✅ 허용된 URL',
            stored_in_session: true,
            description: '프론트엔드 콜백 URL을 세션에 저장 (인증 완료 후 리다이렉트에 사용)'
          }
        }
      };

    case 'auth-2': // Backend → Browser: 302 Redirect to IdP
      return {
        response: {
          status: 302,
          headers: {
            Location: data.auth_url || 'https://login.microsoftonline.com/oauth2/v2.0/authorize?client_id=...'
          },
        },
      };

    case 'auth-3': // Browser → IdP: 로그인 페이지 요청
      return {
        request: {
          method: 'GET',
          url: data.auth_url ? data.auth_url.split('?')[0] : 'https://login.microsoftonline.com/oauth2/v2.0/authorize',
          params: {
            client_id: data.client_id || '8efaeca6-6ef4-4c3b-8208-e0a386f9ce45',
            redirect_uri: data.redirect_uri || 'http://localhost:8080/api/callback',
            response_type: data.response_type || 'code',
            scope: data.scope || 'openid profile email',
            state: data.state || 'abc123def456',
            nonce: data.nonce || 'xyz789uvw123',
            ...(data.code_challenge && {
              code_challenge: data.code_challenge,
              code_challenge_method: 'S256'
            })
          },
        }
      };

    case 'login-1': // Browser → IdP: 사용자 인증
      return {
        request: {
          method: 'POST',
          url: '/login',
          body: {
            username: '사용자 이메일',
            password: '****',
            consent: 'granted',
          },
        }
      };

    case 'code-1': // IdP → Backend: 302 Redirect with code
      return {
        response: {
          status: 302,
          headers: {
            Location: `/callback?code=${typeof data.code === 'string' ? data.code.substring(0, 20) : 'AUTH_CODE'}&state=${data.state || 'abc123'}`,
          },
        },
      };

    case 'code-2': // State 검증 (Backend 내부)
      return {
        response: {
          status: 'internal',
          body: {
            '🛡️ State란?': {
              목적: 'CSRF (Cross-Site Request Forgery) 공격 방지',
              설명: '공격자가 임의로 만든 인증 요청으로부터 사용자를 보호',
              일회용: 'State는 한 번만 사용되고 폐기됨'
            },
            '📝 State 생성 (1-2 단계에서)': {
              생성방법: '암호학적으로 안전한 랜덤 문자열 생성',
              예제: 'abc123def456ghi789',
              저장위치: '백엔드 세션에 저장',
              IdP전달: 'Authorization 요청 시 state 파라미터로 전달'
            },
            '✅ State 검증 (현재 단계)': {
              '1. IdP로부터 받은 state': data.state || 'abc123def456',
              '2. 세션에 저장된 state': data.state || 'abc123def456',
              '3. 비교 방법': '단순 문자열 비교 (received_state === session_state)',
              '4. 비교 결과': '✅ 일치'
            },
            '❌ 검증 실패 시': {
              동작: '인증 프로세스 즉시 중단',
              응답: '400 Bad Request - Invalid state parameter',
              이유: '공격자가 임의로 만든 요청일 가능성',
              보안효과: 'CSRF 공격 차단'
            },
            '✅ 검증 성공 시': {
              동작: '다음 단계(7번 토큰 교환) 진행',
              세션처리: 'state 값을 세션에서 삭제 (일회용)',
              보안확인: '정상적인 인증 요청임이 확인됨'
            },
            '최종 결과': '✅ State 검증 성공 - 안전하게 토큰 교환 진행'
          },
        },
      };

    case 'token-1': // Backend → IdP: 토큰 요청
      return {
        request: {
          method: 'POST',
          url: '/oauth/token',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: {
            grant_type: 'authorization_code',
            code: data.code ? data.code.substring(0, 20) + '...' : 'AUTH_CODE',
            client_id: data.client_id || '8efaeca6...',
            client_secret: '****',
            code_verifier: data.code_verifier ? 'dBjftJeZ4CVP...' : undefined
          },
        },
      };

    case 'token-2': // IdP → Backend: 토큰 응답
      return {
        response: {
          status: 200,
          body: {
            access_token: data.access_token ? data.access_token.substring(0, 30) + '...' : 'eyJ0eXAiOiJKV1...',
            id_token: data.id_token ? data.id_token.substring(0, 30) + '...' : 'eyJ0eXAiOiJKV1...',
            token_type: data.token_type || 'Bearer',
            expires_in: data.expires_in || 3600,
            refresh_token: data.refresh_token ? '****' : undefined
          },
        },
      };

    case 'discovery-1': // Discovery Document 요청
      return {
        request: {
          method: 'GET',
          url: data.issuer
            ? `${data.issuer}/.well-known/openid-configuration`
            : 'https://login.microsoftonline.com/3b59f0fc-32e1-4c16-b12d-e99f3f2077e2/v2.0/.well-known/openid-configuration',
        },
      };

    case 'discovery-2': // Discovery Document 응답
      return {
        response: {
          status: 200,
          body: {
            issuer: data.issuer || 'https://login.microsoftonline.com/3b59f0fc-32e1-4c16-b12d-e99f3f2077e2/v2.0',
            authorization_endpoint: 'https://login.microsoftonline.com/3b59f0fc-32e1-4c16-b12d-e99f3f2077e2/oauth2/v2.0/authorize',
            token_endpoint: 'https://login.microsoftonline.com/3b59f0fc-32e1-4c16-b12d-e99f3f2077e2/oauth2/v2.0/token',
            jwks_uri: 'https://login.microsoftonline.com/3b59f0fc-32e1-4c16-b12d-e99f3f2077e2/discovery/v2.0/keys',
            userinfo_endpoint: 'https://graph.microsoft.com/oidc/userinfo',
            response_types_supported: ['code', 'id_token', 'token'],
            scopes_supported: ['openid', 'profile', 'email', 'offline_access']
          },
          externalLink: data.issuer
            ? `${data.issuer}/.well-known/openid-configuration`
            : 'https://login.microsoftonline.com/3b59f0fc-32e1-4c16-b12d-e99f3f2077e2/v2.0/.well-known/openid-configuration'
        },
      };

    case 'jwks-1': // JWKS 요청
      return {
        request: {
          method: 'GET',
          url: 'https://login.microsoftonline.com/3b59f0fc-32e1-4c16-b12d-e99f3f2077e2/discovery/v2.0/keys',
        },
      };

    case 'jwks-2': // JWKS 응답
      return {
        response: {
          status: 200,
          body: {
            keys: [
              {
                kid: 'nOo3ZDrODXEK1jKWhXslHR_KXEg',
                kty: 'RSA',
                use: 'sig',
                alg: 'RS256',
                n: 'q90K8ldWPfNiacNs...(생략)',
                e: 'AQAB',
                x5c: ['MIIDBTCCAe2gAwIBAgIQY...'],
                x5t: 'nOo3ZDrODXEK1jKWhXslHR_KXEg'
              }
            ]
          },
          externalLink: 'https://login.microsoftonline.com/3b59f0fc-32e1-4c16-b12d-e99f3f2077e2/discovery/v2.0/keys'
        },
      };

    case 'verify-1': // ID Token 검증
      return {
        request: null,
        response: {
          status: 'internal',
          body: {
            verification_status: 'success',
            signature_valid: true,
            iss_match: true,
            aud_match: true,
            exp_valid: true,
            at_hash: true,
            details: {
              issuer: data.issuer || 'https://login.microsoftonline.com/...',
              audience: data.client_id || '8efaeca6-6ef4-4c3b-8208-e0a386f9ce45',
              expiry: data.exp || Math.floor(Date.now() / 1000) + 3600,
              nonce: data.nonce || 'xyz789uvw123'
            }
          },
        },
      };

    case 'session-1': // 로그인 완료
      return {
        response: {
          status: 302,
          headers: {
            Location: 'https://byb.com/login/callback',
            'Set-Cookie': 'session_id=xxx; HttpOnly; Secure; SameSite=Lax',
          },
        },
      };

    // PKCE 관련 단계들
    case 'pkce-1': // PKCE & State 준비
      return {
        request: null,
        response: {
          status: 'internal',
          body: {
            '🔐 PKCE란?': {
              fullName: 'Proof Key for Code Exchange',
              pronunciation: '픽시(Pixie)',
              purpose: 'Authorization Code 가로채기 공격 방지',
              description: '공개 클라이언트(모바일 앱, SPA)를 위한 OAuth 2.0 보안 확장'
            },
            '왜 필요한가?': {
              '문제 상황': 'Authorization Code가 네트워크에서 노출되면 공격자가 토큰을 획득 가능',
              '해결 방법': '코드만으로는 토큰을 받을 수 없도록 추가 검증 단계 도입',
              '핵심 원리': '백엔드만 아는 비밀값(verifier)으로 코드 교환 시 검증'
            },
            '생성 과정': {
              '1. Code Verifier 생성': {
                설명: '43-128자의 랜덤 문자열',
                예제: 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk',
                저장위치: '백엔드 세션 (비밀로 유지)'
              },
              '2. Code Challenge 계산': {
                설명: 'Code Verifier를 SHA256으로 해시',
                계산: 'SHA256(code_verifier) → Base64URL',
                예제: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
                전송대상: 'IdP에 전송 (공개 가능)'
              },
              '3. Method 지정': {
                값: 'S256',
                의미: 'SHA256 해시 사용'
              }
            },
            '보안 효과': {
              '✅ Code 가로채기 방지': 'Code만으로는 토큰 교환 불가',
              '✅ 중간자 공격(MITM) 방어': 'Verifier 없이는 인증 완료 불가',
              '✅ 단방향 해시': 'Challenge로부터 Verifier 역산 불가능'
            },
            '🛡️ State 준비': {
              목적: 'CSRF (Cross-Site Request Forgery) 공격 방지',
              생성방법: '암호학적으로 안전한 랜덤 문자열 생성',
              예제: 'abc123def456ghi789',
              저장위치: '백엔드 세션에 저장',
              검증시점: 'IdP로부터 redirect 받을 때 세션값과 비교',
              보안효과: '공격자가 임의로 만든 인증 요청으로부터 보호'
            },
            '실제 생성된 값': {
              state: data.state || 'abc123def456',
              code_verifier: 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk',
              code_challenge: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
              code_challenge_method: 'S256'
            }
          }
        }
      };

    case 'state-generate': // State 생성
      return {
        request: null,
        response: {
          status: 'internal',
          body: {
            state: data.state || 'abc123def456',
            description: 'CSRF 방지용 State 토큰 생성'
          }
        }
      };

    case 'pkce-generate': // PKCE 생성
      return {
        request: null,
        response: {
          status: 'internal',
          body: {
            code_verifier: 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk',
            code_challenge: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
            description: 'code_verifier 생성 및 SHA256 해시로 code_challenge 계산'
          }
        }
      };

    case 'state-verify': // State 검증
      return {
        request: {
          params: {
            state: data.state || 'abc123def456'
          }
        },
        response: {
          status: 'internal',
          body: {
            result: 'State 검증 성공',
            session_state: 'abc123def456',
            received_state: 'abc123def456',
            match: true
          }
        }
      };

    case 'pkce-verify': // PKCE 검증 (IdP 측)
      return {
        request: null,
        response: {
          status: 'internal',
          body: {
            result: 'PKCE 검증 성공',
            received_verifier: 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk',
            calculated_challenge: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
            stored_challenge: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
            match: true
          }
        }
      };

    case 'idp-recognition': // IdP가 요청 검증 및 세션 생성
      return {
        request: null,
        response: {
          status: 'internal',
          body: {
            '1. client_id 검증': {
              client_id: data.client_id || '8efaeca6-6ef4-4c3b-8208-e0a386f9ce45',
              registered_app_name: '등록된 우리 앱',
              status: '✅ 등록된 애플리케이션'
            },
            '2. redirect_uri 검증': {
              requested_uri: 'http://localhost:8080/api/callback',
              registered_uris: [
                'http://localhost:8080/api/callback',
                'https://byb.com/api/callback'
              ],
              status: '✅ 허용된 URI'
            },
            '3. 세션에 임시 저장': {
              state: data.state || 'abc123def456',
              code_challenge: data.code_challenge || 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
              nonce: data.nonce || 'xyz789uvw123',
              description: '인증 완료 후 callback에 그대로 전달할 값들을 세션에 보관'
            },
            '4. 권한 범위 확인': {
              requested_scope: 'openid profile email',
              allowed_scopes: ['openid', 'profile', 'email', 'offline_access'],
              status: '✅ 모든 권한 허용됨'
            }
          }
        }
      };

    case 'idp-response': // IdP 로그인 페이지 응답
      return {
        response: '방금 뜬 로그인 화면'
      };

    default:
      return null;
  }
}