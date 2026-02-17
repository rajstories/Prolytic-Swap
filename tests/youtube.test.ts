import assert from 'node:assert/strict';
import test from 'node:test';
import { chooseBestThumbnail, extractVideoId } from '../lib/youtube';

test('extractVideoId supports valid URL formats', () => {
  const cases: Array<{ url: string; expected: string | null }> = [
    { url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', expected: 'dQw4w9WgXcQ' },
    { url: 'https://youtube.com/watch?v=dQw4w9WgXcQ', expected: 'dQw4w9WgXcQ' },
    { url: 'https://m.youtube.com/watch?v=dQw4w9WgXcQ', expected: 'dQw4w9WgXcQ' },
    { url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=43s', expected: 'dQw4w9WgXcQ' },
    { url: 'https://youtu.be/dQw4w9WgXcQ', expected: 'dQw4w9WgXcQ' },
    { url: 'https://youtu.be/dQw4w9WgXcQ?t=10', expected: 'dQw4w9WgXcQ' },
    { url: 'https://www.youtube.com/shorts/dQw4w9WgXcQ', expected: 'dQw4w9WgXcQ' },
    { url: 'https://www.youtube.com/shorts/dQw4w9WgXcQ?feature=share', expected: 'dQw4w9WgXcQ' },
    { url: 'https://www.youtube.com/live/dQw4w9WgXcQ', expected: 'dQw4w9WgXcQ' },
    { url: 'https://www.youtube.com/live/dQw4w9WgXcQ?si=abc123', expected: 'dQw4w9WgXcQ' },
    { url: 'https://www.youtube.com/watch?v=short', expected: null },
    { url: 'https://www.youtube.com/watch', expected: null },
    { url: 'https://www.youtube.com/playlist?list=PL1234567890', expected: null },
    { url: 'https://example.com/watch?v=dQw4w9WgXcQ', expected: null },
    { url: 'not-a-url', expected: null }
  ];

  for (const item of cases) {
    assert.equal(extractVideoId(item.url), item.expected, item.url);
  }
});

test('chooseBestThumbnail returns the largest thumbnail url', () => {
  const thumbnails = [
    { url: 'https://i.ytimg.com/vi/id/default.jpg', width: 120, height: 90 },
    { url: 'https://i.ytimg.com/vi/id/mqdefault.jpg', width: 320, height: 180 },
    { url: 'https://i.ytimg.com/vi/id/hqdefault.jpg', width: 480, height: 360 },
    { url: 'https://i.ytimg.com/vi/id/maxresdefault.jpg', width: 1280, height: 720 }
  ];

  assert.equal(
    chooseBestThumbnail(thumbnails),
    'https://i.ytimg.com/vi/id/maxresdefault.jpg'
  );
});

test('chooseBestThumbnail returns empty string for empty input', () => {
  assert.equal(chooseBestThumbnail([]), '');
});
