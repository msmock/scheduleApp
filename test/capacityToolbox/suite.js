// Runs all scheduling unit tests with the Node.js built-in test runner (Node 20+).
// Equivalent to: node --test   (or: node suite.js)
const { run } = require('node:test');
const { spec } = require('node:test/reporters');
const path = require('node:path');

const tests = [
  'booking_flat',
  'booking_struct',
  'flat_schedule_ASAP',
  'flat_schedule_JIT',
  'flat_schedule_JIT_Acts',
  'release_dense',
  'release_loose',
  'struct_schedule_ASAP',
  'struct_schedule_JIT'
];

run({ files: tests.map(t => path.resolve(__dirname, `${t}.test.js`)) })
  .on('test:fail', () => { process.exitCode = 1; })
  .compose(spec)
  .pipe(process.stdout);
