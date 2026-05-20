import { motion } from 'framer-motion'
import { Square, Zap, Clock } from 'lucide-react'
import { useStore } from '../../store'

export default function ExtractionProgress() {
  const {
    extractionProgress, totalExpectedFrames, extractedFrames,
    extractionStartTime, abortCurrentExtraction,
  } = useStore()

  const elapsed = extractionStartTime ? (Date.now() - extractionStartTime) / 1000 : 0
  const framesExtracted = extractedFrames.length
  const rate = elapsed > 0 ? framesExtracted / elapsed : 0
  const remaining = rate > 0 && totalExpectedFrames > framesExtracted
    ? ((totalExpectedFrames - framesExtracted) / rate).toFixed(0)
    : null

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card rounded-2xl p-8 w-full max-w-md text-center"
      >
        {/* Animated icon */}
        <div className="relative w-20 h-20 mx-auto mb-6">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
            className="absolute inset-0 rounded-full border-2 border-blue-500/20 border-t-blue-500"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
            className="absolute inset-3 rounded-full border border-cyan-500/20 border-t-cyan-500"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <Zap size={24} className="text-blue-400 animate-pulse" />
          </div>
        </div>

        <h2 className="text-xl font-display font-bold text-white mb-1">Extracting Frames</h2>
        <p className="text-slate-500 text-sm mb-6">FFmpeg.wasm is processing your video</p>

        {/* Progress bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-slate-500 mb-2">
            <span>{framesExtracted} / {totalExpectedFrames || '?'} frames</span>
            <span>{extractionProgress}%</span>
          </div>
          <div className="h-2 bg-bg-secondary rounded-full overflow-hidden">
            <motion.div
              className="h-full progress-bar"
              animate={{ width: `${extractionProgress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Elapsed', value: `${elapsed.toFixed(0)}s` },
            { label: 'Rate', value: rate > 0 ? `${rate.toFixed(1)}/s` : '—' },
            { label: 'Remaining', value: remaining ? `~${remaining}s` : '—' },
          ].map((s) => (
            <div key={s.label} className="bg-bg-secondary/60 rounded-lg py-2 px-3">
              <div className="text-white text-sm font-mono font-semibold">{s.value}</div>
              <div className="text-slate-600 text-xs">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Abort */}
        <button
          onClick={abortCurrentExtraction}
          className="flex items-center gap-2 mx-auto px-5 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm hover:bg-red-500/20 transition-all"
        >
          <Square size={14} />
          Abort Extraction
        </button>

        {/* Live preview strip */}
        {extractedFrames.length > 0 && (
          <div className="mt-6 pt-6 border-t border-border-subtle">
            <p className="text-xs text-slate-600 mb-3">Live preview</p>
            <div className="flex gap-2 overflow-hidden justify-center">
              {extractedFrames.slice(-5).map((f) => (
                <div key={f.id} className="w-14 h-9 rounded overflow-hidden flex-shrink-0 border border-border-subtle">
                  <img src={f.url} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
