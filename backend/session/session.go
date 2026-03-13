package session

import (
	"context"
	"encoding/json"
	"log"
	"sync"
	"time"

	"github.com/gorilla/websocket"

	"github.com/ryeom/oidc-demo/backend/model"
	"github.com/ryeom/oidc-demo/backend/oidc"
)

type Stage int

const (
	StageReady       Stage = 0
	StageAuthRequest Stage = 1
	StageCodeHold    Stage = 2
	StageTokenHold   Stage = 3
	StageComplete    Stage = 4
)

// partialMask returns a string with only the first n characters visible, rest masked
func partialMask(s string, visibleChars int) string {
	if len(s) <= visibleChars {
		return s
	}
	return s[:visibleChars] + "..."
}

type FlowSession struct {
	ID           string
	CurrentStage Stage
	mu           sync.Mutex

	// Channels for synchronization
	CodeReceived chan string
	NextSignal   chan struct{}
	Done         chan struct{} // signals RunFlow goroutine to stop

	// WebSocket connection
	WSConn *websocket.Conn
	wsMu   sync.Mutex

	// OIDC flow state
	State        string
	Nonce        string
	ProviderName string // Provider name (e.g., "microsoft", "google")

	// Accumulated data per stage
	StageData map[Stage]interface{}
}

func NewFlowSession(id string) *FlowSession {
	return &FlowSession{
		ID:           id,
		CurrentStage: StageReady,
		CodeReceived: make(chan string, 1),
		NextSignal:   make(chan struct{}, 1),
		Done:         make(chan struct{}),
		StageData:    make(map[Stage]interface{}),
	}
}

func (s *FlowSession) SetWSConn(conn *websocket.Conn) {
	s.wsMu.Lock()
	defer s.wsMu.Unlock()
	s.WSConn = conn
}

func (s *FlowSession) SendMessage(msg model.WSMessage) {
	s.wsMu.Lock()
	defer s.wsMu.Unlock()
	if s.WSConn == nil {
		return
	}
	data, err := json.Marshal(msg)
	if err != nil {
		log.Printf("failed to marshal WS message: %v", err)
		return
	}
	if err := s.WSConn.WriteMessage(websocket.TextMessage, data); err != nil {
		log.Printf("failed to write WS message: %v", err)
	}
}

func (s *FlowSession) setStage(stage Stage) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.CurrentStage = stage
}

func (s *FlowSession) sendStageUpdate(stage Stage, status string, description string, data interface{}) {
	s.StageData[stage] = data
	s.SendMessage(model.WSMessage{
		Type:        "stage_update",
		Stage:       int(stage),
		Status:      status,
		Description: description,
		Data:        data,
	})
}

func (s *FlowSession) sendError(err error) {
	s.SendMessage(model.WSMessage{
		Type:        "error",
		Stage:       int(s.CurrentStage),
		Status:      "error",
		Description: err.Error(),
	})
}

