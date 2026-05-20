import { motion } from 'framer-motion'
import { Film, Clock, Monitor, HardDrive, Zap, X } from 'lucide-react'
import { useStore } from '../../store'
import { formatDuration, formatFileSize } from '../../hooks/useVideoMeta'

export default function VideoInfo() {
  const { videoMeta, videoUrl, clearVideo } = useStore()
  if (!videoMeta) return null

  const stats = [
    { icon: <Clock size={13} />, label: 'Duration', value: formatDuration(videoMeta.duration) },
    { icon: <Monitor size={13} />, label: 'Resolution', value: `${videoMeta.width}×${videoMeta.height}` },
    { icon: <HardDrive size={13} />, label: 'File Size', value: formatFileSize(videoMeta.size) },
    { icon: <Zap size={13} />, label: 'FPS', value: `~${videoMeta.fps}` },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-xl overflow-hidden"
    >
      {/* Video preview */}
      <div className="relative bg-black aspect-video">
        <video
          src={videoUrl}
          className="w-full h-full object-contain"
          controls
          preload="metadata"
        />
        <div className="absolute top-2 left-2">
          <span className="tag">PREVIEW</span>
        </div>
        <button
          onClick={clearVideo}
          className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/60 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-red-500/30 transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      {/* Meta */}
      <div className="p-3">
        <div className="flex items-center gap-2 mb-3 min-w-0">
          <Film size={14} className="text-blue-400 flex-shrink-0" />
          <span className="text-xs text-slate-300 font-mono truncate">{videoMeta.name}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {stats.map((s) => (
            <div key={s.label} className="bg-bg-secondary/60 rounded-lg px-3 py-2 flex items-center gap-2">
              <span className="text-blue-400/60">{s.icon}</span>
              <div>
                <div className="text-slate-500 text-xs">{s.label}</div>
                <div className="text-white text-xs font-mono font-semibold">{s.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
