import { useRef, useCallback } from 'react'
import { FFmpeg } from '@ffmpeg/ffmpeg'
import { fetchFile, toBlobURL } from '@ffmpeg/util'
import { useStore } from '../store'

let ffmpegInstance = null
let loadingPromise = null

export function useFFmpeg() {
  const abortRef = useRef(false)
  const { 
    setFFmpegLoaded, setFFmpegLoading, isFFmpegLoaded,
    startExtraction, updateProgress, addFrame, finishExtraction, failExtraction,
    addToast,
    videoFile, videoMeta,
    extractionMode, fps, intervalSeconds, specificTimestamps,
    useTimeRange, startTime, endTime,
    outputFormat, quality, resolution, filenamePrefix,
    getEstimatedFrameCount,
  } = useStore()

  const loadFFmpeg = useCallback(async () => {
    if (ffmpegInstance && ffmpegInstance.loaded) return ffmpegInstance
    if (loadingPromise) return loadingPromise

    loadingPromise = (async () => {
      setFFmpegLoading(true)
      try {
        ffmpegInstance = new FFmpeg()
        const baseURL = '/ffmpeg'
        await ffmpegInstance.load({
          coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
          wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
        })
        setFFmpegLoaded(true)
        setFFmpegLoading(false)
        return ffmpegInstance
      } catch (err) {
        setFFmpegLoading(false)
        loadingPromise = null
        console.error('Failed to load FFmpeg:', err)
        throw err
      }
    })()

    return loadingPromise
  }, [setFFmpegLoaded, setFFmpegLoading])

  const extractFrames = useCallback(async () => {
    if (!videoFile) return

    abortRef.current = false
    const estimated = getEstimatedFrameCount()
    
    if (estimated > 500) {
      const ok = window.confirm(
        `⚠️ Disk Protection Warning\n\nYou're about to extract ~${estimated} frames. This may use significant memory and could slow your browser.\n\nContinue?`
      )
      if (!ok) return
    }

    const abortFn = () => { abortRef.current = true }
    startExtraction(estimated, abortFn)

    // Calculate exact target timestamps
    const duration = videoMeta?.duration || 1
    const timestamps = calculateTimestamps({
      duration, extractionMode, fps, intervalSeconds, specificTimestamps,
      useTimeRange, startTime, endTime
    })

    if (timestamps.length === 0) {
      failExtraction('No frames to extract in the specified range.')
      return
    }

    // Engine 1: Fast Native GPU Canvas Extractor (Zero WASM Heap Overhead)
    try {
      await extractViaNativeCanvas({
        videoFile, timestamps, outputFormat, quality, resolution, videoMeta,
        filenamePrefix, addFrame, updateProgress, abortRef
      })

      if (abortRef.current) {
        failExtraction('Aborted')
        return
      }

      finishExtraction()
      addToast({ type: 'success', message: `Extracted ${timestamps.length} frames successfully!` })
      return
    } catch (canvasErr) {
      console.warn('Native GPU extraction failed or unsupported codec, falling back to Batched FFmpeg WASM:', canvasErr)
    }

    // Engine 2: Batched FFmpeg WASM Fallback (Prevent WASM memory access out of bounds)
    try {
      const ffmpeg = await loadFFmpeg()

      if (abortRef.current) {
        failExtraction('Aborted')
        return
      }

      const rawExt = videoFile.name.includes('.') ? videoFile.name.split('.').pop().toLowerCase() : 'mp4'
      const inputExt = rawExt.replace(/[^a-z0-9]/g, '') || 'mp4'
      const inputFileName = `input.${inputExt}`

      await ffmpeg.writeFile(inputFileName, await fetchFile(videoFile))

      const ext = outputFormat === 'jpg' ? 'jpg' : outputFormat === 'webp' ? 'webp' : 'png'
      const batchSize = 15 // Small batch to prevent WebAssembly memory access out of bounds

      for (let batchStart = 0; batchStart < timestamps.length; batchStart += batchSize) {
        if (abortRef.current) break

        const batchTimestamps = timestamps.slice(batchStart, batchStart + batchSize)
        const batchStartTime = batchTimestamps[0]
        const batchEndTime = batchTimestamps[batchTimestamps.length - 1] + 0.1

        const args = ['-ss', formatTime(batchStartTime), '-to', formatTime(batchEndTime), '-i', inputFileName]

        let vf = extractionMode === 'auto' ? `fps=${fps}` : `fps=1/${intervalSeconds}`
        if (resolution === '2x') vf += ',scale=iw*2:ih*2:flags=lanczos'
        else if (resolution === '4x') vf += ',scale=iw*4:ih*4:flags=lanczos'
        args.push('-vf', vf)

        if (outputFormat === 'jpg') {
          args.push('-q:v', String(Math.round(2 + (100 - quality) / 100 * 29)))
        } else if (outputFormat === 'webp') {
          args.push('-quality', String(quality))
        }

        args.push(`batch_%04d.${ext}`)

        const exitCode = await ffmpeg.exec(args)
        if (exitCode !== 0) {
          throw new Error(`FFmpeg exit code ${exitCode} during batch extraction`)
        }

        let files = []
        try { files = await ffmpeg.listDir('/') } catch { files = await ffmpeg.listDir('.') }

        const frameFiles = files
          .filter(f => !f.isDir && f.name.startsWith('batch_') && f.name.endsWith(`.${ext}`))
          .sort((a, b) => a.name.localeCompare(b.name))

        for (let i = 0; i < frameFiles.length; i++) {
          if (abortRef.current) break

          const globalIndex = batchStart + i
          if (globalIndex >= timestamps.length) break

          const file = frameFiles[i]
          const data = await ffmpeg.readFile(file.name)
          const mimeType = outputFormat === 'jpg' ? 'image/jpeg' : outputFormat === 'webp' ? 'image/webp' : 'image/png'
          const blob = new Blob([data.buffer], { type: mimeType })
          const url = URL.createObjectURL(blob)

          addFrame({
            id: `frame_${globalIndex}`,
            blob,
            url,
            filename: `${filenamePrefix}_${String(globalIndex + 1).padStart(4, '0')}.${ext}`,
            timestamp: timestamps[globalIndex],
            width: videoMeta?.width || 0,
            height: videoMeta?.height || 0,
            size: blob.size,
            index: globalIndex,
          })

          updateProgress(Math.round(((globalIndex + 1) / timestamps.length) * 100))

          try { await ffmpeg.deleteFile(file.name) } catch {}
        }
      }

      try { await ffmpeg.deleteFile(inputFileName) } catch {}

      if (abortRef.current) {
        failExtraction('Aborted')
        return
      }

      finishExtraction()
      addToast({ type: 'success', message: `Extracted ${timestamps.length} frames successfully!` })

    } catch (err) {
      if (!abortRef.current) {
        const errorMsg = err?.message || (typeof err === 'string' ? err : String(err)) || 'Unknown error during extraction'
        console.error('Extraction error:', err)
        failExtraction(errorMsg)
        addToast({ type: 'error', message: `Extraction failed: ${errorMsg}` })
      }
    }
  }, [
    videoFile, videoMeta, extractionMode, fps, intervalSeconds, specificTimestamps,
    useTimeRange, startTime, endTime, outputFormat, quality, resolution, filenamePrefix,
    loadFFmpeg, startExtraction, updateProgress, addFrame, finishExtraction, failExtraction, addToast, getEstimatedFrameCount
  ])

  return { loadFFmpeg, extractFrames }
}

