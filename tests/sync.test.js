const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mergePlaylist, canonicalTrackKey } = require('../sync-engine/playlist-merge');
const { unifyTrackKeys, trackTiers } = require('../sync-engine/playlist-key-unify');
const { computeNwayPropagationPlan } = require('../sync-engine/playlist-reconcile');

// These small input/output contracts are also asserted by the Android suite.
// Exercise the real identity -> merge -> propagation planning pipeline.
test('concurrent additions compose while deliberate deletion wins over a newer copy', () => {
  const base = ['a', 'b'];
  const copies = [{ id: 'desktop', tracks: ['a', 'c'], editedAt: 1 },
    { id: 'android', tracks: ['b', 'a', 'd'], editedAt: 2 }];
  assert.deepEqual(mergePlaylist(base, copies), ['a', 'd', 'c']);
  assert.deepEqual(base, ['a', 'b']);
  assert.deepEqual(copies[0].tracks, ['a', 'c']);
});
test('unchanged copies preserve the baseline and equal timestamps keep the first edited order', () => {
  assert.deepEqual(mergePlaylist(['a', 'b'], [{ tracks: ['a', 'b'], editedAt: 99 }]), ['a', 'b']);
  assert.deepEqual(mergePlaylist(['a', 'b'], [{ tracks: ['b', 'a', 'c'], editedAt: 1 },
    { tracks: ['a', 'b', 'd'], editedAt: 1 }]), ['b', 'a', 'c', 'd']);
});
test('identity uses validated ISRC before MBID and conservatively normalizes remasters', () => {
  assert.equal(canonicalTrackKey({ isrc: ' usaaa0000001 ', recordingMbid: 'id' }), 'isrc-USAAA0000001');
  assert.equal(canonicalTrackKey({ isrc: 'invalid', recordingMbid: ' ABC ' }), 'mbid-abc');
  assert.equal(canonicalTrackKey({ artist: ' Artist ', title: 'Song (2011 Remastered)' }), 'norm-artist|song');
  assert.notEqual(canonicalTrackKey({ artist: 'Artist', title: 'Song (Live)' }), 'norm-artist|song');
});
test('cross-provider identity enrichment cannot turn an unchanged track into a deletion', () => {
  const raw = { artist: 'Artist', title: 'Song' };
  const [base, spotify, local] = unifyTrackKeys([[raw], [{ ...raw, isrc: 'USAAA0000001' }], [raw, { artist: 'Other', title: 'New' }]].map(xs => xs.map(trackTiers)));
  assert.deepEqual(mergePlaylist(base, [{ tracks: spotify, editedAt: 1 }, { tracks: local, editedAt: 2 }]),
    ['isrc-USAAA0000001', 'norm-other|new']);
});
test('two distinct recordings sharing artist/title remain distinct through the norm bridge', () => {
  const raw = { artist: 'Artist', title: 'Song' };
  const lists = [[{ ...raw, isrc: 'USAAA0000001' }], [{ ...raw, isrc: 'USAAA0000002' }], [raw]];
  assert.deepEqual(unifyTrackKeys(lists.map(xs => xs.map(trackTiers))),
    [['isrc-USAAA0000001'], ['isrc-USAAA0000002'], ['norm-artist|song']]);
});
test('propagation blocks a total wipe but permits a deliberate partial removal', () => {
  assert.deepEqual(computeNwayPropagationPlan(['a'], [{ id: 'sp', keys: [], changed: true, editedAt: 1 }]),
    { merged: [], massChangeAbort: true });
  assert.deepEqual(computeNwayPropagationPlan(['a', 'b'], [{ id: 'sp', keys: ['a'], changed: true, editedAt: 1 }]),
    { merged: ['a'], massChangeAbort: false });
  assert.equal(computeNwayPropagationPlan(['a'], [{ id: 'sp', keys: [], changed: false }]), null);
});
