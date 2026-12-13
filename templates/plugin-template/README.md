# Example Plugin

An example plugin. Replace this file with the plugin's user-facing
documentation: what it does, how to install and configure it, which
ports it listens on, and how to troubleshoot it.

## Install

Enable the plugin from the console (**Appliance Roles & Plugin Store**)
or with `axonwallctl`. The daemon installs the plugin's distro
packages (see `packages` in `plugin.json`), verifies any bundled
binaries against their sha256 pins, enables its systemd units, and
writes the config files its compiler produces.

## Capability metadata

`plugin.json` carries `provides` / `conflicts` (both `[]` in the
template). Fill in `provides` only if this plugin is a provider of
a two-tier capability (e.g. `dns-authority`, `mail`); the active
provider is selected by the monorepo's DesiredState backend enums,
so `provides` alone selects nothing. `conflicts` lists plugin ids
this plugin cannot run alongside (they need not be in this
catalog). Do not add a hard `dependencies` entry on a capability
provider just because the plugin consumes that capability — the
backend selection is monorepo-side. If the plugin owns DNS
records, declare them (see "DNS record declarations" in
`docs/plugin-contract.md`) instead of writing zone files, and
never put a secret or placeholder key in a declaration.

## Configuration

The plugin's DesiredState section is `<plugin-id>` (the section schema
lives in the monorepo's `DesiredStateSchema` until config schemas are
federated — see `docs/plugin-contract.md`). Document every option here.

## Ports

| Port | Protocol | Purpose |
| ---- | -------- | ------- |
| —    | —        | (list the plugin's listener ports, or delete this table) |

## Troubleshooting

- (common failure 1 and how to fix it)
- (common failure 2 and how to fix it)
