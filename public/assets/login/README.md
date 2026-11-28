# Login Background Media Placeholder

Replace the placeholder assets below with the final production login media files:

- `login-bg.mp4` — Full-screen looping muted background video for `/login` (recommended: 1080p H.264 MP4, muted, optimized for web streaming).
- `login-poster.webp` — Static poster frame shown before playback starts, on slow mobile connections, and when `prefers-reduced-motion: reduce` is active.

Until `login-bg.mp4` and `login-poster.webp` are placed in this folder, `src/app/login/page.tsx` falls back cleanly to the existing hero fleet video and poster in `/assets/hero-video/`.
