# OIDC Demo - 현재 구현 이슈 및 개선사항

## 📌 개요
이 문서는 OIDC Demo 애플리케이션의 현재 구현 상태를 분석하고, OIDC 표준 흐름과 비교하여 누락되거나 개선이 필요한 부분들을 정리합니다.

## 🔴 Critical Issues (즉시 수정 필요)

### 1. Redirect URI 설정 불일치 ⚠️
**문제점:**
- `.env` 파일: `OIDC_MICROSOFT_REDIRECT_URL = http://localhost:8080/microsoft/oauth2/authorize/callback`
- 실제 백엔드 라우트: `/api/callback` (handler.go:31)
- **결과**: Microsoft 로그인 시 404 에러 발생

**해결방법:**
```env
# .env 파일 수정
OIDC_MICROSOFT_REDIRECT_URL=http://localhost:8080/api/callback
```

**영향 범위:**
- Microsoft Azure Portal의 앱 등록에서도 동일한 URL로 수정 필요
- 다른 프로바이더들도 동일한 문제 있는지 확인 필요

### 2. ~~Nonce 검증 미구현~~ ✅ 수정 완료
**위치:** `backend/oidc/client.go:196-237` (VerifyIDToken 함수)

**문제점 (수정 전):**
```go
"nonce_match": nonce != "",  // 단순히 nonce 존재 여부만 체크
```

**수정 내용:**
- ✅ ID Token의 claims에서 nonce 추출
- ✅ 세션 nonce와 실제 비교 구현
- ✅ nonce_expected, nonce_actual 값 반환

**Nonce 요구사항 (Microsoft Azure AD):**
- **Microsoft Azure AD는 ID Token 요청 시 nonce가 필수**
- OpenID Connect 표준에서는 선택사항이지만, Microsoft는 보안상 필수로 요구
- Replay Attack 방지를 위한 핵심 보안 요소

## 🟡 Major Issues (기능 개선 필요)

### 3. Discovery Document 조회 단계 누락 및 검증 설명 부재 📋
**현재 상태:**
- `frontend/public/flows/oidc-standard.json`에는 Step 9-10으로 정의됨
- 실제 백엔드는 시작 시 한 번만 Provider 생성 (런타임 Discovery 없음)
- Discovery Document 조회 시 어떤 검증을 수행하는지 설명 없음

**문제점:**
- OIDC 표준 흐름이 투명하게 보이지 않음
- IdP의 엔드포인트 변경 시 반영 안 됨
- 교육/발표용으로 중요한 단계가 숨겨짐
- **Discovery 검증 항목들이 명시되지 않음**

**개선 제안:**
- Stage 4에서 Discovery Document를 명시적으로 조회
- 응답 데이터를 프론트엔드에 전달하여 시각화
- `/.well-known/openid-configuration` URL과 응답을 표시
- **Discovery Document 검증 항목 명시:**
  - `issuer` 필드가 요청한 issuer URL과 정확히 일치하는지 검증
  - 필수 엔드포인트 존재 여부 확인 (authorization_endpoint, token_endpoint, jwks_uri)
  - 지원하는 grant_types, response_types, scopes 확인
  - ID Token 서명 알고리즘 지원 여부 (id_token_signing_alg_values_supported)
  - PKCE 지원 여부 확인 (code_challenge_methods_supported)

### 4. JWKS(공개키) 조회 과정 불투명 🔑
**현재 상태:**
- coreos/go-oidc가 내부적으로 처리
- 프론트엔드에서 이 과정을 볼 수 없음

**문제점:**
- JWT 서명 검증의 핵심 과정이 보이지 않음
- 공개키 캐싱, TTL, 키 로테이션 과정이 불투명

**개선 제안:**
- JWKS 엔드포인트 호출을 명시적으로 구현
- 공개키 목록과 kid(Key ID) 매칭 과정 표시
- 캐싱 정책과 TTL 정보 노출

### 5. UserInfo 단계가 흐름 정의에 누락 👤
**현재 상태:**
- `backend/session/session.go:229-239`에 구현은 있음
- `oidc-standard.json` 흐름 정의에는 없음

**문제점:**
- Stage 4가 Discovery/JWKS/Verify만 포함
- 실제로는 UserInfo 조회도 수행하지만 흐름도에 없음

