package oidc

import (
	"fmt"
	"os"
	"strings"
)

type ProviderConfig struct {
	Name         string   `json:"name"`
	Issuer       string   `json:"issuer"`
	ClientID     string   `json:"-"`
	ClientSecret string   `json:"-"`
	RedirectURL  string   `json:"redirect_url"`
	Scopes       []string `json:"scopes"`
}

// LoadProviders reads OIDC_PROVIDERS and each provider's config from env.
// Format: OIDC_PROVIDERS=microsoft,google,kakao
//
//	OIDC_{NAME}_ISSUER, OIDC_{NAME}_CLIENT_ID, OIDC_{NAME}_CLIENT_SECRET
func LoadProviders() []ProviderConfig {
	redirectURL := os.Getenv("OIDC_REDIRECT_URL")
	if redirectURL == "" {
		redirectURL = "http://localhost:8080/api/callback"
	}

	names := os.Getenv("OIDC_PROVIDERS")
	if names == "" {
		return nil
	}

	var providers []ProviderConfig
	for _, name := range strings.Split(names, ",") {
		name = strings.TrimSpace(name)
		if name == "" {
			continue
		}

		prefix := fmt.Sprintf("OIDC_%s_", strings.ToUpper(name))
		issuer := os.Getenv(prefix + "ISSUER")
		clientID := os.Getenv(prefix + "CLIENT_ID")
		clientSecret := os.Getenv(prefix + "CLIENT_SECRET")

		if issuer == "" || clientID == "" {
			continue
		}

		// Per-provider redirect URL override, fallback to global default
		providerRedirect := os.Getenv(prefix + "REDIRECT_URL")
		if providerRedirect == "" {
			providerRedirect = redirectURL
		}

		// Microsoft needs User.Read scope for Graph API
		scopes := []string{"openid", "profile", "email"}
		if name == "microsoft" {
			scopes = append(scopes, "User.Read")
		}

		providers = append(providers, ProviderConfig{
			Name:         name,
			Issuer:       issuer,
			ClientID:     clientID,
			ClientSecret: clientSecret,
			RedirectURL:  providerRedirect,
			Scopes:       scopes,
		})
	}

	return providers
}
