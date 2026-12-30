import { describe, expect, it } from 'vitest';
import { compileFiles, compileNftRules, PLUGIN_ID, qemuGuestAgentHook } from './index.js';

describe('qemu-guest-agent compiler hook', () => {
  it('exposes the canonical plugin id', () => {
    expect(PLUGIN_ID).toBe('qemu-guest-agent');
    expect(qemuGuestAgentHook.pluginId).toBe('qemu-guest-agent');
  });

  it('emits no nftables rules because qemu-ga uses virtio-serial', () => {
    expect(compileNftRules()).toEqual({ sets: [], rules: [] });
  });

  it('emits no extra configuration files', () => {
    expect(compileFiles()).toEqual({ files: [] });
  });
});
