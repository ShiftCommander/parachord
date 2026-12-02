const { test } = require('node:test');
const assert = require('node:assert/strict');
const api = require('../protocol-url');

// Imports cross a privileged network boundary. Redirects and limits matter as
// much as the original URL; saving a playlist must preserve its sync intent.
test('playlist imports reject private addresses, alternate IP spellings and non-HTTP schemes', () => {
  for (const url of ['http://localhost/a', 'http://127.1/a', 'http://2130706433/a',
    'http://10.1.2.3/a', 'http://192.168.0.2/a', 'http://172.16.0.1/a',
    'http://169.254.169.254/a', 'http://100.64.0.1/a', 'http://music.local/a',
    'http://[::1]/a', 'http://[::ffff:127.0.0.1]/a', 'file:///tmp/list', 'javascript:alert(1)']) {
    assert.equal(api.isPublicHttpUrl(url), false, url);
  }
});
test('public playlist documents are accepted, including public IPv6', () => {
  for (const url of ['https://music.example/list.xspf', 'http://8.8.8.8/list', 'https://[2606:4700:4700::1111]/list']) {
    assert.equal(api.isPublicHttpUrl(url), true, url);
  }
});
test('public-to-private redirect is rejected before playlist parsing', () => {
  assert.ok(api.hostedPlaylistFetchProblem('https://music.example/list', 'http://127.0.0.1/list', 10));
});
test('playlist body limit is inclusive and applies after a public redirect', () => {
  const url = 'https://music.example/list';
  assert.equal(api.hostedPlaylistFetchProblem(url, url, api.HOSTED_PLAYLIST_MAX_BYTES), null);
  assert.ok(api.hostedPlaylistFetchProblem(url, url, api.HOSTED_PLAYLIST_MAX_BYTES + 1));
});
test('Achordion pages resolve to XSPF and SoundCloud short links request redirect resolution', () => {
  const id = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
  assert.deepEqual(api.classifyPlaylistUrl(`https://achordion.xyz/playlist/${id}`), {
    kind: 'achordion', xspfUrl: `https://achordion.xyz/api/playlist/${id}/xspf`
  });
  assert.deepEqual(api.classifyPlaylistUrl('https://on.soundcloud.com/abc'), { kind: 'soundcloud-short' });
  assert.deepEqual(api.classifyPlaylistUrl('https://other.example/playlist/abc'), { kind: 'standard' });
});
test('editing a local-only playlist preserves its metadata and strips transient UI flags', () => {
  const playlist = { id: 'local-1', localOnly: true, description: 'Keep locally',
    syncedTo: { spotify: { externalId: 'sp-1' } }, createdAt: 1,
    isEphemeral: true, isExternal: true, tracksLoaded: true };
  const saved = api.buildPlaylistSavePayload(playlist, '<playlist/>', 42);
  assert.deepEqual(saved, { id: 'local-1', localOnly: true, description: 'Keep locally',
    syncedTo: { spotify: { externalId: 'sp-1' } }, createdAt: 1,
    filename: 'local-1.xspf', xspf: '<playlist/>', addedAt: 42, lastModified: 42, isAiPlaylist: false });
  assert.equal(playlist.isEphemeral, true);
});
test('provider imports stay snapshots before the resolver registry has loaded', () => {
  assert.equal(api.isProviderImportedPlaylist({ sourceUrl: 'https://music.example/p', source: 'spotify-import' }), true);
  assert.equal(api.isProviderImportedPlaylist({ sourceUrl: 'https://music.example/list.xspf', source: 'xspf' }), false);
});
test('inline protocol payloads preserve accented and non-Latin music metadata', () => {
  const track = { artist: 'Björk', title: '東京’s song' };
  assert.deepEqual(api.decodeBase64Utf8Json(Buffer.from(JSON.stringify(track)).toString('base64')), track);
  assert.throws(() => api.decodeBase64Utf8Json(Buffer.from('{broken').toString('base64')), SyntaxError);
});
