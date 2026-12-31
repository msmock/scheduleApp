// Runs all unit tests with the Node.js built-in test model (Node 20+).
// Equivalent to: node --test   (or: node suite.js)
const { run } = require('node:test');
const { spec } = require('node:test/reporters');
const path = require('node:path');

const tests = [
  'jam_ASAP',
  'jam_JIT_simple',
  'search_ASAP',
  'search_JIT'
];

run({ files: tests.map(t => path.resolve(__dirname, `${t}.test.js`)) })
  .on('test:fail', () => { process.exitCode = 1; })
  .compose(spec)
  .pipe(process.stdout);
