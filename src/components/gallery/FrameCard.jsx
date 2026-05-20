import { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, CheckSquare, Square, Expand } from 'lucide-react'
import { useStore } from '../../store'
import { useDownload } from '../../hooks/useDownload'
import { formatFileSize, formatTimestamp } from '../../hooks/useVideoMeta'

export default function FrameCard({ frame, index }) {
  const { selectedFrames, toggleFrameSelection, setPreviewFrame } = useStore()
  const { downloadSingle } = useDownload()
  const [imgLoaded, setImgLoaded] = useState(false)
  const isSelected = selectedFrames.has(frame.id)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.02, 0.5) }}
      className={`relative group rounded-xl overflow-hidden cursor-pointer border transition-all duration-200 ${
        isSelected
          ? 'border-blue-500/60 shadow-glow-blue'
          : 'border-border-subtle hover:border-blue-500/30'
      }`}
      onClick={() => toggleFrameSelection(frame.id)}
    >
      {/* Image */}
      <div className="relative aspect-video bg-bg-secondary">
        {!imgLoaded && (
          <div className="absolute inset-0 bg-gradient-to-br from-bg-secondary to-bg-tertiary animate-pulse" />
        )}
        <img
          src={frame.url}
          alt={frame.filename}
          className="w-full h-full object-cover"
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
        />

        {/* Selection overlay */}
        <div className={`absolute inset-0 bg-blue-500/10 transition-opacity duration-150 ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />

        {/* Selection indicator */}
        <div className={`absolute top-2 left-2 text-white transition-all duration-150 ${isSelected ? 'opacity-100 scale-100' : 'opacity-0 group-hover:opacity-70 scale-90'}`}>
          {isSelected
            ? <CheckSquare size={16} className="text-blue-400 drop-shadow" />
            : <Square size={16} className="drop-shadow" />
          }
        </div>

        {/* Actions overlay */}
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
          <button
            onClick={(e) => { e.stopPropagation(); setPreviewFrame(frame) }}
            className="w-7 h-7 rounded-lg bg-black/60 backdrop-blur border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-blue-500/40 transition-colors"
          >
            <Expand size={12} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); downloadSingle(frame) }}
            className="w-7 h-7 rounded-lg bg-black/60 backdrop-blur border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-orange-500/40 transition-colors"
          >
            <Download size={12} />
          </button>
        </div>

        {/* Timestamp badge */}
        <div className="absolute bottom-2 left-2">
          <span className="text-xs font-mono bg-black/70 backdrop-blur text-cyan-400 px-1.5 py-0.5 rounded border border-cyan-500/20">
            {formatTimestamp(frame.timestamp)}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="px-2.5 py-2 bg-bg-card/80">
        <div className="text-xs font-mono text-slate-400 truncate">{frame.filename}</div>
        <div className="flex items-center justify-between mt-0.5">
          <span className="text-xs text-slate-600">{formatFileSize(frame.size)}</span>
          <span className="text-xs text-slate-600 font-mono">#{String(frame.index + 1).padStart(4, '0')}</span>
        </div>
      </div>
    </motion.div>
  )
}
