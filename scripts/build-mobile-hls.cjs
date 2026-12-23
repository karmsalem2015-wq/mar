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

// Build a separate immutable ABR namespace. The original v3 playlist and
// its high-quality bitstream remain byte-preserving and are reused.
const abr = path.join(root, 'public/media/hero/mobile-hls-abr-v1');
fs.mkdirSync(abr, { recursive: true });
const durations = [...manifest.matchAll(/#EXTINF:([\d.]+),/g)].map(x => Number(x[1]));
const cuts = [0];
for (const duration of durations.slice(0, -1)) cuts.push(cuts[cuts.length - 1] + duration);
const keyframes = cuts.map(t => t.toFixed(6)).join(',');
const variants = [
  { width: 240, height: 426, bitrate: '75k', maxrate: '90k', bufsize: '120k' },
  { width: 360, height: 640, bitrate: '200k', maxrate: '240k', bufsize: '320k' },
  { width: 480, height: 854, bitrate: '500k', maxrate: '650k', bufsize: '850k' },
  { width: 720, height: 1280, bitrate: '1300k', maxrate: '1600k', bufsize: '2200k' },
];
function details(dir) {
  const list = fs.readFileSync(path.join(dir, 'index.m3u8'), 'utf8');
  const parts = [...list.matchAll(/#EXTINF:([\d.]+),\r?\n([^\r\n#]+)/g)].map(x => ({
    duration: Number(x[1]), bytes: fs.statSync(path.join(dir, x[2])).size,
  }));
  if (!list.includes('#EXT-X-ENDLIST') || parts.length !== durations.length) throw new Error('Variant segments do not align: ' + dir);
  for (let i = 0; i < durations.length; i++) {
    if (Math.abs(parts[i].duration - durations[i]) > 0.05) throw new Error('Variant timeline mismatch at segment ' + i + ': ' + dir);
  }
  const init = fs.readFileSync(path.join(dir, 'init.mp4'));
  const avcc = init.indexOf('avcC');
  if (avcc < 0) throw new Error('Missing AVC config');
  const codec = 'avc1.' + init.subarray(avcc + 5, avcc + 8).toString('hex');
  const average = Math.ceil(parts.reduce((sum, x) => sum + x.bytes * 8, 0) / parts.reduce((sum, x) => sum + x.duration, 0));
  const peak = Math.ceil(Math.max(...parts.map(x => x.bytes * 8 / x.duration)));
  return { codec, average, peak };
}
const master = ['#EXTM3U', '#EXT-X-VERSION:7', '#EXT-X-INDEPENDENT-SEGMENTS'];
function addVariant(dir, uri, width, height) {
  const { codec, average, peak } = details(dir);
  master.push('#EXT-X-STREAM-INF:BANDWIDTH=' + peak + ',AVERAGE-BANDWIDTH=' + average +
    ',RESOLUTION=' + width + 'x' + height + ',FRAME-RATE=24.000,CODECS="' + codec + '"', uri);
  console.log(width + 'x' + height + ': mean ' + Math.round(average/1000) + ' kbps, peak ' + Math.round(peak/1000) + ' kbps');
}
for (const v of variants) {
  const dir = path.join(abr, String(v.width));
  fs.mkdirSync(dir, { recursive: true });
  const encoded = spawnSync(ffmpeg, [
    '-hide_banner', '-loglevel', 'error', '-y', '-i', input, '-map', '0:v:0', '-an',
    '-vf', 'scale=' + v.width + ':' + v.height + ':flags=lanczos,setsar=1',
    '-c:v', 'libx264', '-preset', 'veryfast', '-threads', '2', '-profile:v', 'high',
    '-pix_fmt', 'yuv420p', '-b:v', v.bitrate, '-maxrate', v.maxrate, '-bufsize', v.bufsize,
    '-g', '48', '-keyint_min', '1', '-sc_threshold', '0', '-force_key_frames', keyframes,
    '-f', 'hls', '-hls_segment_type', 'fmp4', '-hls_time', '1', '-hls_playlist_type', 'vod',
    '-hls_flags', 'independent_segments', '-hls_fmp4_init_filename', 'init.mp4',
    '-hls_segment_filename', path.join(dir, 'segment_%03d.m4s'), path.join(dir, 'index.m3u8'),
  ], { stdio: 'inherit' });
  if (encoded.error || encoded.status !== 0) throw encoded.error || new Error('Encoding variant failed: ' + v.width);
  addVariant(dir, v.width + '/index.m3u8', v.width, v.height);
}
addVariant(output, '../mobile-hls-v3/index.m3u8', 1080, 1920);
fs.writeFileSync(path.join(abr, 'master.m3u8'), master.join('\n') + '\n');

// Keep previous immutable playlists and their segments available to cached clients.
// Only the newly encoded variants and their master have new versioned URLs.
const optimized = path.join(root, 'public/media/hero/mobile-hls-abr-v2');
fs.mkdirSync(optimized, { recursive: true });
master.splice(3);
for (const v of [
  { width: 240, height: 426, crf: 30, maxrate: '60k', bufsize: '120k' },
  { width: 360, height: 640, crf: 28, maxrate: '160k', bufsize: '320k' },
  { width: 480, height: 854, crf: 25, maxrate: '380k', bufsize: '760k' },
  { width: 720, height: 1280, crf: 23, maxrate: '850k', bufsize: '1700k' },
  { width: 1080, height: 1920, crf: 21, maxrate: '3000k', bufsize: '6000k' },
]) {
  const dir = path.join(optimized, String(v.width));
  fs.mkdirSync(dir, { recursive: true });
  const encoded = spawnSync(ffmpeg, [
    '-hide_banner', '-loglevel', 'error', '-y', '-i', input, '-map', '0:v:0', '-an',
    '-vf', 'scale=' + v.width + ':' + v.height + ':flags=lanczos,setsar=1',
    '-c:v', 'libx264', '-preset', 'slow', '-threads', '4', '-profile:v', 'high',
    '-pix_fmt', 'yuv420p', '-crf', String(v.crf), '-maxrate', v.maxrate, '-bufsize', v.bufsize,
    '-g', '48', '-keyint_min', '1', '-sc_threshold', '0', '-force_key_frames', keyframes,
    '-f', 'hls', '-hls_segment_type', 'fmp4', '-hls_time', '1', '-hls_playlist_type', 'vod',
    '-hls_flags', 'independent_segments', '-hls_fmp4_init_filename', 'init.mp4',
    '-hls_segment_filename', path.join(dir, 'segment_%03d.m4s'), path.join(dir, 'index.m3u8'),
  ], { stdio: 'inherit' });
  if (encoded.error || encoded.status !== 0) throw encoded.error || new Error('Optimized encoding failed: ' + v.width);
  addVariant(dir, v.width + '/index.m3u8', v.width, v.height);
}
fs.writeFileSync(path.join(optimized, 'master.m3u8'), master.join('\n') + '\n');

// The current mobile tour prioritizes picture quality: keep the existing
// five-tier master available to older cached clients, but offer 480p+ only.
const hqMaster = master.slice(0, 3);
for (let i = 3; i < master.length; i += 2) {
  if (/(?:^|,)RESOLUTION=(?:480x854|720x1280|1080x1920),/.test(master[i])) {
    hqMaster.push(master[i], master[i + 1]);
  }
}
if (hqMaster.length !== 9) throw new Error('Expected three high-quality HLS levels');
fs.writeFileSync(path.join(optimized, 'master-hq.m3u8'), hqMaster.join('\n') + '\n');
