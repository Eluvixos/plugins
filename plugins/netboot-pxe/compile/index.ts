import type { NetbootPxeConfig } from '../../schemas/index.js';

const ALLOWED_TFTP_ROOT_RE = /^\/(?:srv\/tftp|var\/lib\/axonwall\/tftp)(?:\/[a-zA-Z0-9._-]+)*$/;

function normalizePosixRoot(raw: string): string {
  const parts: string[] = [];
  for (const seg of raw.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') return '';
    parts.push(seg);
  }
  return parts.length === 0 ? '' : `/${parts.join('/')}`;
}

export function compileNetbootPxe(config?: NetbootPxeConfig): string | null {
  if (!config || !config.enabled) return null;
  const port = Number.isInteger(config.tftpPort) && config.tftpPort >= 1 && config.tftpPort <= 65535
    ? config.tftpPort
    : 69;
  const rawRoot = (config.rootDir || '/srv/tftp').trim();
  const normalizedRoot = normalizePosixRoot(rawRoot);
  if (
    !normalizedRoot ||
    rawRoot.includes('..') ||
    !ALLOWED_TFTP_ROOT_RE.test(normalizedRoot)
  ) {
    throw new Error(
      `Invalid Netboot PXE rootDir '${config.rootDir}': must reside under /srv/tftp or /var/lib/axonwall/tftp without shell metacharacters or '..'`
    );
  }
  return [
    '# /etc/default/tftpd-hpa - Managed by Axonwall Netboot/PXE Plugin',
    'TFTP_USERNAME="tftp"',
    `TFTP_DIRECTORY="${normalizedRoot}"`,
    `TFTP_ADDRESS="0.0.0.0:${port}"`,
    'TFTP_OPTIONS="--secure"',
  ].join('\n') + '\n';
}