**개선 제안:**
- `oidc-standard.json`에 UserInfo 단계 추가
- Stage 4를 세분화하거나 Stage 5 추가 고려

### 10. IdP 등록된 Redirect URI 검증 표현 부재 🔄
**문제점:**
- Step 5에서 IdP가 미리 등록된 redirect_uri로만 리다이렉트하는 보안 메커니즘이 표현되지 않음
- IdP가 요청받은 redirect_uri를 검증하는 과정이 시각화되지 않음

**개선 제안:**
- Authorization Request (Step 1-3)에서 redirect_uri 파라미터 강조
- IdP 측에서 등록된 redirect_uri 목록과 비교 검증하는 단계 추가
- 불일치 시 에러 응답 시나리오 표시
- **시각화 개선:**
  - "IdP가 사전 등록된 redirect_uri와 비교 검증" 단계 추가
  - 검증 성공/실패에 따른 분기 흐름 표시

### 11. 교육 자료 및 설명 부족 📚
**현재 상태:**
- 각 단계별로 왜 필요한지, 무엇을 검증하는지 설명 부족
- OIDC/OAuth 초보자가 이해하기 어려운 구조

**개선 제안:**
- **각 단계별 상세 설명 추가:**
  - State: CSRF 공격 방지 목적과 검증 방법
  - Nonce: Replay Attack 방지와 ID Token 검증
  - PKCE: Authorization Code 가로채기 방지
  - Discovery: 동적 설정 발견과 표준화의 이점
- **보안 검증 체크리스트 시각화:**
  - 각 단계에서 수행하는 보안 검증 항목을 체크리스트로 표시
  - 성공/실패 상태를 시각적으로 구분
- **용어 설명 툴팁:**
  - OIDC 전문 용어에 대한 hover 툴팁 추가
  - 예시와 함께 설명 제공

## 🟢 Enhancement (선택적 개선사항)

### 6. PKCE(Proof Key for Code Exchange) 미구현 ⚠️
**중요도:** 클라이언트 타입에 따라 차등 적용

**현재 상태:**
- PKCE 전혀 구현되지 않음
- code_challenge, code_verifier 없음
- 현재 데모는 백엔드 서버(Confidential Client)이므로 선택사항

**PKCE 적용 기준:**

#### 반드시 필요한 경우 (Must Have):
- **SPA (Single Page Application)**: React, Vue 등 브라우저에서 실행되는 앱 (소스코드 노출)
- **모바일/네이티브 앱**: 커스텀 URI 스킴 사용 시 다른 앱이 code 가로챌 위험
- **Client Secret이 없는 Public Client**: 기밀성을 유지할 수 없는 모든 환경

#### 선택사항인 경우 (Optional):
- **서버 사이드 웹 앱 (Confidential Client)**: Backend와 Auth Server가 직접 통신하고 Client Secret이 서버에 안전하게 보관되는 경우
- **레거시 시스템**: IdP가 PKCE를 지원하지 않는 경우

**현재 데모 앱의 상황:**
- ✅ 백엔드 서버가 Client Secret을 안전하게 보관 (Confidential Client)
- ✅ 서버-to-서버 통신으로 Token Exchange 수행
- ➡️ **PKCE는 선택사항이지만, OAuth 2.1 표준 준수 및 Defense-in-depth를 위해 구현 권장**

**구현 방법:**
1. **Authorization Request 시:**
   - `code_verifier` 생성 (43-128자 랜덤 문자열)
   - `code_challenge` 계산 (SHA256(code_verifier))
   - `code_challenge_method=S256` 파라미터 추가
2. **Token Exchange 시:**
   - `code_verifier` 전송
   - IdP에서 검증: SHA256(code_verifier) == code_challenge

### 7. Refresh Token 활용 로직 없음
**현재 상태:**
- Refresh Token을 받지만 사용하지 않음
- Token 갱신 흐름이 없음

### 8. Response Mode 고정
**위치:** `backend/oidc/client.go:158`
```go
oauth2.SetAuthURLParam("response_mode", "query")
```
- fragment, form_post 등 다른 mode 지원 안 함

