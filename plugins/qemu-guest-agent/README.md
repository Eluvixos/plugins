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

## Verification

```bash
systemctl status qemu-guest-agent
test -e /dev/virtio-ports/org.qemu.guest_agent.0 && echo "virtio-serial channel present"
```
