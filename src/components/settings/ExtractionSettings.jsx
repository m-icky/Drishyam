import { useState } from 'react'
import { motion } from 'framer-motion'
import { Zap, Sliders, Clock, Image, FileType, Ruler, Tag, Info } from 'lucide-react'
import { useStore } from '../../store'
import { formatDuration } from '../../hooks/useVideoMeta'

const FPS_OPTIONS = [1, 5, 10, 24, 30, 60]
const FORMAT_OPTIONS = ['jpg', 'png', 'webp']
const RESOLUTION_OPTIONS = [
  { value: 'original', label: 'Original' },
  { value: '2x', label: '2× Upscale' },
  { value: '4x', label: '4× Upscale' },
]

function SectionHeader({ icon, title }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <div className="text-blue-400/60">{icon}</div>
      <span className="section-title">{title}</span>
    </div>
  )
}

function Divider() {
  return <div className="glow-line my-4" />
}

export default function ExtractionSettings() {
  const {
    extractionMode, setExtractionMode,
    fps, setFps,
    intervalSeconds, setIntervalSeconds,
    specificTimestamps, setSpecificTimestamps,
    useTimeRange, setUseTimeRange,
    startTime, setStartTime,
    endTime, setEndTime,
    outputFormat, setOutputFormat,
    quality, setQuality,
    resolution, setResolution,
    filenamePrefix, setFilenamePrefix,
    videoMeta, getEstimatedFrameCount,
  } = useStore()

  const [tsInput, setTsInput] = useState('')
  const estimated = getEstimatedFrameCount()

  const addTimestamp = () => {
    const val = parseFloat(tsInput)
    if (!isNaN(val) && val >= 0) {
      setSpecificTimestamps([...specificTimestamps, val].sort((a, b) => a - b))
      setTsInput('')
    }
  }

  const removeTimestamp = (ts) => {
    setSpecificTimestamps(specificTimestamps.filter(t => t !== ts))
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Mode selector */}
      <div className="glass-card rounded-xl p-4">
        <SectionHeader icon={<Zap size={14} />} title="Extraction Mode" />
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: 'auto', label: 'Auto FPS', icon: <Zap size={14} /> },
            { value: 'manual', label: 'Manual', icon: <Sliders size={14} /> },
          ].map((mode) => (
            <button
              key={mode.value}
              onClick={() => setExtractionMode(mode.value)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-display font-medium transition-all duration-200 ${
                extractionMode === mode.value
                  ? 'bg-blue-500/20 border-blue-500/50 text-blue-300'
                  : 'bg-bg-secondary/40 border-border-subtle text-slate-500 hover:text-slate-300'
              }`}
            >
              {mode.icon}
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Auto settings */}
      {extractionMode === 'auto' && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="glass-card rounded-xl p-4"
        >
          <SectionHeader icon={<Zap size={14} />} title="Frames per Second" />
          <div className="grid grid-cols-3 gap-1.5">
            {FPS_OPTIONS.map((f) => (
              <button
                key={f}
                onClick={() => setFps(f)}
                className={`py-2 rounded-lg text-sm font-mono transition-all duration-150 ${
                  fps === f
                    ? 'bg-blue-500 text-white font-semibold shadow-glow-blue'
                    : 'bg-bg-secondary/60 text-slate-400 hover:bg-bg-tertiary hover:text-white border border-border-subtle'
                }`}
              >
                {f} fps
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <input
              type="number"
              value={fps}
              min={0.1}
              max={120}
              step={0.1}
              onChange={(e) => setFps(parseFloat(e.target.value) || 1)}
              className="input-field text-sm font-mono w-24"
            />
            <span className="text-xs text-slate-500">custom fps</span>
          </div>
        </motion.div>
      )}

      {/* Manual settings */}
      {extractionMode === 'manual' && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="glass-card rounded-xl p-4 space-y-4"
        >
          {/* Interval */}
          <div>
            <SectionHeader icon={<Clock size={14} />} title="Extract Every N Seconds" />
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={intervalSeconds}
                min={0.1}
                step={0.5}
                onChange={(e) => setIntervalSeconds(parseFloat(e.target.value) || 1)}
                className="input-field text-sm font-mono w-28"
              />
              <span className="text-xs text-slate-500">seconds between frames</span>
            </div>
          </div>

          <Divider />

          {/* Specific timestamps */}
          <div>
            <SectionHeader icon={<Clock size={14} />} title="Specific Timestamps (s)" />
            <div className="flex gap-2 mb-2">
              <input
                type="number"
                value={tsInput}
                min={0}
                step={0.1}
                onChange={(e) => setTsInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTimestamp()}
                placeholder="e.g. 1.5"
                className="input-field text-sm font-mono"
              />
              <button onClick={addTimestamp} className="btn-secondary px-3 py-2 text-sm whitespace-nowrap">
                Add
              </button>
            </div>
            {specificTimestamps.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {specificTimestamps.map((ts) => (
                  <span
                    key={ts}
                    onClick={() => removeTimestamp(ts)}
                    className="tag cursor-pointer hover:border-red-500/50 hover:text-red-400 transition-colors"
                  >
                    {ts}s ×
                  </span>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Time range */}
      <div className="glass-card rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-blue-400/60" />
            <span className="section-title">Time Range</span>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={useTimeRange}
              onChange={(e) => setUseTimeRange(e.target.checked)}
              className="custom-checkbox"
            />
            <span className="text-xs text-slate-400">Enable</span>
          </label>
        </div>
        {useTimeRange && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Start (seconds)</label>
              <input
                type="number"
                value={startTime}
                min={0}
                max={videoMeta?.duration || 9999}
                step={0.1}
                onChange={(e) => setStartTime(parseFloat(e.target.value) || 0)}
                className="input-field text-sm font-mono"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">End (seconds)</label>
              <input
                type="number"
                value={endTime}
                min={0}
                max={videoMeta?.duration || 9999}
                step={0.1}
                onChange={(e) => setEndTime(parseFloat(e.target.value) || 0)}
                className="input-field text-sm font-mono"
              />
            </div>
          </div>
        )}
        {videoMeta && (
          <p className="text-xs text-slate-600 mt-2">
            Duration: {formatDuration(videoMeta.duration)}
          </p>
        )}
      </div>

      {/* Output format */}
      <div className="glass-card rounded-xl p-4">
        <SectionHeader icon={<FileType size={14} />} title="Output Format" />
        <div className="grid grid-cols-3 gap-2 mb-4">
          {FORMAT_OPTIONS.map((fmt) => (
            <button
              key={fmt}
              onClick={() => setOutputFormat(fmt)}
              className={`py-2 rounded-lg text-sm font-mono font-semibold uppercase transition-all duration-150 ${
                outputFormat === fmt
                  ? 'bg-orange-500 text-white shadow-glow-orange'
                  : 'bg-bg-secondary/60 text-slate-400 hover:text-white border border-border-subtle hover:bg-bg-tertiary'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>

        {(outputFormat === 'jpg' || outputFormat === 'webp') && (
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs text-slate-500">Quality</label>
              <span className="text-xs font-mono text-blue-400">{quality}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={quality}
              onChange={(e) => setQuality(parseInt(e.target.value))}
              className="range-input"
            />
          </div>
        )}

        <div>
          <label className="text-xs text-slate-500 block mb-2">Resolution Scaling</label>
          <div className="grid grid-cols-3 gap-1.5">
            {RESOLUTION_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setResolution(opt.value)}
                className={`py-1.5 rounded-lg text-xs font-display font-medium transition-all ${
                  resolution === opt.value
                    ? 'bg-blue-500/30 border border-blue-500/50 text-blue-300'
                    : 'bg-bg-secondary/40 border border-border-subtle text-slate-500 hover:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {resolution !== 'original' && (
            <p className="text-xs text-orange-400/70 mt-2 flex items-center gap-1">
              <Info size={11} /> Upscaling uses Lanczos algorithm, increases processing time
            </p>
          )}
        </div>
      </div>

      {/* Filename */}
      <div className="glass-card rounded-xl p-4">
        <SectionHeader icon={<Tag size={14} />} title="Filename Pattern" />
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={filenamePrefix}
            onChange={(e) => setFilenamePrefix(e.target.value || 'frame')}
            className="input-field text-sm font-mono"
            placeholder="frame"
          />
          <span className="text-xs text-slate-600 whitespace-nowrap font-mono">_0001.{outputFormat}</span>
        </div>
      </div>

      {/* Estimate */}
      {estimated > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`glass-card rounded-xl p-4 border ${estimated > 200 ? 'border-orange-500/30' : 'border-blue-500/20'}`}
        >
          <div className="flex items-start gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${estimated > 200 ? 'bg-orange-500/10' : 'bg-blue-500/10'}`}>
              <Info size={14} className={estimated > 200 ? 'text-orange-400' : 'text-blue-400'} />
            </div>
            <div>
              <div className="text-sm font-display font-semibold text-white">
                ~{estimated.toLocaleString()} frames estimated
              </div>
              {estimated > 200 && (
                <div className="text-xs text-orange-400/80 mt-0.5">
                  High frame count may require significant memory
                </div>
              )}
              {estimated > 500 && (
                <div className="text-xs text-orange-400 mt-1">
                  ⚠️ Disk Protection Mode will activate at extraction
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
