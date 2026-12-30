# Changelog

## 1.1.0 — 2026-12-30

- Added `edgeUki` specification (`CONFIG_VIRTIO=y`, `CONFIG_VIRTIO_PCI=y`, `CONFIG_VIRTIO_CONSOLE=y`) documenting the built-in pure-Go Zero-Shell QEMU Guest Agent inside Edge UKI `v0.31.0+` PID 1.

## 1.0.0 — 2026-12-29

- Initial `qemu-guest-agent` plugin manifest (`qemu-ga` binary, `qemu-guest-agent` package for Debian/Alpine/Arch, `qemu-guest-agent` systemd unit).
- Added minimal virtio-serial no-op compiler hook, compiler tests, manifest tests, and documentation.
