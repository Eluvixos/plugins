/**
 * Compiler hook for qemu-guest-agent.
 *
 * qemu-ga communicates with the hypervisor over a virtio-serial device
 * (/dev/virtio-ports/org.qemu.guest_agent.0) rather than TCP/UDP, so it
 * contributes no nftables rules or daemon configuration files.
 */
export const PLUGIN_ID = 'qemu-guest-agent';

export interface NftRulesContribution {
  sets: string[];
  rules: string[];
  allowPorts?: number[];
}

export interface NftHookFiles {
  files: Array<{ path: string; content: string; fileMode: number }>;
  reloadServices?: string[];
  warnings?: string[];
}

export function compileNftRules(): NftRulesContribution {
  return { sets: [], rules: [] };
}

export function compileFiles(): NftHookFiles {
  return { files: [] };
}

export const qemuGuestAgentHook = {
  pluginId: PLUGIN_ID,
  compileNftRules,
  compileFiles,
};
