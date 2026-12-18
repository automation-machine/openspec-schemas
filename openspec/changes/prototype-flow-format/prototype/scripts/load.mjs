// Loads each definition in XState 5 and prints its states, so a broken definition fails here.
import {readFlow, xstate} from './flow-lib.mjs';
const {createMachine, initialTransition} = xstate();
for (const page of process.argv.slice(2)) {
  const {definition} = readFlow(page);
  const machine = createMachine(definition, {guards: {integrationIsPush: () => true}});
  const [snapshot] = initialTransition(machine);
  console.log(`${definition.id}: loaded, ${Object.keys(machine.root.states).length} states, starts in ${JSON.stringify(snapshot.value)}`);
}
