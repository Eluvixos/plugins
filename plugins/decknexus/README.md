# DeckNexus Plugin for EluvixOS

Self-service Headscale portal (`portal.<your-domain>`) integrated with EluvixOS's OpenLDAP directory and Headscale ACL policy engine.

## Prerequisite
Requires the **Headscale** plugin (`headscale`) to be enabled on the EluvixOS appliance.

## Features
- **My Decks:** Pre-Auth Key generator with QR codes, `mkey:` registration, and per-user device lifecycle management.
- **The Nexus:** Live multi-network access matrix showing private subnets reachable behind EluvixOS firewalls.
- **Groups & Firewall ACLs:** Manage OpenLDAP `posixGroup` memberships and push group-to-CIDR Headscale ACL policies atomically.
- **Fail-closed defaults:** Self-signup, password reset, and self-service password change are all disabled by default unless explicitly opted in.
