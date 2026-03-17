package oidc

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"strings"

	gooidc "github.com/coreos/go-oidc/v3/oidc"
	"github.com/google/uuid"
	"golang.org/x/oauth2"

	"github.com/ryeom/oidc-demo/backend/model"
)

// Registry holds multiple OIDC clients keyed by provider name.
type Registry struct {
	clients  map[string]*Client
	configs  map[string]ProviderConfig
	names    []string // ordered list
}

func NewRegistry() *Registry {
	return &Registry{
		clients: make(map[string]*Client),
		configs: make(map[string]ProviderConfig),
	}
}

func (r *Registry) Register(cfg ProviderConfig) error {
	client, err := NewClient(cfg)
	if err != nil {
		return fmt.Errorf("provider %s: %w", cfg.Name, err)
	}
	r.clients[cfg.Name] = client
	r.configs[cfg.Name] = cfg
	r.names = append(r.names, cfg.Name)
	return nil
}

func (r *Registry) Get(name string) (*Client, bool) {
	c, ok := r.clients[name]
	return c, ok
}

// ProviderNames returns the ordered list of registered provider names.
func (r *Registry) ProviderNames() []string {
	return r.names
}

// ProviderInfos returns public info for all providers (safe for frontend).
func (r *Registry) ProviderInfos() []map[string]interface{} {
	var infos []map[string]interface{}
	for _, name := range r.names {
		cfg := r.configs[name]
		infos = append(infos, map[string]interface{}{
			"name":   cfg.Name,
			"issuer": cfg.Issuer,
		})
	}
	return infos
}

// CallbackPaths returns unique callback URL paths from all registered providers.
func (r *Registry) CallbackPaths() []string {
	seen := make(map[string]bool)
	var paths []string
	for _, name := range r.names {
		cfg := r.configs[name]
		u, err := url.Parse(cfg.RedirectURL)
		if err != nil {
			continue
		}
		p := u.Path
		if !seen[p] {
			seen[p] = true
			paths = append(paths, p)
		}
	}
	return paths
}

// Client wraps a single OIDC provider connection.
type Client struct {
	config       ProviderConfig
	provider     *gooidc.Provider
	oauth2       oauth2.Config
	verifier     *gooidc.IDTokenVerifier
	TokenURL     string // Token endpoint URL
	UserinfoURL  string // Userinfo endpoint URL
	RedirectURL  string // Configured redirect URL
}

func NewClient(cfg ProviderConfig) (*Client, error) {
	ctx := context.Background()

	provider, err := gooidc.NewProvider(ctx, cfg.Issuer)
	if err != nil {
		return nil, fmt.Errorf("failed to create OIDC provider: %w", err)
	}

	oauth2Cfg := oauth2.Config{
		ClientID:     cfg.ClientID,
		ClientSecret: cfg.ClientSecret,
		Endpoint:     provider.Endpoint(),
		RedirectURL:  cfg.RedirectURL,
		Scopes:       cfg.Scopes,
	}

	verifier := provider.Verifier(&gooidc.Config{ClientID: cfg.ClientID})

	// Extract endpoint URLs
	tokenURL := oauth2Cfg.Endpoint.TokenURL

	// Get userinfo URL from provider claims
	var claims struct {
		UserinfoEndpoint string `json:"userinfo_endpoint"`
	}
	provider.Claims(&claims)
	userinfoURL := claims.UserinfoEndpoint

	return &Client{
		config:       cfg,
		provider:     provider,
		oauth2:       oauth2Cfg,
		verifier:     verifier,
		TokenURL:     tokenURL,
		UserinfoURL:  userinfoURL,
		RedirectURL:  cfg.RedirectURL,
	}, nil
}

func (c *Client) Name() string {
	return c.config.Name
}

func (c *Client) ClientID() string {
	return c.config.ClientID
}

func (c *Client) Issuer() string {
	return c.config.Issuer
}

