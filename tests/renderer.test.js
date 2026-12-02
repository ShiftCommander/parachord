const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
globalThis.React = React;
const { PlaybackProgress, FixedTooltip } = require('../src/renderer/components/ui-atoms');

// Render real components under React so invalid hooks/globals fail at runtime.
// Assert seek-control behavior rather than CSS class snapshots.
test('the seek control shows progress and accepts seeking for an active track', () => {
  const html = renderToStaticMarkup(React.createElement(PlaybackProgress, {
    initialProgress: 15, duration: 100, hasTrack: true, seekDisabled: false,
    subscribe: () => () => {}, onSeek: () => {}, formatTime: String
  }));
  assert.match(html, /type="range"/); assert.match(html, /value="15"/);
  assert.doesNotMatch(html, /disabled=""/);
});
test('unsupported browser seeking is disabled and progress is reset', () => {
  const html = renderToStaticMarkup(React.createElement(PlaybackProgress, {
    initialProgress: 15, duration: 100, hasTrack: true, browserPlaybackActive: true,
    seekDisabled: true, subscribe: () => () => {}, onSeek: () => {}, formatTime: String
  }));
  assert.match(html, /disabled=""/); assert.match(html, /value="0"/);
});
test('tooltip children render under real React without relying on renderer entry globals', () => {
  const html = renderToStaticMarkup(React.createElement(FixedTooltip, { content: 'Queue' }, React.createElement('button', null, 'Open queue')));
  assert.match(html, /<button>Open queue<\/button>/);
});
