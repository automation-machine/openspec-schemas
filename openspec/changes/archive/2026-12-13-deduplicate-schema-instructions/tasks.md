- [x] 1. Share testing guidance expansion across Delivery and Combined.
- [x] 2. Compare the before and after installations. All 17 schema and template files match byte for byte.
- [x] 3. Run the full repository test suite. All 196 tests passed.

## Closure review (December 13, 2026)

The change was finished on November 24, 2026 and never archived. Re-checked before archive: `src/delivery.ts` and `src/all.ts` both build their tasks and apply instructions with the shared `deliveryTestingInstruction` from `src/schema-source.ts`, and `npm test` passed 311 tests on December 13, 2026. The byte-for-byte comparison in task 2 compared the revisions of that day; later changes have since changed the installed text on purpose, so it was not repeated.