// BuildAuthURL generates the authorization URL with state and nonce.
func (c *Client) BuildAuthURL() (authURL, state, nonce string) {
	state = uuid.New().String()
	nonce = uuid.New().String()

	authURL = c.oauth2.AuthCodeURL(
		state,
		oauth2.SetAuthURLParam("nonce", nonce),
		oauth2.SetAuthURLParam("response_mode", "query"),
	)

	return authURL, state, nonce
}

// ExchangeCode exchanges an authorization code for tokens.
func (c *Client) ExchangeCode(ctx context.Context, code string) (*model.TokenResult, error) {
	token, err := c.oauth2.Exchange(ctx, code)
	if err != nil {
		return nil, fmt.Errorf("token exchange failed: %w", err)
	}

	rawIDToken, ok := token.Extra("id_token").(string)
	if !ok {
		return nil, fmt.Errorf("no id_token in token response")
	}

	claims, err := decodeJWTParts(rawIDToken)
	if err != nil {
		return nil, fmt.Errorf("failed to decode id_token: %w", err)
	}

	result := &model.TokenResult{
		AccessToken:   token.AccessToken,
		IDToken:       rawIDToken,
		TokenType:     token.TokenType,
		RefreshToken:  token.RefreshToken,
		IDTokenClaims: *claims,
	}

	if expiry := token.Expiry; !expiry.IsZero() {
		result.ExpiresIn = int(token.Expiry.Sub(token.Expiry).Seconds())
	}

	return result, nil
}

// VerifyIDToken verifies the ID token and returns verification details.
func (c *Client) VerifyIDToken(ctx context.Context, rawIDToken, nonce string) (map[string]interface{}, error) {
	idToken, err := c.verifier.Verify(ctx, rawIDToken)
	if err != nil {
		return map[string]interface{}{
			"verified":        false,
			"error":           err.Error(),
			"signature_valid": false,
		}, nil
	}

	// Extract nonce from ID token claims
	var claims struct {
		Nonce string `json:"nonce"`
	}
	if err := idToken.Claims(&claims); err != nil {
		return map[string]interface{}{
			"verified":        false,
			"error":           "Failed to extract claims: " + err.Error(),
			"signature_valid": true,
		}, nil
	}

	// Properly verify nonce matches
	nonceMatch := false
	if nonce != "" && claims.Nonce != "" {
		nonceMatch = (claims.Nonce == nonce)
	}

	details := map[string]interface{}{
		"verified":        true,
		"signature_valid": true,
		"issuer_match":    idToken.Issuer == c.config.Issuer,
		"audience_match":  containsString(idToken.Audience, c.config.ClientID),
		"nonce_match":     nonceMatch,
		"nonce_expected":  nonce,
		"nonce_actual":    claims.Nonce,
		"not_expired":     true,
	}

	return details, nil
}

// FetchUserInfo fetches the user profile from the userinfo endpoint.
func (c *Client) FetchUserInfo(ctx context.Context, accessToken string) (map[string]interface{}, error) {
	userInfo, err := c.provider.UserInfo(ctx, oauth2.StaticTokenSource(&oauth2.Token{
		AccessToken: accessToken,
		TokenType:   "Bearer",
	}))
	if err != nil {
		// Fallback for Microsoft: try MS Graph /me endpoint
		if strings.Contains(c.config.Issuer, "microsoftonline.com") {
			log.Printf("UserInfo endpoint failed, trying MS Graph API as fallback")
			return fetchMSGraphProfile(ctx, accessToken)
		}
		return nil, fmt.Errorf("userinfo request failed: %w", err)
	}

	var claims map[string]interface{}
	if err := userInfo.Claims(&claims); err != nil {
		return nil, fmt.Errorf("failed to parse userinfo claims: %w", err)
	}

	// For Microsoft: UserInfo endpoint doesn't include picture, fetch it separately
	if strings.Contains(c.config.Issuer, "microsoftonline.com") {
		log.Printf("Fetching additional profile data from MS Graph API for picture")
		if photo, err := fetchMSGraphPhoto(ctx, accessToken); err == nil && photo != "" {
			claims["picture"] = photo
			log.Printf("Profile photo added to userinfo claims")
		} else if err != nil {
			log.Printf("Failed to fetch profile photo: %v", err)
		}
	}

	return claims, nil
}

