package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"

	"github.com/mattermost/mattermost/server/public/plugin"
)

type C2DashboardPlugin struct {
    plugin.MattermostPlugin
}

func (p *C2DashboardPlugin) OnActivate() error {
    p.API.LogInfo("C2DashboardPlugin activated")
    return nil
}

func (p *C2DashboardPlugin) ServeHTTP(c *plugin.Context, w http.ResponseWriter, r *http.Request) {
    switch r.URL.Path {
    case "/incidents":
        p.proxyC2Request(w, r, "/api/incidents")
    case "/readiness-levels":
        p.proxyC2Request(w, r, "/api/readiness-levels")
    case "/config":
        p.handleConfig(w, r)
    case "/units/readiness":
        p.handleUnitsReadiness(w, r)
    case "/units/readiness/single":
        p.handleUnitReadinessSingle(w, r)
    default:
        http.NotFound(w, r)
    }
}

// proxyC2Request is a shared helper that proxies any GET request to Tony's C2 API
func (p *C2DashboardPlugin) proxyC2Request(w http.ResponseWriter, r *http.Request, path string) {
    if r.Method != http.MethodGet {
        http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
        return
    }

    config := p.API.GetUnsanitizedConfig()
    pluginConfig, ok := config.PluginSettings.Plugins["com.yourname.c2-dashboard"]
    if !ok {
        http.Error(w, "Plugin config not found", http.StatusInternalServerError)
        return
    }

    apiKeyRaw, ok := pluginConfig["c2apikey"]
    if !ok || apiKeyRaw == nil {
        http.Error(w, "C2 API key not configured", http.StatusInternalServerError)
        return
    }
    apiKey := apiKeyRaw.(string)

    baseUrlRaw, ok := pluginConfig["c2baseurl"]
    if !ok || baseUrlRaw == nil {
        http.Error(w, "C2 Base URL not configured", http.StatusInternalServerError)
        return
    }
    baseUrl := baseUrlRaw.(string)

    url := fmt.Sprintf("%s%s", baseUrl, path)
    req, err := http.NewRequest(http.MethodGet, url, nil)
    if err != nil {
        http.Error(w, "Failed to create request", http.StatusInternalServerError)
        return
    }
    req.Header.Set("X-Api-Key", apiKey)

    client := &http.Client{}
    resp, err := client.Do(req)
    if err != nil {
        p.API.LogError("Failed to call C2 API", "error", err.Error(), "path", path)
        http.Error(w, "Failed to call C2 API", http.StatusInternalServerError)
        return
    }
    defer resp.Body.Close()

    body, err := io.ReadAll(resp.Body)
    if err != nil {
        http.Error(w, "Failed to read response", http.StatusInternalServerError)
        return
    }

    w.Header().Set("Content-Type", "application/json")
    w.Write(body)
}

func (p *C2DashboardPlugin) handleConfig(w http.ResponseWriter, r *http.Request) {
    config := p.API.GetUnsanitizedConfig()
    pluginConfig := config.PluginSettings.Plugins["com.yourname.c2-dashboard"]

    interval := 60
    if v, ok := pluginConfig["refreshintervalseconds"]; ok && v != nil {
        if f, ok := v.(float64); ok {
            interval = int(f)
        }
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(map[string]int{"refreshInterval": interval})
}

// proxyC2WriteRequest handles POST/PUT requests to Tony's C2 API
func (p *C2DashboardPlugin) proxyC2WriteRequest(w http.ResponseWriter, r *http.Request, method string, path string) {
    config := p.API.GetUnsanitizedConfig()
    pluginConfig, ok := config.PluginSettings.Plugins["com.yourname.c2-dashboard"]
    if !ok {
        http.Error(w, "Plugin config not found", http.StatusInternalServerError)
        return
    }

    apiKeyRaw, ok := pluginConfig["c2apikey"]
    if !ok || apiKeyRaw == nil {
        http.Error(w, "C2 API key not configured", http.StatusInternalServerError)
        return
    }
    apiKey := apiKeyRaw.(string)

    baseUrlRaw, ok := pluginConfig["c2baseurl"]
    if !ok || baseUrlRaw == nil {
        http.Error(w, "C2 Base URL not configured", http.StatusInternalServerError)
        return
    }
    baseUrl := baseUrlRaw.(string)

    url := fmt.Sprintf("%s%s", baseUrl, path)
    req, err := http.NewRequest(method, url, r.Body)
    if err != nil {
        http.Error(w, "Failed to create request", http.StatusInternalServerError)
        return
    }
    req.Header.Set("X-Api-Key", apiKey)
    req.Header.Set("Content-Type", "application/json")

    client := &http.Client{}
    resp, err := client.Do(req)
    if err != nil {
        p.API.LogError("Failed to call C2 API", "error", err.Error(), "path", path)
        http.Error(w, "Failed to call C2 API", http.StatusInternalServerError)
        return
    }
    defer resp.Body.Close()

    body, err := io.ReadAll(resp.Body)
    if err != nil {
        http.Error(w, "Failed to read response", http.StatusInternalServerError)
        return
    }

    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(resp.StatusCode)
    w.Write(body)
}

// handleUnitsReadiness handles POST /units/readiness (bulk or single update)
func (p *C2DashboardPlugin) handleUnitsReadiness(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodPost {
        http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
        return
    }
    p.proxyC2WriteRequest(w, r, http.MethodPost, "/api/units/readiness")
}

// handleUnitReadinessSingle handles PUT /units/readiness/single/:unitId
// Frontend passes unitId as a query param since we can't do path params easily
func (p *C2DashboardPlugin) handleUnitReadinessSingle(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodPut {
        http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
        return
    }
    unitId := r.URL.Query().Get("unitId")
    if unitId == "" {
        http.Error(w, "unitId is required", http.StatusBadRequest)
        return
    }
    p.proxyC2WriteRequest(w, r, http.MethodPut, fmt.Sprintf("/api/units/%s/readiness", unitId))
}

func main() {
    plugin.ClientMain(&C2DashboardPlugin{})
}