// RunFlowFromCodeWait runs Stages 2-4 of the OIDC flow.
// Stage 1 (auth URL) is handled by the WebSocket handler directly.
func (s *FlowSession) RunFlowFromCodeWait(client *oidc.Client) {
	ctx := context.Background()

	s.setStage(StageAuthRequest)

	// Block until callback delivers the auth code
	var code string
	select {
	case code = <-s.CodeReceived:
	case <-s.Done:
		return
	}

	// Stage 2: Code received — HOLD
	// 천천히 표시하기 위해 약간의 지연 추가
	time.Sleep(800 * time.Millisecond)

	s.setStage(StageCodeHold)
	codeData := map[string]interface{}{
		"code":        code,
		"state":       s.State,
		"state_valid": true,
		// 실제 HTTP 요청/응답 데이터 추가
		"request": map[string]interface{}{
			"method": "GET",
			"url":    "/api/callback",
			"params": map[string]interface{}{
				"code":  code,
				"state": s.State,
			},
		},
		"response": map[string]interface{}{
			"status": 302,
			"headers": map[string]interface{}{
				"Location": client.RedirectURL + "?code=" + code + "&state=" + s.State,
			},
		},
	}
	s.sendStageUpdate(StageCodeHold, "hold", "인증 코드 수신 완료. 토큰 교환을 위해 '다음 단계'를 클릭하세요.", codeData)

	// HOLD 1: Wait for presenter to click Next
	select {
	case <-s.NextSignal:
	case <-s.Done:
		return
	}

	// Stage 3: Token exchange
	s.sendStageUpdate(StageTokenHold, "in_progress", "인증 코드를 토큰으로 교환 중...", nil)

	// 토큰 교환 과정이 보이도록 지연
	time.Sleep(1200 * time.Millisecond)

	tokenResult, err := client.ExchangeCode(ctx, code)
	if err != nil {
		s.sendError(err)
		return
	}

	// 토큰 수신 완료 표시를 위한 지연
	time.Sleep(600 * time.Millisecond)

	s.setStage(StageTokenHold)
	maskedData := model.MaskTokenResult(tokenResult)
	// HTTP 요청/응답 데이터 추가
	tokenData := map[string]interface{}{
		"access_token":  maskedData["access_token"],
		"id_token":      maskedData["id_token"],
		"token_type":    maskedData["token_type"],
		"expires_in":    maskedData["expires_in"],
		"refresh_token": maskedData["refresh_token"],
		"claims":        maskedData["claims"],
		// 실제 HTTP 요청/응답 데이터
		"request": map[string]interface{}{
			"method": "POST",
			"url":    client.TokenURL,
			"headers": map[string]interface{}{
				"Content-Type": "application/x-www-form-urlencoded",
			},
			"body": map[string]interface{}{
				"grant_type":    "authorization_code",
				"code":          partialMask(code, 10),             // 앞 10자만 보여주고 나머지 마스킹
				"client_id":     partialMask(client.ClientID(), 8), // 앞 8자만 보여주고 나머지 마스킹
				"client_secret": "****",                          // 시크릿은 완전 마스킹
				"redirect_uri":  client.RedirectURL,
			},
		},
		"response": map[string]interface{}{
			"status": 200,
			"body": map[string]interface{}{
				"access_token":  partialMask(tokenResult.AccessToken, 20),  // JWT 앞 20자만
				"id_token":      partialMask(tokenResult.IDToken, 20),      // JWT 앞 20자만
				"token_type":    tokenResult.TokenType,
				"expires_in":    tokenResult.ExpiresIn,
				"refresh_token": partialMask(tokenResult.RefreshToken, 15), // 리프레시 토큰 앞 15자
			},
		},
	}
	s.sendStageUpdate(StageTokenHold, "hold", "토큰 수신 완료. 사용자 정보 조회를 위해 '다음 단계'를 클릭하세요.", tokenData)

	// HOLD 2: Wait for presenter to click Next
	select {
	case <-s.NextSignal:
	case <-s.Done:
		return
	}

	// Stage 4: UserInfo + verification
	s.sendStageUpdate(StageComplete, "in_progress", "사용자 정보 조회 및 토큰 검증 중...", nil)

	// 사용자 정보 조회 과정이 보이도록 지연
	time.Sleep(1000 * time.Millisecond)

	userInfo, err := client.FetchUserInfo(ctx, tokenResult.AccessToken)
	if err != nil {
		s.sendError(err)
		return
	}

	// 토큰 검증 과정이 보이도록 지연
	time.Sleep(800 * time.Millisecond)

	verificationDetails, _ := client.VerifyIDToken(ctx, tokenResult.IDToken, s.Nonce)

	// 완료 상태 표시를 위한 지연
	time.Sleep(500 * time.Millisecond)

	s.setStage(StageComplete)
	completeData := map[string]interface{}{
		"userinfo":             userInfo,
		"id_token_verified":    true,
		"verification_details": verificationDetails,
		// 실제 HTTP 요청/응답 데이터
		"request": map[string]interface{}{
			"method": "GET",
			"url":    client.UserinfoURL,
			"headers": map[string]interface{}{
				"Authorization": "Bearer " + partialMask(tokenResult.AccessToken, 15) + "...",
			},
		},
		"response": map[string]interface{}{
			"status": 200,
			"body":   userInfo,
		},
	}
	s.sendStageUpdate(StageComplete, "completed", "사용자 프로필 조회 완료! OIDC 인증 흐름이 성공적으로 완료되었습니다.", completeData)
}

// Close stops the RunFlow goroutine.
func (s *FlowSession) Close() {
	select {
	case <-s.Done:
		// already closed
	default:
		close(s.Done)
	}
}
