# OIDC Visualizer

OIDC(OpenID Connect) 흐름을 단계별로 시각화하는 발표용 데모 앱.
백엔드가 각 단계에서 일시정지(Hold)되고, 발표자가 Next를 눌러야 다음 단계로 진행되는 인터랙티브 구조.

## Architecture

```
Browser(:5173)          Go Backend(:8080)          IdP (MS/Google/Kakao/...)
     │                        │                          │
     ├── WebSocket ──────────►│                          │
     │   (실시간 양방향)        │                          │
     │                        │                          │
     │   OAuth Popup ────────►│── HTTP ─────────────────►│
     │   (redirect flow)      │◄─ HTTP ─────────────────┤
```

- **WebSocket**: 프론트↔백엔드 실시간 통신 (단계 제어, 데이터 스트리밍)
- **OAuth Popup**: 인증은 팝업에서 처리하여 메인 SPA의 WebSocket 연결 유지
- **Go Channel**: `RunFlowFromCodeWait()` 고루틴이 채널에서 블로킹 → 프론트의 Next 시그널로 해제

## Quick Start

### 1. 환경변수 설정

`backend/.env` 파일을 편집:

```env
OIDC_PROVIDERS=microsoft,google

OIDC_MICROSOFT_ISSUER=https://login.microsoftonline.com/{tenant-id}/v2.0
OIDC_MICROSOFT_CLIENT_ID=your-client-id
OIDC_MICROSOFT_CLIENT_SECRET=your-client-secret

OIDC_GOOGLE_ISSUER=https://accounts.google.com
OIDC_GOOGLE_CLIENT_ID=your-client-id
OIDC_GOOGLE_CLIENT_SECRET=your-client-secret
```

각 IdP의 OAuth 앱에서 Redirect URI를 `http://localhost:8080/api/callback`으로 설정.

### 2. 백엔드 실행

```bash
cd backend
go run .
```

### 3. 프론트엔드 실행

```bash
cd frontend
npm install   # 최초 1회
npm run dev
```

### 4. 접속

http://localhost:5173

## OIDC 흐름 (4단계)

| Stage | 이름 | 동작 | Hold |
|-------|------|------|------|
| 1 | Authorization Request | Auth URL 생성 → IdP로 팝업 리다이렉트 | - |
| 2 | Code Acquisition | IdP가 callback으로 code 전달 | **HOLD 1** |
| 3 | Token Exchange | code를 IdP에 보내 access_token + id_token 수신 | **HOLD 2** |
| 4 | UserInfo | 토큰으로 사용자 프로필 조회 + ID Token 검증 | Complete |

각 HOLD 지점에서 발표자가 데이터를 설명한 후 Next를 눌러 진행.

## 사용법

- 하단에 설정된 IdP 버튼이 표시됨 → 클릭하면 해당 IdP로 OIDC 흐름 시작
- 각 단계에서 HOLD 상태가 되며, **Next Step** 버튼 또는 `→` `Space` 키로 진행
- `←` 키로 이전 단계 데이터 다시 확인 가능 (백엔드 호출 없이 캐시된 데이터 표시)
- 시퀀스 다이어그램의 화살표 클릭으로 특정 단계로 점프
- 상단 **Reset** 버튼으로 처음부터 다시 시작

## 프로바이더 설정

### 기본 구조

```env
# 쉼표로 구분된 프로바이더 이름 목록
OIDC_PROVIDERS=microsoft,google,kakao,apple

# 각 프로바이더: OIDC_{NAME}_* 형식
OIDC_{NAME}_ISSUER=...
OIDC_{NAME}_CLIENT_ID=...
OIDC_{NAME}_CLIENT_SECRET=...
OIDC_{NAME}_REDIRECT_URL=...    # (선택) 프로바이더별 오버라이드
```

### Redirect URL 우선순위

1. `OIDC_{NAME}_REDIRECT_URL` — 프로바이더별 설정
2. `OIDC_REDIRECT_URL` — 글로벌 설정
3. `http://localhost:8080/api/callback` — 기본값

### 프로바이더 추가 예시

