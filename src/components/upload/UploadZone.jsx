import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, Film, AlertCircle } from 'lucide-react'
import { useStore } from '../../store'
import { useVideoMeta } from '../../hooks/useVideoMeta'
import { formatFileSize } from '../../hooks/useVideoMeta'
import Footer from '../layout/Footer'

const ACCEPTED = ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-msvideo', 'video/avi']
const ACCEPTED_EXT = ['.mp4', '.mov', '.webm', '.avi']

export default function UploadZone() {
  const { setVideoFile, addToast } = useStore()
  const { getVideoMeta } = useVideoMeta()
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const inputRef = useRef()

  const processFile = useCallback(async (file) => {
    setError(null)
    if (!file) return

    const isVideo = ACCEPTED.includes(file.type) || ACCEPTED_EXT.some(ext => file.name.toLowerCase().endsWith(ext))
    if (!isVideo) {
      setError('Unsupported file type. Please upload MP4, MOV, WEBM, or AVI.')
      return
    }

    if (file.size > 4 * 1024 * 1024 * 1024) {
      setError('File too large (max 4GB).')
      return
    }

    setLoading(true)
    try {
      const url = URL.createObjectURL(file)
      const meta = await getVideoMeta(file, url)
      setVideoFile(file, url, meta)
      addToast({ type: 'success', message: `Loaded: ${file.name}` })
    } catch (err) {
      setError('Failed to read video metadata.')
      addToast({ type: 'error', message: err.message })
    } finally {
      setLoading(false)
    }
  }, [setVideoFile, getVideoMeta, addToast])

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    processFile(file)
  }, [processFile])

  const onDragOver = (e) => { e.preventDefault(); setIsDragging(true) }
  const onDragLeave = () => setIsDragging(false)
  const onInputChange = (e) => processFile(e.target.files?.[0])

  return (
    <div className="min-h-screen flex flex-col justify-between relative">
      <div className="flex-grow flex flex-col items-center justify-center p-6 w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-xl"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <Film size={16} className="text-white" />
              </div>
              <h1 className="text-xl font-display font-semibold text-white">Drishyam</h1>
            </div>
            <p className="text-slate-500 text-sm">Drop your video to begin frame extraction</p>
          </div>

          {/* Drop zone */}
          <motion.div
            animate={{
              borderColor: isDragging ? 'rgba(59,130,246,0.6)' : error ? 'rgba(239,68,68,0.3)' : 'rgba(59,130,246,0.15)',
              backgroundColor: isDragging ? 'rgba(59,130,246,0.05)' : 'rgba(10,16,32,0.6)',
            }}
            transition={{ duration: 0.2 }}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onClick={() => inputRef.current?.click()}
            className="relative border-2 border-dashed rounded-2xl p-12 cursor-pointer flex flex-col items-center gap-4 text-center overflow-hidden"
            style={{ backdropFilter: 'blur(16px)' }}
          >
            {/* Glow effect when dragging */}
            <AnimatePresence>
              {isDragging && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-blue-500/5 pointer-events-none"
                />
              )}
            </AnimatePresence>

            <motion.div
              animate={{ scale: isDragging ? 1.1 : 1, rotate: isDragging ? 5 : 0 }}
              className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border border-blue-500/20 flex items-center justify-center"
            >
              {loading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  className="w-7 h-7 border-2 border-blue-400 border-t-transparent rounded-full"
                />
              ) : (
                <Upload size={28} className="text-blue-400" />
              )}
            </motion.div>

            <div>
              <p className="text-white font-display font-semibold text-lg mb-1">
                {isDragging ? 'Drop it here' : 'Drop your video'}
              </p>
              <p className="text-slate-500 text-sm">or click to browse files</p>
            </div>

            <div className="flex gap-2 flex-wrap justify-center">
              {['MP4', 'MOV', 'WEBM', 'AVI'].map(fmt => (
                <span key={fmt} className="tag">{fmt}</span>
              ))}
            </div>

            <p className="text-slate-600 text-xs">Max 4GB · Seamless processing</p>

            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED.join(',') + ',' + ACCEPTED_EXT.join(',')}
              className="hidden"
              onChange={onInputChange}
            />
          </motion.div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-3 flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3"
              >
                <AlertCircle size={16} />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tips */}
          <div className="mt-6 grid grid-cols-3 gap-3">
            {[
              { label: 'Secure', desc: 'Encrypted and secure processing' },
              { label: 'Fast', desc: 'Native-speed WebAssembly' },
              { label: 'Free', desc: 'No account required' },
            ].map((tip) => (
              <div key={tip.label} className="glass-card rounded-xl p-3 text-center">
                <div className="text-sm font-display font-semibold text-blue-400 mb-1">{tip.label}</div>
                <div className="text-xs text-slate-600">{tip.desc}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
      <Footer />
    </div>
  )
}
