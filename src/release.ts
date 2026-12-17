export const version = '0.9.0';
export const requirements = {node: '22.12.0', openspec: '2.0.0'} as const;
export const supportedInstallations = ['0.1.0', '0.2.0', '0.3.0', '0.4.0', '0.5.0', '0.6.0', '0.7.0', '0.8.0', '0.8.1', '0.8.2', version];

export function stableVersion(value: string): number[] | undefined {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.exec(value);
  if (!match) return;
  const parts = match.slice(1, 4).map(Number);
  if (parts.every(Number.isSafeInteger)) return parts;
}

export function meetsMinimum(value: string, minimum: string): boolean {
  const actual = stableVersion(value), floor = stableVersion(minimum);
  if (!actual || !floor) return false;
  for (let i = 0; i < 3; i++) if (actual[i] !== floor[i]) return actual[i] > floor[i];
  return true;
}

export function supportsInstallation(value: unknown): value is string {
  return typeof value === 'string' && !!stableVersion(value) && supportedInstallations.includes(value) && meetsMinimum(version, value);
}
