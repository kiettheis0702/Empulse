import { expect, test } from 'vitest'
import { versionName } from '../features/video/Playback'
import { library } from './fixtures/videos'

test.each([
  ['preview', 'Bản thử'],
  ['scene-hook.preview', 'Bản thử cảnh hook'],
  ['scene-a-b.preview', 'Bản thử cảnh a-b'],
  ['scene-hook', 'Cảnh hook'],
  ['scene-a-b', 'Cảnh a-b'],
  ['empire-nam', 'empire-nam'],
  ['ban-dung-1', 'Bản dựng 1'],
  ['so-sanh-2', 'So sánh 2'],
])('Tên phiên bản %s', (suffix, expected) => {
  const video = library().items[0]
  const version = { ...video.versions[0], name: video.key + '.' + suffix + '.mp4' }
  video.versions = [version, { ...version, id: 'copy' }]
  expect(versionName(video, version)).toBe(expected)
  expect(versionName(video, video.versions[1])).toBe(expected + ' (2)')
})
