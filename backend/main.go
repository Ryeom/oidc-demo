package main

import (
	"log"

	"github.com/joho/godotenv"
	"github.com/labstack/echo/v4"
	"github.com/labstack/echo/v4/middleware"

	"github.com/ryeom/oidc-demo/backend/handler"
	"github.com/ryeom/oidc-demo/backend/oidc"
	"github.com/ryeom/oidc-demo/backend/session"
)

func main() {
	// Load .env file (optional, won't error if missing)
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using environment variables")
	}

	// Load all provider configs from environment
	providers := oidc.LoadProviders()
	if len(providers) == 0 {
		log.Fatal("No OIDC providers configured. Set OIDC_PROVIDERS and per-provider env vars.")
	}

	// Initialize provider registry
	registry := oidc.NewRegistry()
	for _, cfg := range providers {
		if err := registry.Register(cfg); err != nil {
			log.Printf("WARNING: skipping provider %s: %v", cfg.Name, err)
			continue
		}
		log.Printf("OIDC provider registered: %s (issuer=%s)", cfg.Name, cfg.Issuer)
	}

	if len(registry.ProviderNames()) == 0 {
		log.Fatal("No OIDC providers could be initialized")
	}

	// Session manager
	sessMgr := session.NewManager()

	// Handler
	h := handler.NewHandler(sessMgr, registry)

	// Echo setup
	e := echo.New()
	e.HideBanner = true

	e.Use(middleware.Logger())
	e.Use(middleware.Recover())
	e.Use(middleware.CORSWithConfig(middleware.CORSConfig{
		AllowOrigins: []string{"http://localhost:5173"},
		AllowMethods: []string{echo.GET, echo.POST},
	}))

	// Routes
	e.GET("/ws", h.WebSocket)
	e.GET("/api/providers", h.Providers)
	e.GET("/api/health", h.Health)

	// Register callback handler on paths derived from provider redirect URLs
	for _, path := range registry.CallbackPaths() {
		e.GET(path, h.Callback)
		log.Printf("Callback route registered: %s", path)
	}

	// Serve frontend static files in production
	e.Static("/", "../frontend/dist")

	log.Println("Starting server on :8080")
	e.Logger.Fatal(e.Start(":8080"))
}
