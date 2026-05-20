import { motion } from 'framer-motion'
import { Film, Cpu, AlertCircle, Zap } from 'lucide-react'
import { useStore } from '../../store'
import { useFFmpeg } from '../../hooks/useFFmpeg'
import VideoInfo from '../upload/VideoInfo'
import ExtractionSettings from '../settings/ExtractionSettings'
import Footer from './Footer'

export default function LeftPanel() {
  const {
    videoFile, isFFmpegLoaded, isFFmpegLoading, isExtracting, extractionError,
    getEstimatedFrameCount, appPhase, setAppPhase,
  } = useStore()
  const { extractFrames } = useFFmpeg()

  const canExtract = videoFile && !isExtracting && getEstimatedFrameCount() > 0

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 px-4 py-4 border-b border-border-subtle flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
          <Film size={16} className="text-white" />
        </div>
        <div>
          <h1 className="text-base font-display font-bold text-white">Drishyam</h1>
          <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${isFFmpegLoaded ? 'bg-green-400' : isFFmpegLoading ? 'bg-yellow-400 animate-pulse' : 'bg-slate-600'}`} />
            <span className="text-xs text-slate-500 font-mono">
              {isFFmpegLoaded ? 'FFmpeg ready' : isFFmpegLoading ? 'Loading FFmpeg...' : 'FFmpeg not loaded'}
            </span>
          </div>
        </div>
      </div>

      {/* Scrollable settings */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
        {/* Video info */}
        <VideoInfo />

        {/* Settings */}
        {videoFile && <ExtractionSettings />}

        {/* Error */}
        {extractionError && (
          <div className="glass-card rounded-xl p-3 border border-red-500/30 flex items-start gap-2">
            <AlertCircle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-red-400">Extraction Error</div>
              <div className="text-xs text-slate-500 mt-0.5">{extractionError}</div>
            </div>
          </div>
        )}
      </div>

      {/* Extract button */}
      {videoFile && (
        <div className="flex-shrink-0 px-3 pb-4 pt-2 border-t border-border-subtle space-y-2">
          <motion.button
            onClick={extractFrames}
            disabled={!canExtract || isFFmpegLoading}
            whileTap={{ scale: 0.98 }}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-sm"
          >
            {isFFmpegLoading ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                />
                Loading FFmpeg...
              </>
            ) : (
              <>
                <Zap size={16} />
                Extract Frames
              </>
            )}
          </motion.button>
          {!isFFmpegLoaded && !isFFmpegLoading && (
            <p className="text-xs text-slate-600 text-center">FFmpeg will load on first extraction (~15MB)</p>
          )}
        </div>
      )}

      {/* Footer */}
      <Footer compact />
    </div>
  )
}

