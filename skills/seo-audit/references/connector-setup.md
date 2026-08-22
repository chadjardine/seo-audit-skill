# Ahrefs Connector Setup (for team members who don't have it yet)

If the Ahrefs tools aren't available at all in this conversation (tool_search finds nothing Ahrefs-related — different from a connected-but-timing-out server, which Phase 0 of the SKILL covers), the user needs to connect Ahrefs first. Walk them through the steps below conversationally, one path at a time — don't dump this whole file at them. The Ahrefs connector has historically NOT appeared in Claude's built-in connector directory for everyone, so the custom-connector path is the reliable default. Check the directory first anyway; it's the easiest path when present.

## Prerequisites (both paths)

- An Ahrefs account with API access on the workspace (Enterprise plan or an API add-on; API units are consumed per call — see the unit budget in the SKILL).
- The user must be signed in to Ahrefs in their browser when authorizing. Signed-out sessions cause the connector to stall with 4-minute timeouts, sometimes after a few successful calls.
- On Claude Team/Enterprise plans, only an org Owner can add a custom connector for the organization; after that, each team member connects and enables it individually. If the user isn't an Owner and the connector isn't listed, they need to ask whoever administers the Claude workspace.

## Path A — Directory connector (check this first)

1. In Claude, open Settings → Connectors and click "+" / Browse connectors.
2. Search "Ahrefs". If a card appears: click Connect, choose the Ahrefs workspace and account, and click Allow in the consent popup.
3. Enable the connector in the chat's tools/search menu, then verify with the Phase 0 health-check call.

## Path B — Custom connector via Ahrefs' hosted MCP server (the usual path)

No local install, works on claude.ai web and desktop, and once added it also becomes available on mobile.

1. In Claude, open Settings → Connectors → "Add custom connector".
2. Name: `Ahrefs`. Remote MCP server URL: `https://api.ahrefs.com/mcp/mcp`
3. Click Add, then Connect. Authentication is OAuth: a browser window opens to Ahrefs — sign in, pick the workspace, and Allow. No API key is pasted anywhere in this path.
4. Enable the connector in the chat's tools menu. If the connector permission mode is "Always ask", every query will pause for approval; "Allow unsupervised" runs the audit without interruptions — recommended for this skill since all calls are read-only.
5. Verify: run the Phase 0 health check (site-explorer-backlinks-stats on any domain). A result in seconds means it's live.

## Path C — Local MCP server in Claude Desktop (legacy / fallback)

Only needed if the hosted endpoint is unavailable. Desktop app only; requires Node.js.

1. Install Node.js LTS from nodejs.org, then confirm in a terminal: `node -v` and `npm -v` both print versions. (Windows: if npm isn't found, the installer didn't add it to PATH — rerun the installer.)
2. Get an Ahrefs API key from the Ahrefs dashboard (Account settings → API keys) — treat it like a password; don't paste it into chats.
3. In Claude Desktop: Settings → Developer → Edit config, which opens `claude_desktop_config.json`. Add:

```json
{
  "mcpServers": {
    "ahrefs": {
      "command": "npx",
      "args": ["--prefix=~/.global-node-modules", "@ahrefs/mcp"],
      "env": { "API_KEY": "YOUR_API_KEY_HERE" }
    }
  }
}
```

4. Replace YOUR_API_KEY_HERE with the real key, save, and fully quit and reopen Claude Desktop (toggling settings doesn't restart local servers).
5. Enable the tools in the chat settings dropdown and run the Phase 0 health check.

## Troubleshooting quick hits

- Tools missing entirely → connector not added or not enabled for this chat: check the tools menu toggle first, then Settings → Connectors.
- 4-minute timeouts after some successful calls → signed out of Ahrefs (Path B) or a stuck local process (Path C: quit and reopen the app). See Phase 0 in the SKILL.
- Instant "Tool execution failed" → schema error, not a connection problem; see the error-handling section of ahrefs-field-notes.md.
- Calls fail only on Brand Radar tools → those need a Brand Radar report configured in Ahrefs; not a connector problem.
- Everything connects but every call errors → check API unit balance and that the authorized workspace actually has API access.
