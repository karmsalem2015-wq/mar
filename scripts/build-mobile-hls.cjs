// Generate a fragmented HLS representation of the existing mobile file at
// build time. The original H.264 stream is copied, never re-encoded.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const root = path.resolve(__dirname, '..');
const input = path.join(root, 'public/media/hero/mar-hero-mobile-v3.mp4');
const output = path.join(root, 'public/media/hero/mobile-hls-v3');
fs.mkdirSync(output, { recursive: true });
const result = spawnSync(ffmpeg, [
  '-hide_banner', '-loglevel', 'error', '-y', '-i', input,
  '-map', '0:v:0', '-c:v', 'copy', '-an', '-f', 'hls',
  '-hls_segment_type', 'fmp4', '-hls_time', '1', '-hls_playlist_type', 'vod',
  '-hls_flags', 'independent_segments', '-hls_fmp4_init_filename', 'init.mp4',
  '-hls_segment_filename', path.join(output, 'segment_%03d.m4s'), path.join(output, 'index.m3u8'),
], { stdio: 'inherit' });
if (result.error || result.status !== 0) throw result.error || new Error('Mobile HLS packaging failed');
const manifest = fs.readFileSync(path.join(output, 'index.m3u8'), 'utf8');
if (!manifest.includes('#EXT-X-ENDLIST')) throw new Error('Incomplete mobile HLS playlist');
console.log('Mobile HLS packaged without video re-encoding.');
