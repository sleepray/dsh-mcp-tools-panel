# dsh-mcp-tools-panel

[简体中文](./README.md) · **English**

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

Open **Plugins → Add plugin** in DSH's left sidebar and paste:

```
github:sleepray/dsh-mcp-tools-panel
```

That installs the latest commit on the default branch. Desktop builds have no
`dsh` command, so this field is the way in; reinstall to upgrade.

**Pinned version**: append `#` and a full commit, and DSH marks the bundle
updatable so the plugin page can upgrade it later:

```
github:sleepray/dsh-mcp-tools-panel#f604cb5bdf913e15ca4564012abd26b8e5fe2406
```

Deployments with the CLI can also run:

```bash
dsh plugin add github:sleepray/dsh-mcp-tools-panel --profile desktop
```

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
