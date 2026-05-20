import { useCallback } from 'react'

export function useVideoMeta() {
  const getVideoMeta = useCallback((file, url) => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video')
      video.preload = 'metadata'
      video.src = url

      video.onloadedmetadata = () => {
        resolve({
          name: file.name,
          duration: video.duration,
          width: video.videoWidth,
          height: video.videoHeight,
          size: file.size,
          fps: 30, // Default - can't read FPS from HTML5 video easily
          type: file.type,
        })
      }

      video.onerror = () => reject(new Error('Failed to load video metadata'))
    })
  }, [])

  return { getVideoMeta }
}

export function formatDuration(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
  return `${m}:${String(s).padStart(2,'0')}`
}

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
}

export function formatTimestamp(seconds) {
  if (isNaN(seconds)) return '0:00.000'
  const m = Math.floor(seconds / 60)
  const s = (seconds % 60).toFixed(3)
  return `${m}:${String(s).padStart(6, '0')}`
}
