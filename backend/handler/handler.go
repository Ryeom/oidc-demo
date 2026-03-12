package handler

import (
	"fmt"
	"net/http"

	"github.com/labstack/echo/v4"

	"github.com/ryeom/oidc-demo/backend/oidc"
	"github.com/ryeom/oidc-demo/backend/session"
)

type Handler struct {
	Sessions *session.Manager
	Registry *oidc.Registry
}

func NewHandler(sessions *session.Manager, registry *oidc.Registry) *Handler {
	return &Handler{
		Sessions: sessions,
		Registry: registry,
	}
}

// Providers returns the list of configured IdPs.
// GET /api/providers
func (h *Handler) Providers(c echo.Context) error {
	return c.JSON(http.StatusOK, h.Registry.ProviderInfos())
}

// Callback handles the OAuth2 redirect from the IdP.
// GET /api/callback?code=...&state=...
func (h *Handler) Callback(c echo.Context) error {
	code := c.QueryParam("code")
	state := c.QueryParam("state")
	errParam := c.QueryParam("error")

	if errParam != "" {
		errDesc := c.QueryParam("error_description")
		return c.HTML(http.StatusBadRequest, fmt.Sprintf(`<!DOCTYPE html>
<html><body style="font-family:system-ui;background:#0a0a0a;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;margin:0">
<div style="text-align:center">
<h2 style="color:#ef4444">Authentication Error</h2>
<p>%s: %s</p>
</div></body></html>`, errParam, errDesc))
	}

	if code == "" || state == "" {
		return c.HTML(http.StatusBadRequest, `<!DOCTYPE html>
<html><body style="font-family:system-ui;background:#0a0a0a;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;margin:0">
<div style="text-align:center"><h2 style="color:#ef4444">Missing code or state parameter</h2></div>
</body></html>`)
	}

	sess, ok := h.Sessions.GetByState(state)
	if !ok {
		return c.HTML(http.StatusBadRequest, `<!DOCTYPE html>
<html><body style="font-family:system-ui;background:#0a0a0a;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;margin:0">
<div style="text-align:center"><h2 style="color:#ef4444">Session not found for this state</h2></div>
</body></html>`)
	}

	select {
	case sess.CodeReceived <- code:
	default:
	}

	return c.HTML(http.StatusOK, `<!DOCTYPE html>
<html><body style="font-family:system-ui;background:#0a0a0a;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;margin:0">
<div style="text-align:center">
<div style="font-size:48px;margin-bottom:16px">&#10003;</div>
<h2 style="color:#22c55e">Authorization Code Received!</h2>
<p style="color:#9ca3af">This window will close automatically...</p>
</div>
<script>setTimeout(()=>window.close(),1500)</script>
</body></html>`)
}

// Health returns a simple health check.
func (h *Handler) Health(c echo.Context) error {
	return c.JSON(http.StatusOK, map[string]string{"status": "ok"})
}
