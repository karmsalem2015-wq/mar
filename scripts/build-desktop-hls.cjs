// Encode an independent desktop ladder from the original landscape video.
// No mobile asset or cached mobile URL is modified.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const root = path.resolve(__dirname, '..');
const input = path.join(root, 'public/media/hero/mar-hero-desktop-v3.mp4');
const output = path.join(root, 'public/media/hero/desktop-hls-abr-v1');
fs.mkdirSync(output, { recursive: true });
const variants = [
  { width: 1280, height: 720, crf: 23, maxrate: '1200k', bufsize: '2400k' },
  { width: 1920, height: 1080, crf: 21, maxrate: '3500k', bufsize: '7000k' },
];
const master = ['#EXTM3U', '#EXT-X-VERSION:7', '#EXT-X-INDEPENDENT-SEGMENTS'];
let referenceDurations;
for (const v of variants) {
  const dir = path.join(output, String(v.height));
  fs.mkdirSync(dir, { recursive: true });
  const encoded = spawnSync(ffmpeg, [
    '-hide_banner', '-loglevel', 'error', '-y', '-i', input, '-map', '0:v:0', '-an',
    '-vf', 'scale=' + v.width + ':' + v.height + ':flags=lanczos,setsar=1',
    '-c:v', 'libx264', '-preset', 'slow', '-threads', '4', '-profile:v', 'high',
    '-pix_fmt', 'yuv420p', '-crf', String(v.crf), '-maxrate', v.maxrate, '-bufsize', v.bufsize,
    '-g', '60', '-keyint_min', '60', '-sc_threshold', '0', '-force_key_frames', 'expr:gte(t,n_forced*2)',
    '-f', 'hls', '-hls_segment_type', 'fmp4', '-hls_time', '2', '-hls_playlist_type', 'vod',
    '-hls_flags', 'independent_segments', '-hls_fmp4_init_filename', 'init.mp4',
    '-hls_segment_filename', path.join(dir, 'segment_%03d.m4s'), path.join(dir, 'index.m3u8'),
  ], { stdio: 'inherit' });
  if (encoded.error || encoded.status !== 0) throw encoded.error || new Error('Desktop HLS encoding failed: ' + v.height);
  const list = fs.readFileSync(path.join(dir, 'index.m3u8'), 'utf8');
  const parts = [...list.matchAll(/#EXTINF:([\d.]+),\r?\n([^\r\n#]+)/g)].map(x => ({
    duration: Number(x[1]), bytes: fs.statSync(path.join(dir, x[2])).size,
  }));
  if (!list.includes('#EXT-X-ENDLIST') || parts.length !== 26) throw new Error('Incomplete desktop HLS playlist: ' + dir);
  const durations = parts.map(p => p.duration);
  if (Math.abs(durations.reduce((sum, n) => sum + n, 0) - 50.8) > 0.05) throw new Error('Unexpected desktop duration');
  if (referenceDurations && durations.some((n, i) => Math.abs(n - referenceDurations[i]) > 0.04)) throw new Error('Desktop variants do not align');
  referenceDurations ||= durations;
  const init = fs.readFileSync(path.join(dir, 'init.mp4'));
  const avcc = init.indexOf('avcC');
  if (avcc < 0) throw new Error('Missing desktop AVC configuration');
  const codec = 'avc1.' + init.subarray(avcc + 5, avcc + 8).toString('hex');
  const totalDuration = durations.reduce((sum, n) => sum + n, 0);
  const average = Math.ceil(parts.reduce((sum, x) => sum + x.bytes * 8, 0) / totalDuration);
  const peak = Math.ceil(Math.max(...parts.map(x => x.bytes * 8 / x.duration)));
  master.push('#EXT-X-STREAM-INF:BANDWIDTH=' + peak + ',AVERAGE-BANDWIDTH=' + average + ',RESOLUTION=' + v.width + 'x' + v.height + ',FRAME-RATE=30.000,CODECS="' + codec + '"', v.height + '/index.m3u8');
  console.log('Desktop ' + v.width + 'x' + v.height + ': mean ' + Math.round(average / 1000) + ' kbps, peak ' + Math.round(peak / 1000) + ' kbps');
}
fs.writeFileSync(path.join(output, 'master.m3u8'), master.join('\n') + '\n');
