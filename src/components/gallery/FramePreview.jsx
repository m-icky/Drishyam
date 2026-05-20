import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { X, Download, ChevronLeft, ChevronRight } from 'lucide-react'
import { useStore } from '../../store'
import { useDownload } from '../../hooks/useDownload'
import { formatFileSize, formatTimestamp } from '../../hooks/useVideoMeta'

export default function FramePreview({ frame, onClose }) {
  const { extractedFrames, setPreviewFrame } = useStore()
  const { downloadSingle } = useDownload()
  const currentIndex = extractedFrames.findIndex(f => f.id === frame.id)

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [currentIndex])

  const prev = () => {
    if (currentIndex > 0) setPreviewFrame(extractedFrames[currentIndex - 1])
  }

  const next = () => {
    if (currentIndex < extractedFrames.length - 1) setPreviewFrame(extractedFrames[currentIndex + 1])
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-5xl w-full glass-card rounded-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm text-blue-400">{frame.filename}</span>
            <span className="tag">{formatTimestamp(frame.timestamp)}</span>
            <span className="text-xs text-slate-600">{formatFileSize(frame.size)}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => downloadSingle(frame)}
              className="btn-secondary flex items-center gap-1.5 text-xs py-1.5 px-3"
            >
              <Download size={13} />
              Download
            </button>
            <button onClick={onClose} className="btn-ghost p-2">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Image */}
        <div className="relative bg-black flex items-center justify-center" style={{ maxHeight: '70vh' }}>
          <img
            src={frame.url}
            alt={frame.filename}
            className="max-w-full max-h-full object-contain"
            style={{ maxHeight: '70vh' }}
          />

          {/* Nav buttons */}
          {currentIndex > 0 && (
            <button
              onClick={prev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 border border-white/10 flex items-center justify-center text-white hover:bg-blue-500/30 transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
          )}
          {currentIndex < extractedFrames.length - 1 && (
            <button
              onClick={next}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 border border-white/10 flex items-center justify-center text-white hover:bg-blue-500/30 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-border-subtle flex items-center justify-between text-xs text-slate-500">
          <span>Frame {currentIndex + 1} of {extractedFrames.length}</span>
          <span className="font-mono">← → to navigate · ESC to close</span>
        </div>
      </motion.div>
    </motion.div>
  )
}
