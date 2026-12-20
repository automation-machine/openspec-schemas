// Replays a list of events through a flattened flow. A step whose meta says `trace: none` leaves nothing to
// observe, so the replay walks through it on its `next` event; every other step waits for its own event.
export function replay(flow, events, guards = {}) {
  let state = flow.initial;
  const path = [state];
  const pick = (from, event) => {
    const target = [].concat(flow.states[from].on?.[event] ?? []).find(t => typeof t === 'string' || !t.guard || guards[t.guard]);
    return target === undefined ? undefined : typeof target === 'string' ? target : target.target;
  };
  const walk = event => {            // walk through untraced steps until `event` is accepted, or stop
    let at = state; const seen = [];
    for (let i = 0; i < 20; i++) {
      if (!event && flow.states[at].type === 'final') return {at, seen};
      if (event && pick(at, event) !== undefined) return {at, seen};
      const next = flow.states[at].meta?.next;
      if (flow.states[at].meta?.trace !== 'none' || !next || pick(at, next) === undefined) return event ? null : {at, seen};
      at = pick(at, next); seen.push(at);
    }
    return null;
  };
  for (const event of events) {
    const reached = walk(event.type);
    if (!reached) return {followed: false, state, path, problem: `${event.type} (${event.source}) arrived while the flow waited at ${state}${waitingFor(flow, state)}`};
    state = pick(reached.at, event.type); path.push(...reached.seen, state);
  }
  const end = walk(null); state = end.at; path.push(...end.seen);
  return {followed: true, state, path, final: flow.states[state].type === 'final'};
}
function waitingFor(flow, state) {
  let at = state;
  for (let i = 0; i < 20; i++) {
    const m = flow.states[at].meta ?? {};
    if (m.trace !== 'none' || !m.next) return at === state ? '' : `, before ${at}${m.record ? ` (record ${m.record})` : m.decisionPoint ? ` (decision point ${m.decisionPoint})` : ''}`;
    const target = [].concat(flow.states[at].on?.[m.next] ?? [])[0]; at = typeof target === 'string' ? target : target.target;
  }
  return '';
}
