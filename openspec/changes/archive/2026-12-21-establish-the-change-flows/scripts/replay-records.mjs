// Replays the records of a run (a trace file from the proof of concept) through the target flows.
// Usage: FLOW_TOOLS=DIR node replay-records.mjs docs/flows TRACE.jsonl [TRACE.jsonl ...]
import fs from 'node:fs';
import {readAll, flatten} from './flow-lib.mjs';
import {replay, verdict} from './replay-lib.mjs';

const [dir, ...files] = process.argv.slice(2);
const flows = readAll(dir);
const tracked = flatten(flows, 'tracked-change-target'), direct = flatten(flows, 'direct-target');
for (const file of files) {
  const records = fs.readFileSync(file, 'utf8').trim().split('\n').filter(Boolean).map(line => JSON.parse(line));
  const events = [];
  const add = (type, record) => events.push({type, source: `record ${record.step}`});
  for (const record of records) {
    const seen = record.observed?.decisions ?? {};
    // A record notes the judge's answer at that moment; the answer is replayed just before the step it allows.
    if (record.step === 'direct') add('DIRECT_RECORDED', record);
    if (record.step === 'change.create.completed') add('CREATE_RECORDED', record);
    if (record.step === 'change.apply.before') { if (seen.plan === 'approve') add('APPROVE', record); add('APPLY_START_RECORDED', record); }
    if (record.step === 'change.apply.completed') add('APPLY_END_RECORDED', record);
    if (record.step === 'change.archive.before') { if (seen.acceptance === 'accept') add('ACCEPT', record); add('ARCHIVE_START_RECORDED', record); }
    if (record.step === 'change.archive.completed') add('ARCHIVE_END_RECORDED', record);
  }
  const isDirect = records[0]?.route === 'direct';
  const result = replay(isDirect ? direct : tracked, events, {tracksTasks: true});
  console.log(`${file.split(/[\\/]/).pop()}: ${records.map(r => r.step.replace('change.', '')).join(' > ')}`);
  console.log(`  ${verdict(result)}`);
}
