import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Download, CheckSquare, Square, Grid, List, Search,
  Package, X, SlidersHorizontal, Images
} from 'lucide-react'
import { useStore } from '../../store'
import { useDownload } from '../../hooks/useDownload'
import FrameCard from './FrameCard'
import FramePreview from './FramePreview'

export default function Gallery() {
  const {
    extractedFrames, selectedFrames, selectAllFrames, clearSelection,
    viewMode, setViewMode, previewFrame, setPreviewFrame,
  } = useStore()
  const { downloadSelected, downloadAll } = useDownload()

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 48

  const filtered = useMemo(() => {
    if (!search.trim()) return extractedFrames
    return extractedFrames.filter(f =>
      f.filename.toLowerCase().includes(search.toLowerCase()) ||
      f.timestamp.toFixed(2).includes(search)
    )
  }, [extractedFrames, search])

  const paginated = filtered.slice(0, page * PAGE_SIZE)
  const hasMore = paginated.length < filtered.length
  const allSelected = selectedFrames.size === extractedFrames.length && extractedFrames.length > 0

  if (extractedFrames.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-12">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-bg-secondary border border-border-subtle flex items-center justify-center mx-auto mb-4">
            <Images size={24} className="text-slate-600" />
          </div>
          <h3 className="text-white font-display font-semibold mb-2">No frames yet</h3>
          <p className="text-slate-600 text-sm">Configure settings and click Extract to get started</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex-shrink-0 px-4 py-3 border-b border-border-subtle flex items-center gap-3 flex-wrap">
        {/* Count */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-display font-semibold text-white">
            {extractedFrames.length.toLocaleString()} frames
          </span>
          {selectedFrames.size > 0 && (
            <span className="tag">{selectedFrames.size} selected</span>
          )}
        </div>

        {/* Search */}
        <div className="relative flex-1 min-w-32 max-w-48">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-600" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search frames..."
            className="input-field pl-7 text-xs py-1.5"
          />
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {/* Select all */}
          <button
            onClick={allSelected ? clearSelection : selectAllFrames}
            className="btn-ghost flex items-center gap-1.5 text-xs py-1.5 px-3"
          >
            {allSelected ? <CheckSquare size={13} /> : <Square size={13} />}
            {allSelected ? 'Deselect All' : 'Select All'}
          </button>

          {/* Download selected */}
          {selectedFrames.size > 0 && (
            <button
              onClick={downloadSelected}
              className="btn-secondary flex items-center gap-1.5 text-xs py-1.5 px-3"
            >
              <Download size={13} />
              {selectedFrames.size} frames
            </button>
          )}

          {/* Download all */}
          <button
            onClick={downloadAll}
            className="btn-primary flex items-center gap-1.5 text-xs py-1.5 px-3"
          >
            <Package size={13} />
            ZIP All
          </button>

          {/* View mode */}
          <div className="flex gap-0.5 bg-bg-secondary rounded-lg p-1 border border-border-subtle">
            {[
              { mode: 'grid', icon: <Grid size={13} /> },
              { mode: 'list', icon: <List size={13} /> },
            ].map(({ mode, icon }) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`p-1.5 rounded transition-all ${viewMode === mode ? 'bg-blue-500/30 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}
              >
                {icon}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className={`grid gap-3 ${viewMode === 'grid' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5' : 'grid-cols-1'}`}>
          {paginated.map((frame, i) => (
            <FrameCard key={frame.id} frame={frame} index={i} />
          ))}
        </div>

        {/* Load more */}
        {hasMore && (
          <div className="text-center mt-6">
            <button
              onClick={() => setPage(p => p + 1)}
              className="btn-ghost text-sm px-6"
            >
              Load more ({filtered.length - paginated.length} remaining)
            </button>
          </div>
        )}
      </div>

      {/* Frame preview modal */}
      <AnimatePresence>
        {previewFrame && (
          <FramePreview frame={previewFrame} onClose={() => setPreviewFrame(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}
