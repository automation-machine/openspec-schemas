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
  // Asking again: a changed plan or result sends no step back. The flow waits where it is for the judge's new
  // answer; an answer that is not a renewed approval or acceptance leads where it leads from the control point.
  const asks = {PLAN_CHANGED: 'approvePlan', RESULT_CHANGED: 'acceptResult'};
  let asked = null, lastRecord = null;
  for (const event of events) {
    if (asks[event.type]) { asked = asks[event.type]; continue; }
    // OpenSpec may hand out a hook again; the same record twice in a row is one step.
    if (event.type.endsWith('_RECORDED') && event.type === lastRecord) continue;
    if (event.type.endsWith('_RECORDED')) lastRecord = event.type;
    if (asked) {
      const point = asked; asked = null;
      if (event.type === 'APPROVE' || event.type === 'ACCEPT') continue;
      if (pick(point, event.type) !== undefined) { state = pick(point, event.type); path.push(state); continue; }
    }
    const reached = walk(event.type);
    if (!reached) return {followed: false, state, path, problem: `${event.type} (${event.source}) arrived while the flow waited at ${state}${waitingFor(flow, state, guards)}`};
    state = pick(reached.at, event.type); path.push(...reached.seen, state);
  }
  const end = walk(null); state = end.at; path.push(...end.seen);
  return {followed: true, state, path, final: flow.states[state].type === 'final'};
}

// A run that fits so far and has not reached an end is incomplete, not followed. A replay of records ends at the
// flow check, because nothing after it is in the trace.
export function verdict(result) {
  if (!result.followed) return `NOT followed: ${result.problem}`;
  if (result.final) return `followed; ended in ${result.state}`;
  return /(flowCheck|integrate)$/.test(result.state) ? `followed as far as the records go; reached ${result.state}` : `incomplete: fits so far and stopped at ${result.state}`;
}
function waitingFor(flow, state, guards) {
  let at = state;
  for (let i = 0; i < 20; i++) {
    const m = flow.states[at].meta ?? {};
    if (m.trace !== 'none' || !m.next) return at === state ? '' : `, before ${at}${m.record ? ` (record ${m.record})` : m.decisionPoint ? ` (decision point ${m.decisionPoint})` : ''}`;
    const target = [].concat(flow.states[at].on?.[m.next] ?? []).find(t => typeof t === 'string' || !t.guard || guards[t.guard]); at = typeof target === 'string' ? target : target.target;
  }
  return '';
}
