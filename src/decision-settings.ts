// Decision points and their ask/auto policy (Decision 036). Flows are fixed in
// code (Decision 042), so the set of points is defined here, not in YAML.
export type DecisionPolicy = 'ask' | 'auto';
export type DecisionPoint = {
  // Conditions under which the engine may decide without asking. A point
  // without conditions never accepts `auto`, so configuration cannot turn an
  // agent's recommendation into a decision.
  autoConditions: string | null;
};

export const decisionPoints: Record<string, DecisionPoint> = {
  'approve-proposal': {autoConditions: null},
  'accept-change': {autoConditions: null},
};

export type DecisionSettings = Record<string, {policy: DecisionPolicy}>;

export function autoCapablePoints(): string[] {
  return Object.entries(decisionPoints).filter(([, point]) => point.autoConditions !== null).map(([name]) => name);
}

export function decisionDefaults(): DecisionSettings {
  return Object.fromEntries(Object.keys(decisionPoints).map(name => [name, {policy: 'ask' as DecisionPolicy}]));
}

function mapping(value: unknown, name: string): asserts value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error(`${name} must be a mapping`);
}

export function decisionSettings(raw: unknown): DecisionSettings {
  const result = decisionDefaults();
  if (raw === undefined || raw === null) return result;
  mapping(raw, 'decisionPoints');
  const supported = autoCapablePoints();
  for (const [name, setting] of Object.entries(raw)) {
    if (!Object.hasOwn(decisionPoints, name)) throw Error(`Unknown decision point: ${name}. Defined points: ${Object.keys(decisionPoints).join(', ')}`);
    mapping(setting, `decisionPoints.${name}`);
    for (const key of Object.keys(setting)) if (key !== 'policy') throw Error(`Unknown decisionPoints.${name} key: ${key}`);
    const policy = setting.policy ?? 'ask';
    if (policy !== 'ask' && policy !== 'auto') throw Error(`decisionPoints.${name}.policy must be ask or auto`);
    if (policy === 'auto' && !supported.includes(name)) {
      throw Error(`decisionPoints.${name}.policy cannot be auto: the engine defines no conditions for deciding it automatically. Points that support auto: ${supported.length ? supported.join(', ') : 'none'}.`);
    }
    result[name] = {policy};
  }
  return result;
}