```env
OIDC_PROVIDERS=microsoft,google,kakao,apple

OIDC_APPLE_ISSUER=https://appleid.apple.com
OIDC_APPLE_CLIENT_ID=com.example.app
OIDC_APPLE_CLIENT_SECRET=...
```

`/.well-known/openid-configuration`을 지원하는 OIDC 호환 IdP면 모두 사용 가능.
시작 시 discovery 실패하는 프로바이더는 WARNING 로그 남기고 스킵 (나머지 정상 동작).

## 시각화 기능

### Sequence Diagram (좌측 패널)
- Browser / Backend / IdP 3자 간 메시지 흐름을 SVG로 표시
- 화살표 상태별 색상:
  - **Past** (완료): 회색, 반투명
  - **Current** (현재): 파란색 + 글로우 효과
  - **Hold** (대기): 주황색 + 펄스 애니메이션
  - **Future** (미래): 점선, 거의 안 보임

### Data Inspector (우측 패널)
- Stage 1~2: 요청/응답 JSON 데이터
- Stage 3: **JWT Decoder** — jwt.io 스타일로 Header(빨강)/Payload(보라)/Signature(청록) 색상 구분
- Stage 4: UserInfo 프로필 + ID Token 검증 결과

### Control Bar (하단)
- 현재 Stage 표시 + 설명
- Prev / Next 버튼 (HOLD 상태에서 Next는 주황색 강조)
- 키보드: `←` `→` `Space`

## WebSocket Protocol

```
Server → Client:
{ "type": "connected",    "stage": 0, "status": "ready", "data": { "providers": [...] } }
{ "type": "stage_update", "stage": 1-4, "status": "in_progress|hold|completed", "data": {...} }
{ "type": "error",        "description": "..." }

Client → Server:
{ "type": "start_login", "provider": "google" }
{ "type": "next" }
{ "type": "reset" }
```

## 프로젝트 구조

```
oidc-demo/
├── backend/
│   ├── main.go                 # 엔트리포인트, Echo 서버 + 라우트
│   ├── .env                    # 프로바이더 설정
│   ├── handler/
│   │   ├── handler.go          # HTTP: /api/callback, /api/providers, /api/health
│   │   └── ws.go               # WebSocket 핸들러 (start_login/next/reset)
│   ├── session/
│   │   ├── session.go          # FlowSession + RunFlowFromCodeWait (채널 기반 hold/resume)
│   │   └── manager.go          # 세션 관리 + OAuth state 매핑
│   ├── oidc/
│   │   ├── client.go           # Registry (멀티 프로바이더) + OIDC Client
│   │   └── config.go           # 환경변수 파싱 (OIDC_{NAME}_* 패턴)
│   └── model/
│       ├── messages.go         # WebSocket 메시지 타입
│       └── mask.go             # 민감정보 마스킹 (refresh_token 등)
├── frontend/
│   ├── src/
│   │   ├── App.tsx             # 레이아웃 + 키보드 제어 + provider 연동
│   │   ├── types/index.ts      # TypeScript 타입 정의
│   │   ├── store/useFlowStore.ts  # Zustand (currentStage, viewingStage, providers)
│   │   ├── hooks/
│   │   │   ├── useWebSocket.ts # WS 연결 + 팝업 열기 + provider 전달
│   │   │   └── useKeyboard.ts  # ← → Space 키보드 제어
│   │   ├── constants/
│   │   │   └── flowSteps.ts    # 10개 화살표 정적 정의
│   │   └── components/
│   │       ├── SequenceDiagram/ # SVG 시퀀스 다이어그램 (Lifeline, Arrow, HoldIndicator)
│   │       ├── DataInspector/   # JSON 뷰어, JWT 디코더, UserInfo 표시
│   │       └── ControlBar/      # Stage 표시 + Provider 선택 + Prev/Next
│   ├── vite.config.ts          # Vite + Tailwind + /api, /ws 프록시
│   └── package.json
└── README.md
```

## 기술 스택

| 영역 | 기술 |
|------|------|
| Backend | Go, Echo, Gorilla WebSocket, coreos/go-oidc, golang.org/x/oauth2, godotenv |
| Frontend | React 19, TypeScript, Vite, Zustand, Framer Motion, Tailwind CSS v4 |
| 통신 | WebSocket (실시간), HTTP (OAuth callback) |
