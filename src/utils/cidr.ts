export interface ParsedCidr {
  raw: string;
  valid: boolean;
  ipInt: number;
  prefix: number;
  networkInt: number;
  broadcastInt: number;
  networkStr: string;
  broadcastStr: string;
  totalAddresses: number;
  error?: string;
}

export function intToIp(num: number): string {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255,
  ].join('.');
}

export function parseCidr(input: string): ParsedCidr {
  const trimmed = input.trim();
  const match = trimmed.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
  if (!match) {
    return {
      raw: input,
      valid: false,
      ipInt: 0,
      prefix: 0,
      networkInt: 0,
      broadcastInt: 0,
      networkStr: '—',
      broadcastStr: '—',
      totalAddresses: 0,
      error: 'Use IPv4 CIDR format, e.g. 172.16.0.0/24',
    };
  }

  const octets = [Number(match[1]), Number(match[2]), Number(match[3]), Number(match[4])];
  const prefix = Number(match[5]);

  if (octets.some((o) => o < 0 || o > 255) || prefix < 8 || prefix > 30) {
    return {
      raw: input,
      valid: false,
      ipInt: 0,
      prefix,
      networkInt: 0,
      broadcastInt: 0,
      networkStr: '—',
      broadcastStr: '—',
      totalAddresses: 0,
      error: 'Octets must be 0–255 and prefix /8–/30',
    };
  }

  const ipInt =
    (((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0);
  const mask = prefix === 0 ? 0 : (~((1 << (32 - prefix)) - 1) >>> 0);
  const networkInt = (ipInt & mask) >>> 0;
  const hostMask = (~mask) >>> 0;
  const broadcastInt = (networkInt | hostMask) >>> 0;
  const totalAddresses = Math.pow(2, 32 - prefix);

  return {
    raw: trimmed,
    valid: true,
    ipInt,
    prefix,
    networkInt,
    broadcastInt,
    networkStr: intToIp(networkInt),
    broadcastStr: intToIp(broadcastInt),
    totalAddresses,
  };
}

export function cidrsOverlap(a: ParsedCidr, b: ParsedCidr): boolean {
  if (!a.valid || !b.valid) return false;
  return a.networkInt <= b.broadcastInt && b.networkInt <= a.broadcastInt;
}

export function isRfc1918(cidr: ParsedCidr): boolean {
  if (!cidr.valid) return false;
  const first = (cidr.networkInt >>> 24) & 255;
  const second = (cidr.networkInt >>> 16) & 255;
  if (first === 10) return true;
  if (first === 172 && second >= 16 && second <= 31) return true;
  if (first === 192 && second === 168) return true;
  return false;
}
