import { useCallback } from 'react'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import { useStore } from '../store'

export function useDownload() {
  const { extractedFrames, selectedFrames, addToast } = useStore()

  const downloadSingle = useCallback((frame) => {
    saveAs(frame.blob, frame.filename)
  }, [])

  const downloadSelected = useCallback(async () => {
    const frames = extractedFrames.filter((f) => selectedFrames.has(f.id))
    if (frames.length === 0) return

    if (frames.length === 1) {
      downloadSingle(frames[0])
      return
    }

    const zip = new JSZip()
    const folder = zip.folder('frames')
    frames.forEach((frame) => {
      folder.file(frame.filename, frame.blob)
    })

    addToast({ type: 'info', message: `Zipping ${frames.length} frames...` })
    const blob = await zip.generateAsync({ type: 'blob', compression: 'STORE' })
    saveAs(blob, 'drishyam_selected.zip')
    addToast({ type: 'success', message: 'Download started!' })
  }, [extractedFrames, selectedFrames, downloadSingle, addToast])

  const downloadAll = useCallback(async () => {
    if (extractedFrames.length === 0) return

    if (extractedFrames.length === 1) {
      downloadSingle(extractedFrames[0])
      return
    }

    const zip = new JSZip()
    const folder = zip.folder('frames')

    addToast({ type: 'info', message: `Zipping ${extractedFrames.length} frames...` })

    for (const frame of extractedFrames) {
      folder.file(frame.filename, frame.blob)
    }

    const blob = await zip.generateAsync({ 
      type: 'blob', 
      compression: 'STORE',
      streamFiles: true,
    })
    saveAs(blob, 'drishyam_all_frames.zip')
    addToast({ type: 'success', message: `Downloaded ${extractedFrames.length} frames as ZIP!` })
  }, [extractedFrames, downloadSingle, addToast])

  return { downloadSingle, downloadSelected, downloadAll }
}
