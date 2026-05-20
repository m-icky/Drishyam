# Drishyam 🎬

**Cinematic frame extraction from any video — directly in your browser.**

## Features

- 🎥 **Video Upload** — Drag & drop MP4, MOV, WEBM, AVI (up to 4GB)
- ⚡ **Auto FPS Mode** — Extract at 1, 5, 10, 24, 30, 60 fps or custom
- 🎯 **Manual Mode** — Extract every N seconds or at specific timestamps
- ⏱ **Time Range** — Extract frames from specific start/end times
- 🖼 **Output Formats** — JPG, PNG, WEBP with quality/resolution control
- 📦 **Bulk Download** — ZIP all frames or download selected
- 🔒 **100% Private** — All processing via FFmpeg.wasm, no server uploads
- 🌐 **No Account Required** — Free, works offline after first load

## Getting Started

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
npm run preview
```

## Tech Stack

- **React 18** + Vite
- **TailwindCSS** — utility-first styling
- **Framer Motion** — animations
- **FFmpeg.wasm** — in-browser video processing
- **Zustand** — state management
- **JSZip + FileSaver.js** — bulk download
- **Lucide React** — icons

## Architecture

```
src/
├── components/
│   ├── ui/          # Toast, shared UI
│   ├── layout/      # Onboarding, LeftPanel
│   ├── upload/      # UploadZone, VideoInfo
│   ├── settings/    # ExtractionSettings
│   ├── extraction/  # ExtractionProgress
│   └── gallery/     # Gallery, FrameCard, FramePreview
├── hooks/           # useFFmpeg, useVideoMeta, useDownload
├── store/           # Zustand store
└── App.jsx
```

## Notes

- FFmpeg.wasm is loaded lazily (~15MB) on first extraction
- Requires COOP/COEP headers (configured in vite.config.js)
- Large frame counts (>500) trigger a Disk Protection warning
