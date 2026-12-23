# Mar cinematic tour assets

Production serves only the committed, already encoded HLS segments inside `public/media/hero/mobile-hls-abr-static-v1` (480p, 720p, 1080p, 24 fps) and `public/media/hero/desktop-hls-abr-static-v1` (720p, 1080p, 30 fps). Both use H.264 fragmented MP4 and independent segments. There is no complete MP4 fallback or FFmpeg operation during build/dev.

Original sources are stored only on GitHub's [archive/video-sources branch](https://github.com/karmsalem2015-wq/mar/tree/archive/video-sources), with automatic Vercel deployments disabled. For future video changes, recover the sources from the archive, use the previous encoder recipes from commit `ab622519bd51586af8c58a4827c33b8335db04a1` locally, validate the output, then commit the new HLS files under a new immutable versioned URL. Never place the source MP4s in production public files.

