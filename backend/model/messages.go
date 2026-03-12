package model

// WSMessage is sent from server to client via WebSocket.
type WSMessage struct {
	Type        string      `json:"type"`
	Stage       int         `json:"stage"`
	Status      string      `json:"status"`
	Description string      `json:"description,omitempty"`
	Data        interface{} `json:"data,omitempty"`
}

// ClientMessage is received from client via WebSocket.
type ClientMessage struct {
	Type     string `json:"type"`
	Provider string `json:"provider,omitempty"`
}

// TokenResult holds the result of a token exchange.
type TokenResult struct {
	AccessToken   string                 `json:"access_token"`
	IDToken       string                 `json:"id_token"`
	TokenType     string                 `json:"token_type"`
	ExpiresIn     int                    `json:"expires_in"`
	RefreshToken  string                 `json:"refresh_token,omitempty"`
	IDTokenClaims IDTokenClaims          `json:"id_token_claims"`
	Raw           map[string]interface{} `json:"raw,omitempty"`
}

// IDTokenClaims holds decoded JWT parts.
type IDTokenClaims struct {
	Header    map[string]interface{} `json:"header"`
	Payload   map[string]interface{} `json:"payload"`
	Signature string                 `json:"signature"`
}