function calculateTimestamps({ duration, extractionMode, fps, intervalSeconds, specificTimestamps, useTimeRange, startTime, endTime }) {
  const start = useTimeRange ? Math.max(0, startTime) : 0
  const end = useTimeRange ? Math.min(duration, endTime) : duration
  if (end <= start) return []

  const timestamps = []

  if (extractionMode === 'auto') {
    const step = 1 / Math.max(0.1, fps)
    for (let t = start; t < end - 0.001; t += step) {
      timestamps.push(Number(t.toFixed(4)))
    }
  } else {
    if (specificTimestamps && specificTimestamps.length > 0) {
      for (const t of specificTimestamps) {
        if (t >= start && t <= end) {
          timestamps.push(Number(t.toFixed(4)))
        }
      }
    } else {
      const step = Math.max(0.1, intervalSeconds)
      for (let t = start; t < end - 0.001; t += step) {
        timestamps.push(Number(t.toFixed(4)))
      }
    }
  }

  return timestamps
}

async function extractViaNativeCanvas({
  videoFile, timestamps, outputFormat, quality, resolution, videoMeta,
  filenamePrefix, addFrame, updateProgress, abortRef
}) {
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'

  const videoUrl = URL.createObjectURL(videoFile)
  video.src = videoUrl

  await new Promise((resolve, reject) => {
    const onMeta = () => {
      cleanup()
      resolve()
    }
    const onError = () => {
      cleanup()
      reject(new Error('HTML5 Video player unable to decode this file'))
    }
    const cleanup = () => {
      video.removeEventListener('loadedmetadata', onMeta)
      video.removeEventListener('error', onError)
    }
    video.addEventListener('loadedmetadata', onMeta)
    video.addEventListener('error', onError)
  })

  const scaleMultiplier = resolution === '2x' ? 2 : resolution === '4x' ? 4 : 1
  const width = (videoMeta?.width || video.videoWidth || 1280) * scaleMultiplier
  const height = (videoMeta?.height || video.videoHeight || 720) * scaleMultiplier

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { alpha: outputFormat === 'png', willReadFrequently: true })

  const mimeType = outputFormat === 'jpg' ? 'image/jpeg' : outputFormat === 'webp' ? 'image/webp' : 'image/png'
  const qualityValue = outputFormat === 'png' ? undefined : quality / 100
  const ext = outputFormat === 'jpg' ? 'jpg' : outputFormat === 'webp' ? 'webp' : 'png'

  const seekTo = (time) => new Promise((resolve) => {
    const targetTime = Math.max(0, Math.min(time, video.duration - 0.01))
    
    if (Math.abs(video.currentTime - targetTime) < 0.001) {
      requestAnimationFrame(() => resolve())
      return
    }

    let done = false
    const finish = () => {
      if (done) return
      done = true
      video.removeEventListener('seeked', onSeeked)
      video.removeEventListener('error', onError)
      clearTimeout(timer)
      requestAnimationFrame(() => resolve())
    }

    const onSeeked = finish
    const onError = finish
    const timer = setTimeout(finish, 400)

    video.addEventListener('seeked', onSeeked)
    video.addEventListener('error', onError)
    video.currentTime = targetTime
  })

  for (let i = 0; i < timestamps.length; i++) {
    if (abortRef.current) break

    const t = timestamps[i]
    await seekTo(t)

    if (abortRef.current) break

    ctx.drawImage(video, 0, 0, width, height)

    const blob = await new Promise(res => canvas.toBlob(res, mimeType, qualityValue))
    if (!blob) throw new Error('Canvas frame render failed')

    const url = URL.createObjectURL(blob)

    addFrame({
      id: `frame_${i}`,
      blob,
      url,
      filename: `${filenamePrefix}_${String(i + 1).padStart(4, '0')}.${ext}`,
      timestamp: t,
      width,
      height,
      size: blob.size,
      index: i,
    })

    updateProgress(Math.round(((i + 1) / timestamps.length) * 100))
  }

  URL.revokeObjectURL(videoUrl)
}

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = (seconds % 60).toFixed(2)
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(Math.floor(s)).padStart(2,'0')}`
}
