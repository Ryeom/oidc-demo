package model

// MaskTokenResult masks sensitive fields before sending to the frontend.
func MaskTokenResult(result *TokenResult) map[string]interface{} {
	masked := map[string]interface{}{
		"access_token":   result.AccessToken,
		"id_token":       result.IDToken,
		"token_type":     result.TokenType,
		"expires_in":     result.ExpiresIn,
		"id_token_claims": result.IDTokenClaims,
	}

	if result.RefreshToken != "" {
		masked["refresh_token"] = "****MASKED****"
	}

	return masked
}
