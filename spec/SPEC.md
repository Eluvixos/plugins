# EluvixOS Plugins Catalog (`Eluvixos/plugins`) — System Specification

> **Governance Notice:** This specification is locked inside `spec/SPEC.md` (symlinked at `SPEC.md`) and verified by `repospec verify` and `repospec lint SPEC.md --strict`. In Code Mode, treat every invariant and worked example below as an immutable contract.

## 1. Purpose & Scope

`Eluvixos/plugins` is the official plugin registry for EluvixOS. Each plugin lives in `plugins/<plugin-id>/` with its canonical `plugin.json` manifest, `config.schema.json`, `compile/` DesiredState-to-config compiler, `README.md`, and `CHANGELOG.md`. There is no dynamic runtime plugin loader; manifests and compilers are validated here and consumed at EluvixOS build time. The generated index `catalog.json` is never hand-edited.

## 2. Core Capabilities & Requirements

1. **Catalog Validation (`scripts/validate-catalog.mjs --check`, `catalog.schema.json`)**:
   - Every directory under `plugins/` must contain a valid `plugin.json` matching `catalog.schema.json` and the Go reader's strict field set (`DisallowUnknownFields`). Only `nftHooks` and `menuEntry` are TS-side exceptions.
   - `id` must match `^[a-z0-9-]+$`, remain globally unique, and never begin with `core-`. `category` cannot be `core_role`.
   - `dependencies[]` entries must resolve to an id in this catalog, a monorepo core id (`core-firewall`, `core-nas`, `core-k3s`, `core-virt`, `core-vigilante`), or a known monorepo plugin id (`directory-ldap`, `headscale`).
   - `binaries[]` entries must carry a real 64-hex `sha256` digest pin. Missing pins or placeholder markers fail validation closed.
   - Running with `--check` MUST fail non-zero if `catalog.json` drifts from the manifests instead of rewriting it.
2. **Capability Schema (`provides` / `conflicts`)**:
   - `provides[]` lists unique capability names matching `^[a-z0-9-]+$` (for example: `dns-authority` provides `dns-authority`; `mail-gateway` provides `mail`).
   - `conflicts[]` lists unique plugin ids matching `^[a-z0-9-]+$` and MUST NOT include the plugin's own `id`.
   - Current catalog entries: `caching-proxy` (`1.0.0`), `decknexus` (`0.1.0`, depends on `directory-ldap` and `headscale`), `dns-authority` (`0.1.0`, provides `dns-authority`), `mail-gateway` (`1.1.0`, provides `mail`), `netboot-pxe` (`1.0.0`), and `reverse-proxy-waf` (`1.0.0`).
3. **Canonical `/etc/eluvixos/*` Emission (`plugins/*/compile/index.ts`)**:
   - Plugin-owned configuration and credential references emit under `/etc/eluvixos/*` with explicit permissions and fail-closed defaults:
     - `decknexus`: `/etc/eluvixos/decknexus/decknexus.env` (`0600`), `/etc/eluvixos/caddy.d/decknexus.caddy` (`0644`), and key-file references `/etc/eluvixos/decknexus/headscale-api.key`, `ldap-bind.secret`, and `session.secret`.
     - `reverse-proxy-waf`: TLS certificate and key references under `/etc/eluvixos/certs/<stem>.pem` (reserved stems `ca`, `hub`, and `release-signing` fall back to `axonwall-waf-default`).
   - Distro-standard daemon configuration targets (`/etc/bind/named.conf`, `/etc/postfix/*`, `/etc/dovecot/*`, `/etc/rspamd/*`, `/etc/squid/squid.conf`, `/etc/default/tftpd-hpa`, `/etc/nginx/conf.d/axonwall-waf.conf`) are emitted strictly deterministically with header comments marking them EluvixOS-managed.

## 3. Worked Input/Output Examples

### Example 1: Validate Catalog Synchrony (CI Mode)

**Command / Input:**
```bash
node scripts/validate-catalog.mjs --check
```

**Expected Output:**
```text
catalog valid: 6 plugin(s)
```
Exit code: `0`.

### Example 2: Run Validator Test Suite

**Command / Input:**
```bash
node --test scripts/validate-catalog.test.mjs
```

**Expected Output:**
All validator assertions pass (rejecting unknown manifest fields, `core-` ids, self-conflicts, unpinned binary hashes, and drifted `catalog.json`). Exit code: `0`.

### Example 3: Reject Self-Conflict in `plugin.json`

**Command / Input:**
A plugin manifest with `"id": "dns-authority"` and `"conflicts": ["dns-authority"]`, verified via `node scripts/validate-catalog.mjs --check`.

**Expected Output:**
Validation fails with error message containing `dns-authority: conflicts must not include the plugin's own id` and exit code `1`.

## 4. Edge & Error Cases

- Hand-editing `catalog.json` without updating the corresponding `plugins/*/plugin.json` causes `node scripts/validate-catalog.mjs --check` to exit non-zero.
- `binDirs` entries containing absolute paths, `..`, or empty segments fail validation.
- `env` keys outside `^[A-Za-z_][A-Za-z0-9_]*$` fail validation.
- Unresolved `dependencies[]` entries fail validation naming the offending plugin id.
- Reserved certificate stems (`ca`, `hub`, `release-signing`) in `reverse-proxy-waf` never overwrite appliance root keys.

## 5. Anti-Erosion & Module Boundaries

- `scripts/validate-catalog.mjs` is the sole generator and verifier of `catalog.json`; plugins never mutate sibling plugin directories or `catalog.json` directly.
- Each plugin isolates its manifest (`plugin.json`), schema (`config.schema.json`), pure DesiredState compiler (`compile/index.ts`), and unit tests (`compile/*.test.ts`) inside `plugins/<plugin-id>/`.
- Keep compiler and validator functions cohesive (`<= 80` lines target, `p95 <= 50` lines) with zero unpinned binary downloads or plaintext inline secrets in generated configs.
