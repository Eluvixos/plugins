# plugins

Plugins for EluvixOS.

This repo holds EluvixOS's plugins — one plugin per directory under
`plugins/`, each containing everything that moves with it: its manifest
(`plugin.json`), user docs, DesiredState config schema, DesiredState →
config compiler (`compile/`), bespoke daemon logic (`daemon/`, only if
the plugin needs it), and console UI (`ui/`, only if the plugin owns
UI beyond the generic plugins page). A machine-readable index,
`catalog.json`, is generated from the manifests by
`scripts/validate-catalog.mjs` — do not edit it by hand.

## What a plugin is

A plugin is declarative data plus code. There is no runtime plugin
loader or ABI: plugin definitions are compiled into the daemon binary
and the Next.js UI bundle at build time, and "installation" at runtime
means installing distro packages, downloading sha256-verified bundled
binaries, enabling systemd units, and writing the config files the
plugin's compiler produces. The full interface a plugin must satisfy
is in [docs/plugin-contract.md](docs/plugin-contract.md).

The contract was extracted in Batch 0 (monorepo PR
[Eluvixos/eluvixos #263](https://github.com/Eluvixos/eluvixos/pull/263),
merged 2026-12-07): a source-agnostic nft hook registry replaces the
static plugin-compiler imports, a Go manifest reader builds
`PluginDefinition` values from `plugin.json`, and a CI drift gate
asserts the TypeScript manifest and the Go definition agree. Batch 1
moved the "nft four" end to end (`reverse-proxy-waf`,
`caching-proxy`, `netboot-pxe`, `mail-gateway`), one PR per plugin.
The capability program then added `provides`/`conflicts` capability
metadata, the `dns-authority` plugin, and submission/DKIM/relay for
`mail-gateway` (PR #1, merged 2026-12-13).

## Catalog

`catalog.json` is the generated index; this table mirrors the
manifests in `plugins/*/plugin.json` (the validator regenerates
`catalog.json` from them — if they disagree, the manifests win).

| Plugin | Version | Provides | Dependencies |
| ------ | ------- | -------- | ------------ |
| `caching-proxy` | 1.0.0 | — | — |
| `decknexus` | 0.1.0 | — | `directory-ldap`, `headscale` (monorepo plugins) |
| `dns-authority` | 0.1.0 | `dns-authority` | — |
| `mail-gateway` | 1.1.0 | `mail` | — |
| `netboot-pxe` | 1.0.0 | — | — |
| `qemu-guest-agent` | 1.0.0 | — | — |
| `reverse-proxy-waf` | 1.0.0 | — | — |

Capability boundaries, so the catalog is not over-read: there is no
`freeipa` or enterprise-mailbox plugin in this catalog yet (the
enterprise tier is designed, its runtime is unverified, and
`mail-gateway` stays the edge MX filter in front of it — it has no
mailboxes), no lightweight Kerberos plugin (Kerberos is
enterprise-tier only), and no VOIP plugin (dropped from the
capability program). The `dns-authority` and `mail-gateway`
changelogs record the monorepo-side wiring still required before
those features are live on an appliance; live BIND/Kea and
Postfix/Dovecot/Rspamd behaviour is unverified until then.

## Layout

```
plugins/
  README.md                  # this file
  CONTRIBUTING.md            # review bar
  LICENSE                    # GPL-2.0-or-later, matching the monorepo
  catalog.json               # generated index (do not edit by hand)
  catalog.schema.json        # JSON Schema for a plugin manifest
  plugins/
    <plugin-id>/             # e.g. plugins/reverse-proxy-waf/
      plugin.json            # the manifest (the canonical definition)
      README.md              # user-facing doc
      config.schema.json     # the plugin's DesiredState section schema
      compile/               # TS DesiredState→config compiler + tests
      daemon/                # Go code, ONLY if the plugin has bespoke logic
      ui/                    # console pages, ONLY if the plugin owns UI
      tests/                 # cross-cutting tests that move with the plugin
      CHANGELOG.md           # per-plugin changelog
  templates/
    plugin-template/         # scaffold for a new plugin
  scripts/
    new-plugin.sh            # `new-plugin.sh <id>` — scaffold a plugin
    validate-catalog.mjs     # validate every plugin.json + regenerate catalog.json
    validate-catalog.test.mjs # validator tests (node --test)
  docs/
    plugin-contract.md       # the interface a plugin must satisfy
  .github/workflows/
    ci.yml                   # validate catalog, run validator tests
```

## How the app consumes plugins

Build-time, via a git submodule — the house pattern (the monorepo
already pins `eluvix.com` the same way). The monorepo build reads
`plugins/<id>/plugin.json` (and TS `compile/` sources) from the
submodule path. Nothing changes in the `.deb`/ISO at runtime: the
daemon binary and UI bundle still contain the plugins compiled in;
install still downloads distro packages/binaries on demand. The
submodule gitlink in the monorepo commit is the pin — a monorepo
release pins every plugin version exactly. Each plugin versions
independently with semver in `plugin.json#version` (the version of the
plugin's own integration); upstream-app versions stay inside the
manifest as today.

## Multi-source: custom plugin repos

The contract is multi-source from the start. EluvixOS can track
additional plugin repos beyond this one (see the custom plugin repos
design, `~/scratch/plugins-custom-repos-design.md` in the monorepo
workspace, and `docs/plugin-contract.md` §9): every plugin carries a
`source` provenance block (repo, URL, pinned ref, official flag,
reserved verification fields); ids are a single global namespace with
official-wins by default and explicit override only; update tracking is
per-repo. This repo's tooling is source-agnostic — no hardcoded
`axonwall/plugins` URLs, no assumption that the repo is the official
one — so a custom repo can copy the template and pass validation with
zero edits to the tooling.

## Building your own plugin repo

Want to write plugins without forking this repo? Start from the worked
example: [Eluvixos/example_plugins](https://github.com/Eluvixos/example_plugins)
— a complete custom plugin repo with one real demo plugin
(`example-hello`), its catalog, schema, validator, and CI.

- [Authoring guide](https://github.com/Eluvixos/example_plugins/blob/main/docs/adding-a-custom-plugin-repo.md) — how to structure a custom plugin repo, the manifest fields, signing and trust, validation, update tracking, and offline.
- [SPEC.md](https://github.com/Eluvixos/example_plugins/blob/main/SPEC.md) — the normative specification of the custom plugin repo format.
- [docs/plugin-contract.md](docs/plugin-contract.md) — the plugin interface contract this repo's plugins satisfy.

Note: the appliance-side registration facility (DesiredState
`pluginRepos[]`, console UI, daemon polling) is designed but not yet
built — these docs describe repo-authoring, which is what you can do
today.

## Proposing a plugin

See [CONTRIBUTING.md](CONTRIBUTING.md). In short: scaffold it with
`scripts/new-plugin.sh <id>`, fill in the manifest (every field is
validated — see `catalog.schema.json`), write the compiler and tests,
and open a PR. A plugin proposal is reviewed like monorepo code:
tests, no secrets, real sha256 pins (no `SHA256_TODO_*` markers in a
published catalog — the daemon fails closed on them).
