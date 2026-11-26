# dsh-mcp-tools-panel

[简体中文](./README.zh.md) · **English**

A DeepSeek Harness (DSH) plugin: a left-sidebar panel that lists every MCP
connection mounted in the current profile and gives each one its own on/off
switch.

DSH mounts MCP servers as ordinary Loader entries, so the only built-in place to
switch one is the plugin list — one row among hundreds, and each MCP server you
add is another entry to hunt for. This panel collects them in one place.

## Why it exists

An MCP server contributes its whole tool list to every session's prompt. A large
server (the REA MCP server ships 229 tools, ~340 KB of tool definitions, roughly
87k tokens) makes the first round of a new session wait for a full prefill. Being
able to switch such a server off when it is not needed is the difference between
a 3-second and a 15-second first token.

## Install

The package is not published to a registry. Install it from this repository:

```bash
dsh plugin add github:<owner>/dsh-mcp-tools-panel#<full-40-character-commit> --profile desktop
```

Pin a full commit rather than a branch or tag: DSH treats only commit-pinned Git
bundles as updatable.

You can also paste `github:<owner>/dsh-mcp-tools-panel` into the add-plugin field
of DSH's plugin page.

Requires DSH `>=0.2.1-rc.5 <0.3.0`.

## What the panel does

- Lists every Loader entry whose module is `@deepseek-ai/dsh-mcp-client`.
- Shows the entry name (`mcp-rea`, `mcp-github`, …), its module, and the saved
  state read live from the profile.
- Switches an entry by calling the profile's own
  `pluginManager.setPluginEnabled(entryId, next)` Remote — the same operation the
  plugin manager performs.
- Re-reads the profile after every switch, so the badge shows the saved state
  rather than the requested one.
- Reports what the plugin manager answered: applied, restart required,
  overridden by a higher-priority layer, or cancelled.

A switch changes what **later** sessions compose. A session that already started
keeps the tool list it loaded.

The panel adds no tool, no service and no state of its own. The profile patch
stays the single source of truth.

## Known limitations

- **Tool counts are not shown.** The plugin-manager Remote exposes entry
  identity and enabled state, not the number of tools a connection advertises.
  Showing it would need a Host-side addition.
- **Only plugin-manager rows.** Servers registered by an installed plugin at
  runtime, rather than by a profile patch row, may not be addressable here; the
  row then reports that it cannot be switched.
- **Entries DSH manages itself are read-only** and stay disabled in the panel.

## Uninstall

Remove it from the plugin page, or:

```bash
dsh plugin remove dsh-mcp-tools-panel --profile desktop
```

Removing the panel does not change the enabled state of any MCP connection.

## License

MIT
