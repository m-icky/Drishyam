import { create } from 'zustand'

export const useStore = create((set, get) => ({
  // App state
  appPhase: 'onboarding', // 'onboarding' | 'upload' | 'settings' | 'extracting' | 'gallery'
  
  // Video
  videoFile: null,
  videoUrl: null,
  videoMeta: null, // { duration, width, height, fps, size, name }
  
  // Extraction settings
  extractionMode: 'auto', // 'auto' | 'manual'
  fps: 1,
  intervalSeconds: 2,
  specificTimestamps: [],
  useTimeRange: false,
  startTime: 0,
  endTime: 0,
  outputFormat: 'jpg',
  quality: 85,
  resolution: 'original', // 'original' | '2x' | '4x'
  filenamePrefix: 'frame',
  
  // Extraction state
  isFFmpegLoaded: false,
  isFFmpegLoading: false,
  isExtracting: false,
  extractionProgress: 0,
  extractedFrames: [], // [{ id, blob, url, timestamp, width, height, size, filename }]
  totalExpectedFrames: 0,
  extractionStartTime: null,
  extractionError: null,
  abortExtraction: null,
  
  // Gallery
  selectedFrames: new Set(),
  previewFrame: null,
  viewMode: 'grid', // 'grid' | 'list'
  
  // Toasts
  toasts: [],
  
  // Actions
  setAppPhase: (phase) => set({ appPhase: phase }),
  
  setVideoFile: (file, url, meta) => set({
    videoFile: file,
    videoUrl: url,
    videoMeta: meta,
    extractedFrames: [],
    selectedFrames: new Set(),
    extractionProgress: 0,
    extractionError: null,
    endTime: meta?.duration || 0,
    appPhase: 'settings',
  }),
  
  clearVideo: () => set({
    videoFile: null,
    videoUrl: null,
    videoMeta: null,
    extractedFrames: [],
    selectedFrames: new Set(),
    appPhase: 'upload',
    extractionProgress: 0,
    extractionError: null,
  }),
  
  setExtractionMode: (mode) => set({ extractionMode: mode }),
  setFps: (fps) => set({ fps }),
  setIntervalSeconds: (s) => set({ intervalSeconds: s }),
  setSpecificTimestamps: (ts) => set({ specificTimestamps: ts }),
  setUseTimeRange: (v) => set({ useTimeRange: v }),
  setStartTime: (t) => set({ startTime: t }),
  setEndTime: (t) => set({ endTime: t }),
  setOutputFormat: (f) => set({ outputFormat: f }),
  setQuality: (q) => set({ quality: q }),
  setResolution: (r) => set({ resolution: r }),
  setFilenamePrefix: (p) => set({ filenamePrefix: p }),
  
  setFFmpegLoaded: (v) => set({ isFFmpegLoaded: v }),
  setFFmpegLoading: (v) => set({ isFFmpegLoading: v }),
  
  startExtraction: (total, abortFn) => set({
    isExtracting: true,
    extractionProgress: 0,
    extractedFrames: [],
    totalExpectedFrames: total,
    extractionStartTime: Date.now(),
    extractionError: null,
    abortExtraction: abortFn,
    appPhase: 'extracting',
  }),
  
  updateProgress: (progress) => set({ extractionProgress: progress }),
  
  addFrame: (frame) => set((state) => ({
    extractedFrames: [...state.extractedFrames, frame],
  })),
  
  finishExtraction: () => set({
    isExtracting: false,
    extractionProgress: 100,
    abortExtraction: null,
    appPhase: 'gallery',
  }),
  
  failExtraction: (error) => set({
    isExtracting: false,
    extractionError: error,
    abortExtraction: null,
    appPhase: 'settings',
  }),
  
  abortCurrentExtraction: () => {
    const { abortExtraction } = get()
    if (abortExtraction) abortExtraction()
    set({ isExtracting: false, abortExtraction: null, appPhase: 'settings' })
  },
  
  setPreviewFrame: (frame) => set({ previewFrame: frame }),
  
  toggleFrameSelection: (id) => set((state) => {
    const next = new Set(state.selectedFrames)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return { selectedFrames: next }
  }),
  
  selectAllFrames: () => set((state) => ({
    selectedFrames: new Set(state.extractedFrames.map((f) => f.id)),
  })),
  
  clearSelection: () => set({ selectedFrames: new Set() }),
  
  setViewMode: (mode) => set({ viewMode: mode }),
  
  addToast: (toast) => {
    const id = Date.now().toString()
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }))
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))
    }, 4000)
  },
  
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  // Computed
  getEstimatedFrameCount: () => {
    const state = get()
    const { videoMeta, extractionMode, fps, intervalSeconds, useTimeRange, startTime, endTime, specificTimestamps } = state
    if (!videoMeta) return 0
    const duration = useTimeRange ? (endTime - startTime) : videoMeta.duration
    if (extractionMode === 'auto') return Math.floor(duration * fps)
    if (extractionMode === 'manual') {
      if (specificTimestamps.length > 0) return specificTimestamps.length
      return Math.floor(duration / intervalSeconds)
    }
    return 0
  },
}))