### 9. 에러 처리 흐름 시각화 없음
- `error=access_denied` 등의 에러 시나리오
- 사용자가 권한 거부한 경우의 흐름

## 📊 현재 구현 vs OIDC 표준 흐름 비교

| 단계 | OIDC 표준 | 현재 구현 | 상태 |
|------|-----------|-----------|------|
| 1. Authorization Request | ✅ | ✅ | 정상 |
| 2. User Authentication | ✅ | ✅ | 정상 |
| 3. Authorization Code | ✅ | ✅ | 정상 |
| 4. State 검증 | ✅ | ✅ | 정상 |
| 5. Token Exchange | ✅ | ✅ | 정상 |
| 6. Discovery Document | ✅ | ❌ | **누락** |
| 7. JWKS 조회 | ✅ | ⚠️ | 불투명 |
| 8. ID Token 검증 | ✅ | ⚠️ | 불완전 |
| 9. Nonce 검증 | ✅ | ❌ | **미구현** |
| 10. UserInfo 조회 | ✅ | ✅ | 정상 (흐름도 누락) |
| 11. PKCE | ✅ (OAuth 2.1) | ❌ | 미구현 |
| 12. Refresh Token | ✅ | ⚠️ | 미활용 |

## 🎯 권장 수정 우선순위

1. **즉시 수정 (Critical)** ✅
   - [x] Redirect URI 설정 수정 ✅ 완료
   - [x] Nonce 검증 구현 ✅ 완료

2. **단기 개선 (높은 우선순위 - 1-2일)**
   - [ ] Discovery Document 단계 추가 및 검증 항목 명시
   - [ ] JWKS 조회 명시적 구현
   - [ ] UserInfo 단계를 흐름도에 추가
   - [ ] IdP redirect_uri 검증 과정 시각화

3. **중기 개선 (교육/문서화)**
   - [ ] 각 단계별 교육 자료 및 설명 추가
   - [ ] 보안 검증 체크리스트 UI 구현
   - [ ] 용어 설명 툴팁 시스템
   - [ ] **PKCE 구현** (현재 Confidential Client이므로 선택사항, 교육 목적으로 유용)

4. **장기 개선 (선택적)**
   - [ ] Refresh Token 활용
   - [ ] 다양한 Response Mode 지원
   - [ ] 에러 시나리오 시각화
   - [ ] Multi-tenancy 지원
   - [ ] Public Client 모드 지원 (SPA 시뮬레이션 - PKCE 필수)

## 📝 참고사항

### 현재 파일 구조
```
backend/
├── oidc/
│   ├── client.go       # OIDC 클라이언트 (문제: Nonce 검증)
│   └── config.go       # 환경변수 파싱
├── handler/
│   ├── handler.go      # HTTP 핸들러 (문제: 단일 callback 경로)
│   └── ws.go          # WebSocket 핸들러
├── session/
│   └── session.go      # 세션 관리 및 흐름 제어
└── .env               # 환경변수 (문제: Redirect URI 불일치)

frontend/
└── public/
    ├── flows/
    │   └── oidc-standard.json  # 흐름 정의 (UserInfo 누락)
    └── providers/
        └── providers.json       # 프로바이더 설정
```

### 테스트 환경
- Microsoft Azure AD (Entra ID) - Tenant: 3b59f0fc-32e1-4c16-b12d-e99f3f2077e2
- Google OAuth 2.0 (미설정)
- Kakao OAuth 2.0 (미설정)

### 관련 표준 문서
- [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html)
- [OAuth 2.0 (RFC 6749)](https://tools.ietf.org/html/rfc6749)
- [OAuth 2.1 (Draft)](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1)
- [PKCE (RFC 7636)](https://tools.ietf.org/html/rfc7636)

---
*작성일: 2024년 3월 15일*
*최종 수정: 2024년 3월 15일*
*작성자: OIDC Demo 개발팀*

## 📋 변경 이력
- 2024.03.15: Discovery Document 검증 항목 상세 설명 추가
- 2024.03.15: IdP redirect_uri 검증 표현 이슈 추가
- 2024.03.15: 교육 자료 및 설명 부족 이슈 추가
- 2024.03.15: Redirect URI 설정 및 Nonce 검증 수정 완료