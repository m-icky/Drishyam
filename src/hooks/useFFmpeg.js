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
    if (ffmpegInstance && isFFmpegLoaded) return ffmpegInstance
    if (loadingPromise) return loadingPromise

    loadingPromise = (async () => {
      setFFmpegLoading(true)
      try {
        ffmpegInstance = new FFmpeg()
        const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm'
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
        throw err
      }
    })()

    return loadingPromise
  }, [isFFmpegLoaded, setFFmpegLoaded, setFFmpegLoading])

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

    try {
      const ffmpeg = await loadFFmpeg()

      if (abortRef.current) {
        failExtraction('Aborted')
        return
      }

      // Write input file
      ffmpeg.writeFile('input.' + (videoFile.name.split('.').pop() || 'mp4'), await fetchFile(videoFile))

      // Build FFmpeg args
      const args = []
      const ext = outputFormat === 'jpg' ? 'jpg' : outputFormat === 'webp' ? 'webp' : 'png'
      
      // Time range
      if (useTimeRange) {
        args.push('-ss', formatTime(startTime), '-to', formatTime(endTime))
      }

      args.push('-i', 'input.' + (videoFile.name.split('.').pop() || 'mp4'))

      // Scale filter
      let vf = ''
      if (extractionMode === 'auto') {
        vf = `fps=${fps}`
      } else {
        if (specificTimestamps.length > 0) {
          // Extract specific timestamps via select filter
          const selects = specificTimestamps.map(t => `eq(t\\,${t})`).join('+')
          vf = `select='${selects}',setpts=N/FRAME_RATE/TB`
        } else {
          vf = `fps=1/${intervalSeconds}`
        }
      }

      if (resolution === '2x') {
        vf += ',scale=iw*2:ih*2:flags=lanczos'
      } else if (resolution === '4x') {
        vf += ',scale=iw*4:ih*4:flags=lanczos'
      }

      args.push('-vf', vf)

      // Output quality
      if (outputFormat === 'jpg') {
        args.push('-q:v', String(Math.round(2 + (100 - quality) / 100 * 29))) // FFmpeg jpg quality 2-31
      } else if (outputFormat === 'webp') {
        args.push('-quality', String(quality))
      }

      // Frame naming
      args.push(`frame_%04d.${ext}`)

      // Progress tracking
      ffmpeg.on('progress', ({ progress }) => {
        if (abortRef.current) return
        updateProgress(Math.min(99, Math.round(progress * 100)))
      })

      await ffmpeg.exec(args)

      if (abortRef.current) {
        failExtraction('Aborted')
        return
      }

      // Read output files
      const files = await ffmpeg.listDir('/')
      const frameFiles = files
        .filter(f => !f.isDir && f.name.startsWith('frame_') && f.name.endsWith(`.${ext}`))
        .sort((a, b) => a.name.localeCompare(b.name))

      for (let i = 0; i < frameFiles.length; i++) {
        if (abortRef.current) break

        const file = frameFiles[i]
        const data = await ffmpeg.readFile(file.name)
        const mimeType = outputFormat === 'jpg' ? 'image/jpeg' : outputFormat === 'webp' ? 'image/webp' : 'image/png'
        const blob = new Blob([data.buffer], { type: mimeType })
        const url = URL.createObjectURL(blob)

        // Parse frame number to estimate timestamp
        const frameNum = parseInt(file.name.match(/\d+/)?.[0] || '1')
        const timestamp = extractionMode === 'auto'
          ? (useTimeRange ? startTime : 0) + (frameNum - 1) / fps
          : (useTimeRange ? startTime : 0) + (frameNum - 1) * intervalSeconds

        addFrame({
          id: `frame_${i}`,
          blob,
          url,
          filename: `${filenamePrefix}_${String(i + 1).padStart(4, '0')}.${ext}`,
          timestamp,
          width: videoMeta?.width || 0,
          height: videoMeta?.height || 0,
          size: blob.size,
          index: i,
        })

        updateProgress(Math.round(((i + 1) / frameFiles.length) * 100))

        // Cleanup FFmpeg file to save memory
        ffmpeg.deleteFile(file.name)
      }

      // Cleanup input
      try { ffmpeg.deleteFile('input.' + (videoFile.name.split('.').pop() || 'mp4')) } catch {}

      finishExtraction()
      addToast({ type: 'success', message: `Extracted ${frameFiles.length} frames successfully!` })

    } catch (err) {
      if (!abortRef.current) {
        failExtraction(err.message)
        addToast({ type: 'error', message: 'Extraction failed: ' + err.message })
      }
    }
  }, [
    videoFile, videoMeta, extractionMode, fps, intervalSeconds, specificTimestamps,
    useTimeRange, startTime, endTime, outputFormat, quality, resolution, filenamePrefix,
    loadFFmpeg, startExtraction, updateProgress, addFrame, finishExtraction, failExtraction, addToast, getEstimatedFrameCount
  ])

  return { loadFFmpeg, extractFrames }
}

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = (seconds % 60).toFixed(2)
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(Math.floor(s)).padStart(2,'0')}`
}