func fetchMSGraphProfile(ctx context.Context, accessToken string) (map[string]interface{}, error) {
	req, err := http.NewRequestWithContext(ctx, "GET", "https://graph.microsoft.com/v1.0/me", nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("MS Graph request failed: %w", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	var profile map[string]interface{}
	if err := json.Unmarshal(body, &profile); err != nil {
		return nil, fmt.Errorf("failed to parse MS Graph response: %w", err)
	}

	// Try to fetch profile photo
	// Note: This requires "ProfilePhoto.Read.All" permission with admin consent
	// or "User.Read" with proper delegated permissions
	if photo, err := fetchMSGraphPhoto(ctx, accessToken); err == nil && photo != "" {
		profile["picture"] = photo
		log.Printf("Profile photo fetched successfully, data URI length: %d", len(photo))
	} else if err != nil {
		log.Printf("Failed to fetch profile photo: %v", err)
		// Continue without photo - not critical for demo
	}

	return profile, nil
}

// fetchMSGraphPhoto fetches the user's profile photo from Microsoft Graph API
func fetchMSGraphPhoto(ctx context.Context, accessToken string) (string, error) {
	photoURL := "https://graph.microsoft.com/v1.0/me/photo/$value"
	log.Printf("Fetching profile photo from: %s", photoURL)

	req, err := http.NewRequestWithContext(ctx, "GET", photoURL, nil)
	if err != nil {
		return "", err
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		log.Printf("HTTP request failed: %v", err)
		return "", err
	}
	defer resp.Body.Close()

	log.Printf("Photo API response status: %d", resp.StatusCode)

	if resp.StatusCode == http.StatusUnauthorized {
		// 401: Try alternative approach or skip
		log.Printf("401 Unauthorized when fetching photo - token might not have sufficient permissions")
		return "", fmt.Errorf("unauthorized: need User.Read permission")
	}

	if resp.StatusCode == http.StatusNotFound {
		// 404: User has no profile photo
		log.Printf("User has no profile photo (404)")
		return "", nil
	}

	if resp.StatusCode != http.StatusOK {
		// Other errors
		bodyBytes, _ := io.ReadAll(resp.Body)
		log.Printf("Photo API error response: %s", string(bodyBytes))
		return "", fmt.Errorf("photo not available: status %d", resp.StatusCode)
	}

	photoBytes, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", err
	}

	// Convert to base64 data URI
	contentType := resp.Header.Get("Content-Type")
	if contentType == "" {
		contentType = "image/jpeg" // Default to JPEG
	}

	base64Photo := base64.StdEncoding.EncodeToString(photoBytes)
	dataURI := fmt.Sprintf("data:%s;base64,%s", contentType, base64Photo)

	return dataURI, nil
}

func decodeJWTParts(rawToken string) (*model.IDTokenClaims, error) {
	parts := strings.Split(rawToken, ".")
	if len(parts) != 3 {
		return nil, fmt.Errorf("invalid JWT: expected 3 parts, got %d", len(parts))
	}

	header, err := decodeBase64JSON(parts[0])
	if err != nil {
		return nil, fmt.Errorf("failed to decode JWT header: %w", err)
	}

	payload, err := decodeBase64JSON(parts[1])
	if err != nil {
		return nil, fmt.Errorf("failed to decode JWT payload: %w", err)
	}

	return &model.IDTokenClaims{
		Header:    header,
		Payload:   payload,
		Signature: parts[2],
	}, nil
}

func decodeBase64JSON(s string) (map[string]interface{}, error) {
	data, err := base64.RawURLEncoding.DecodeString(s)
	if err != nil {
		return nil, err
	}

	var result map[string]interface{}
	if err := json.Unmarshal(data, &result); err != nil {
		return nil, err
	}

	return result, nil
}

func containsString(slice []string, s string) bool {
	for _, v := range slice {
		if v == s {
			return true
		}
	}
	return false
}
