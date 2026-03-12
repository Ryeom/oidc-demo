package handler

import (
	"log"
	"net/http"

	"github.com/gorilla/websocket"
	"github.com/labstack/echo/v4"

	"github.com/ryeom/oidc-demo/backend/model"
	"github.com/ryeom/oidc-demo/backend/session"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

// WebSocket handles WebSocket connections.
// GET /ws
func (h *Handler) WebSocket(c echo.Context) error {
	conn, err := upgrader.Upgrade(c.Response(), c.Request(), nil)
	if err != nil {
		return err
	}
	defer conn.Close()

	sess := h.Sessions.Create()
	sess.SetWSConn(conn)
	defer h.Sessions.Delete(sess.ID)

	// Send initial connected message with available providers
	sess.SendMessage(model.WSMessage{
		Type:   "connected",
		Stage:  0,
		Status: "ready",
		Data: map[string]interface{}{
			"providers": h.Registry.ProviderInfos(),
		},
	})

	log.Printf("WebSocket connected: session=%s", sess.ID)

	// Read loop
	for {
		var msg model.ClientMessage
		if err := conn.ReadJSON(&msg); err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseNormalClosure) {
				log.Printf("WebSocket error: %v", err)
			}
			break
		}

		switch msg.Type {
		case "start_login":
			provider := msg.Provider
			if provider == "" {
				sess.SendMessage(model.WSMessage{
					Type:        "error",
					Status:      "error",
					Description: "제공자가 지정되지 않았습니다",
				})
				continue
			}

			client, ok := h.Registry.Get(provider)
			if !ok {
				sess.SendMessage(model.WSMessage{
					Type:        "error",
					Status:      "error",
					Description: "알 수 없는 제공자: " + provider,
				})
				continue
			}

			go func() {
				authURL, state, nonce := client.BuildAuthURL()
				sess.State = state
				sess.Nonce = nonce
				h.Sessions.RegisterState(state, sess.ID)

				stageData := map[string]interface{}{
					"auth_url":      authURL,
					"state":         state,
					"nonce":         nonce,
					"scope":         "openid profile email",
					"response_type": "code",
					"client_id":     client.ClientID(),
					"provider":      client.Name(),
					"issuer":        client.Issuer(),
				}
				sess.SendMessage(model.WSMessage{
					Type:        "stage_update",
					Stage:       1,
					Status:      "in_progress",
					Description: "인증 URL 생성 완료. 팝업을 열어 인증을 진행하세요.",
					Data:        stageData,
				})
				sess.StageData[session.StageAuthRequest] = stageData

				sess.RunFlowFromCodeWait(client)
			}()

		case "next":
			select {
			case sess.NextSignal <- struct{}{}:
			default:
			}

		case "reset":
			sess.Close()
			newSess := h.Sessions.Create()
			newSess.SetWSConn(conn)
			h.Sessions.Delete(sess.ID)
			sess = newSess
			sess.SendMessage(model.WSMessage{
				Type:   "connected",
				Stage:  0,
				Status: "ready",
				Data: map[string]interface{}{
					"providers": h.Registry.ProviderInfos(),
				},
			})
		}
	}

	return nil
}
