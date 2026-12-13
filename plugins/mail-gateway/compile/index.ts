import type { MailGatewayConfig } from '../../schemas/index.js';

export interface CompiledMailGateway {
  mainCf: string;
  rspamdEnabled: boolean;
}

function sanitizeScalar(val: string, fallback: string): string {
  const cleaned = val.replace(/[\r\n\x00#;]/g, '').trim();
  return cleaned || fallback;
}

function sanitizeNetworkEntry(val: string): string {
  const cleaned = val.replace(/[\r\n\x00#;]/g, '').trim();
  const m4 = cleaned.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?$/);
  if (m4) {
    const octets = [Number(m4[1]), Number(m4[2]), Number(m4[3]), Number(m4[4])];
    const prefix = m4[5] !== undefined ? Number(m4[5]) : 32;
    if (octets.every((o) => o >= 0 && o <= 255) && prefix >= 0 && prefix <= 32) {
      return cleaned;
    }
    return '';
  }
  const m6 = cleaned.match(/^\[?([0-9a-fA-F:]+)\]?(?:\/(\d{1,3}))?$/);
  if (m6 && m6[1].includes(':')) {
    const prefix = m6[2] !== undefined ? Number(m6[2]) : 128;
    if (prefix >= 0 && prefix <= 128) {
      return cleaned;
    }
  }
  return '';
}

export function compileMailGateway(config?: MailGatewayConfig): CompiledMailGateway | null {
  if (!config || !config.enabled) return null;
  const myhostname = sanitizeScalar(config.myhostname, 'mail.axonwall.local');
  const mydomain = sanitizeScalar(config.mydomain, 'axonwall.local');
  const mynetworks = (config.mynetworks ?? ['127.0.0.0/8']).map((n) => sanitizeNetworkEntry(n)).filter(Boolean).join(', ');
  const relayDomains = (config.relayDomains ?? []).map((d) => sanitizeScalar(d, '')).filter(Boolean).join(', ');

  const lines = [
    '# /etc/postfix/main.cf - Managed by Axonwall Mail Gateway Plugin',
    `myhostname = ${myhostname}`,
    `mydomain = ${mydomain}`,
    `mynetworks = ${mynetworks || '127.0.0.0/8'}`,
    ...(relayDomains ? [`relay_domains = ${relayDomains}`] : []),
    'inet_interfaces = all',
    'smtpd_tls_security_level = may',
    ...(config.rspamdEnabled ? ['smtpd_milters = inet:127.0.0.1:11332', 'non_smtpd_milters = inet:127.0.0.1:11332', 'milter_default_action = accept'] : []),
  ];

  return {
    mainCf: lines.join('\n') + '\n',
    rspamdEnabled: Boolean(config.rspamdEnabled),
  };
}
