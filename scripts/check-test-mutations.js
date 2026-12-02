// Deliberately regress four critical behaviors, require assertion failures,
// and restore exact source bytes even if a subprocess fails or times out.
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const mutations = [
  ['protocol-url.js', "if (host === 'localhost' || host === 'localhost.') return false;",
    "if (host === 'localhost' || host === 'localhost.') return true;", 'protocol', 'private URL accepted'],
  ['sync-engine/playlist-merge.js', 'if (!removedBySome) present.add(k);',
    'if (true) present.add(k);', 'sync', 'deleted track resurrected'],
  ['resolution-scheduler.js', 'queue: 1,', 'queue: 9,', 'resolution', 'playback loses priority'],
  ['amazon-music-poller.js', 'if (generation !== this.generation || !this.expectedAsin) return;\n          emit',
    'if (false) return;\n          emit', 'playback', 'advance survives a user skip'],
];
function run(files) {
  return spawnSync(process.execPath, ['--test', ...files], { cwd: root, encoding: 'utf8', timeout: 30000 });
}
const baseline = run(fs.readdirSync(path.join(root, 'tests')).filter(f => f.endsWith('.test.js')).map(f => `tests/${f}`));
if (baseline.status !== 0) throw new Error(`Baseline failed: ${baseline.stdout}\n${baseline.stderr}`);
for (const [file, from, to, suite, reason] of mutations) {
  const target = path.join(root, file);
  const original = fs.readFileSync(target, 'utf8');
  if (original.split(from).length !== 2) throw new Error(`Mutation target must match once: ${file}`);
  let result;
  try {
    fs.writeFileSync(target, original.replace(from, to));
    result = run([`tests/${suite}.test.js`]);
  } finally {
    fs.writeFileSync(target, original);
  }
  if (result.error || result.signal || !/AssertionError|ERR_ASSERTION/.test(result.stdout + result.stderr)) {
    throw new Error(`Expected an assertion failure for ${reason}: ${result.stdout}\n${result.stderr}`);
  }
  console.log(`Detected: ${reason}`);
}
console.log(`${mutations.length}/${mutations.length} targeted mutations detected; production sources restored.`);
