package main

import (
	"github.com/mattermost/mattermost/server/public/plugin"
)

type C2DashboardPlugin struct {
    plugin.MattermostPlugin
}

func (p *C2DashboardPlugin) OnActivate() error {
    p.API.LogInfo("C2DashboardPlugin activated")
    return nil
}

func main() {
    plugin.ClientMain(&C2DashboardPlugin{})
}