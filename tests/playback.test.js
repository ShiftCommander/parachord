const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createAmazonMusicPoller } = require('../amazon-music-poller');

// The fake player is the external web-player boundary. Decisions, generation
// guards and emitted events all come from the real production poller.
function setup(t, read, halt = async () => {}) {
  const events = [];
  const player = { getPlaybackState: read, haltPlayback: halt, playGeneration: 7 };
  const poller = createAmazonMusicPoller({ player, send: (channel, data) => events.push({ channel, data }) });
  poller.expectedAsin = 'song'; poller.trackDurationMs = 100000; poller.lastPositionMs = 99000; poller.lastState = 'PLAYING';
  t.after(() => poller.stop());
  return { poller, events };
}
test('a finished track emits one advance even when another poll arrives while stopping', async t => {
  const stopped = Promise.withResolvers(); let reads = 0; let generation;
  const { poller, events } = setup(t, async () => { reads++; return { state: 'FINISHED', durationMs: 100000, positionMs: 100000, asin: 'song' }; },
    async g => { generation = g; await stopped.promise; });
  const first = poller.poll(); await Promise.resolve(); await poller.poll();
  stopped.resolve(); await first;
  assert.equal(reads, 1); assert.equal(generation, 7);
  assert.equal(events.filter(e => e.channel === 'amazonmusic-polling-advance').length, 1);
});
test('a user skip cancels an advance that was awaiting the old player stop', async t => {
  const stopped = Promise.withResolvers();
  const { poller, events } = setup(t, async () => ({ state: 'FINISHED', durationMs: 100000, positionMs: 100000, asin: 'song' }), () => stopped.promise);
  const pending = poller.poll(); await Promise.resolve(); poller.stop(); stopped.resolve(); await pending;
  assert.equal(events.filter(e => e.channel === 'amazonmusic-polling-advance').length, 0);
});
test('seeking backwards preserves playback instead of falsely advancing', async t => {
  const { poller, events } = setup(t, async () => ({ state: 'PLAYING', durationMs: 100000, positionMs: 1000, asin: 'song' }));
  poller.noteUserSeek(1000); await poller.poll();
  assert.equal(events.filter(e => e.channel === 'amazonmusic-polling-advance').length, 0);
  assert.equal(events[0].data.positionMs, 1000);
});
test('repeated player connection failures advance once and stop polling', async t => {
  const { poller, events } = setup(t, async () => { throw new Error('connection lost'); });
  for (let i = 0; i < 6; i++) await poller.poll();
  assert.deepEqual(events.filter(e => e.channel === 'amazonmusic-polling-advance').map(e => e.data), [{ reason: 'connection-lost' }]);
});
test('quick skip cancels the delayed poller start before any player request', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  let reads = 0;
  const { poller } = setup(t, async () => { reads++; return {}; });
  const started = poller.start({ asin: 'song', duration: 100 });
  poller.stop(); t.mock.timers.tick(5000); await started;
  assert.equal(reads, 0); assert.equal(poller.interval, null);
});
