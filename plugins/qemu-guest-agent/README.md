# QEMU Guest Agent (`qemu-guest-agent`)

Installs and enables the **QEMU Guest Agent** (`qemu-ga`) inside EluvixOS virtual machines running on Proxmox VE, KVM/QEMU, or libvirt.

## Capabilities

- Clean ACPI-free guest shutdown and reboot initiated by the hypervisor
- Filesystem freeze/thaw (`fsfreeze`) coordination during live backups and snapshots
- Hostname, OS, and network interface IP reporting back to the hypervisor UI/API

## Packages & Service

- **Packages:** `qemu-guest-agent` (Debian, Alpine, Arch)
- **CLI Binary:** `qemu-ga`
- **Systemd Unit:** `qemu-guest-agent`
- **Firewall:** None — communicates over virtio-serial (`/dev/virtio-ports/org.qemu.guest_agent.0`)

## Hypervisor Requirement

The VM must have the QEMU Guest Agent virtio-serial channel enabled on the host (e.g., **Proxmox VE:** VM → *Options* → *QEMU Guest Agent* → *Enabled*, or libvirt `<channel type='unix'>` targeting `org.qemu.guest_agent.0`).

## Zero-Shell Edge UKI Support (`v1.1.0+` / Edge UKI `v0.31.0+`)

On **Axonwall Zero-Shell Edge UKI** appliances (`sku-vm-virtio`, `CONFIG_VIRTIO_CONSOLE=y`), a 100% pure-Go (`CGO_ENABLED=0`) QEMU Guest Agent is embedded directly inside PID 1 — no `glibc`, `udev`, or `/bin/sh` required:

- Auto-discovers `/sys/class/virtio-ports/*/name == "org.qemu.guest_agent.0"` and symlinks `/dev/virtio-ports/org.qemu.guest_agent.0 -> ../<vport>`.
- **Supported:** `guest-sync-delimited`, `guest-sync`, `guest-ping`, `guest-info`, `guest-get-host-name`, `guest-get-osinfo`, `guest-network-get-interfaces`, `guest-get-time`, `guest-get-timezone`, `guest-get-users`, `guest-get-fsinfo`, `guest-fsfreeze-{status,freeze,thaw}` (with 60s auto-thaw watchdog), and `guest-shutdown`.
- **Hardened / Disabled (`CommandDisabled`):** `guest-exec`, `guest-exec-status`, `guest-file-open/close/read/write/seek/flush`, and `guest-set-user-password`.
- Live status is exposed in `/api/v1/status` (`qga.active`, `qga.device`, `qga.requestsHandled`) and Hub `TELEMETRY_REPORT` payloads.

## Verification

```bash
systemctl status qemu-guest-agent
test -e /dev/virtio-ports/org.qemu.guest_agent.0 && echo "virtio-serial channel present"
```
