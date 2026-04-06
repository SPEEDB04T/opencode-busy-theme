# OpenCode Busy Theme

OpenCode Busy Theme is a third-party TUI plugin and theme bundle for OpenCode. It automatically swaps to a distinct theme while the agent is busy or thinking, then restores your normal theme when the agent returns to idle.

> [!IMPORTANT]
> OpenCode Busy Theme is a third-party community project for the OpenCode TUI. It is not built by the OpenCode team and is not affiliated with or endorsed by them.

## Summary

- Plugin id: `community.busy-theme`
- Release archive: `opencode-busy-theme-v0.1.0.tar.gz`
- Checksum file: `opencode-busy-theme-v0.1.0.sha256`
- Shipped plugin entry: `index.js`
- Shipped themes: `themes/busy-default.json`, `themes/busy-dimmed.json`
- Shipped install note: `INSTALL.md`

## Non-affiliation note

This repo is maintained outside the OpenCode project. Treat it like any other community package, review the files you install, and use the release bundle exactly as shipped.

## Compatibility

OpenCode Busy Theme currently publishes the compatibility placeholder below. Keep this value exactly as written anywhere you reference supported OpenCode versions until the range is validated.

```json
{
  "engines": {
    "opencode": "TODO_VALIDATED_OPENCODE_RANGE"
  }
}
```

## Install

Version 1 supports manual or local installation only. There is no package manager install flow for this release.

1. Download `opencode-busy-theme-v0.1.0.tar.gz` and `opencode-busy-theme-v0.1.0.sha256` from the release page.
2. Verify the archive checksum.
3. Extract the archive somewhere you control.
4. Point your OpenCode `tui.json` at the extracted `index.js` file.
5. Select a bundled theme, `busy-default` or `busy-dimmed`.

After extraction, the bundle layout should look like this:

```text
opencode-busy-theme-v0.1.0/
├── index.js
├── INSTALL.md
├── LICENSE
└── themes/
    ├── busy-default.json
    └── busy-dimmed.json
```

## Config

Use a local plugin path in `tui.json`. The example below assumes you extracted the archive into `~/.config/opencode/vendor/opencode-busy-theme-v0.1.0/`.

```json
{
  "$schema": "https://opencode.ai/tui.json",
  "plugin": ["~/.config/opencode/vendor/opencode-busy-theme-v0.1.0/index.js"],
  "theme": "busy-default"
}
```

To use the dimmed variant instead, switch only the theme name:

```json
{
  "$schema": "https://opencode.ai/tui.json",
  "plugin": ["~/.config/opencode/vendor/opencode-busy-theme-v0.1.0/index.js"],
  "theme": "busy-dimmed"
}
```

## Behavior

The plugin listens to OpenCode session events:

- **`session.status`** — when the agent status changes to `busy` or `retry`, the plugin immediately swaps to `busy-default`.
- **`session.idle`** — when the agent returns to idle, the plugin restores your previously selected theme.
- **`message.updated`** — as a secondary signal, a new assistant message without a `completed` timestamp also triggers the busy theme.

Both `busy-default` and `busy-dimmed` are installed from the bundled `themes/` directory on plugin load.

## Development

```bash
bun install
bun run build
```

The build updates the generated release files: `release/index.js`, `release/INSTALL.md`, and bundled themes under `release/themes/`.

## Troubleshooting

- If OpenCode does not load the plugin, confirm the `plugin` entry points to the extracted `index.js` file, not the archive itself.
- If the theme does not swap on busy/idle, confirm both `themes/busy-default.json` and `themes/busy-dimmed.json` exist next to the extracted `index.js`.
- If you move the extracted folder, update the `plugin` path in `tui.json` to match the new location.
- If colors look wrong, make sure your terminal supports truecolor.

## License

This project is released under the MIT License. See `LICENSE` in the repo or release bundle.
