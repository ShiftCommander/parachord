const { test } = require('node:test');
const assert = require('node:assert/strict');
const { setImmediate: flush } = require('node:timers/promises');
const { ResolutionScheduler } = require('../resolution-scheduler');
const { createLimiter } = require('../resolver-limiter');
const { calculateConfidence, validateResolvedTrack } = require('../sync-providers/confidence-scoring');

// Protect user playback priority, cancellation on navigation and rate limits.
test('resolver matching requires both artist and title and retains Unicode names', () => {
  const target = { artist: 'Björk', title: 'Jóga' };
  assert.equal(calculateConfidence(target, { artist: 'Bjork', title: 'Joga' }), 0.95);
  assert.equal(calculateConfidence(target, { artist: 'Other', title: 'Joga' }), 0.5);
  assert.equal(validateResolvedTrack({ artist: '宇多田', title: '光' }, '宇多田', '光'), true);
});
test('queued playback outranks page/background work and a hover outranks its page', () => {
  const s = new ResolutionScheduler();
  for (const type of ['background', 'page', 'queue']) { s.registerContext(type, type); s.enqueue(type, type, { type }); }
  assert.equal(s.peekNext().trackKey, 'queue');
  s.dequeue('queue'); s.setHoverTrack('page', 'page');
  assert.equal(s.peekNext().trackKey, 'page');
  assert.equal(s.peekNext().isHover, true);
});
test('scrolling away aborts work and navigation permits clean retry', () => {
  const s = new ResolutionScheduler(); s.registerContext('page', 'page');
  s.updateVisibility('page', [{ key: 'a', data: { id: 'a' } }]);
  const signal = s.getAbortSignal('a');
  s.updateVisibility('page', []);
  assert.equal(signal.aborted, true); assert.equal(s.hasPending('a'), false);
  s.updateVisibility('page', [{ key: 'a', data: { id: 'a' } }]);
  assert.equal(s.getAbortSignal('a').aborted, false);
  s.unregisterContext('page'); assert.equal(s.hasPending('a'), false);
});
test('successful resolution is reused until settings invalidate it', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const s = new ResolutionScheduler(); const calls = [];
  s.registerContext('page', 'page');
  s.setResolveCallback(async data => calls.push(data.id));
  s.updateVisibility('page', [{ key: 'a', data: { id: 'a' } }]);
  await flush(); t.mock.timers.tick(150); await flush();
  s.enqueue('a', 'page', { id: 'a' });
  assert.deepEqual(calls, ['a']);
  s.clearResolved(); s.updateVisibility('page', [{ key: 'a', data: { id: 'a' } }]);
  await flush(); t.mock.timers.tick(150); await flush();
  assert.deepEqual(calls, ['a', 'a']);
});
test('a failed resolution can be retried instead of being cached as resolved', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const s = new ResolutionScheduler(); s.registerContext('queue', 'queue');
  let attempts = 0;
  s.setResolveCallback(async () => { if (++attempts === 1) throw Object.assign(new Error('cancel'), { name: 'AbortError' }); });
  s.enqueue('a', 'queue', {}); await flush(); t.mock.timers.tick(150); await flush();
  assert.equal(s.hasResolved('a'), false);
  s.enqueue('a', 'queue', {}); await flush(); t.mock.timers.tick(150); await flush();
  assert.equal(s.hasResolved('a'), true); assert.equal(attempts, 2);
});
test('foreground API work overtakes queued background requests without exceeding concurrency', async () => {
  const limiter = createLimiter({ maxConcurrency: 1, minGapMs: 0 });
  const gate = Promise.withResolvers(); const order = [];
  const first = limiter.run(async () => { order.push('running'); await gate.promise; return 1; });
  const background = limiter.run(async () => { order.push('background'); return 3; }, { background: true });
  const foreground = limiter.run(async () => { order.push('foreground'); return 2; });
  assert.equal(limiter.getQueueLength(), 2); gate.resolve();
  assert.deepEqual(await Promise.all([first, foreground, background]), [1, 2, 3]);
  assert.deepEqual(order, ['running', 'foreground', 'background']);
});
test('throttle errors defer queued requests until cooldown expires', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 10000 });
  const limiter = createLimiter({ maxConcurrency: 1, minGapMs: 0, cooldownMs: 1000,
    errorThreshold: 1, isThrottleError: e => e.status === 429, name: 'test' });
  await assert.rejects(limiter.run(async () => { throw Object.assign(new Error('limited'), { status: 429 }); }));
  let ran = false; const next = limiter.run(async () => { ran = true; return 'ok'; });
  t.mock.timers.tick(999); await flush(); assert.equal(ran, false);
  t.mock.timers.tick(1); assert.equal(await next, 'ok');
});
