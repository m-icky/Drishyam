import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from './store'
import Onboarding from './components/layout/Onboarding'
import UploadZone from './components/upload/UploadZone'
import LeftPanel from './components/layout/LeftPanel'
import Gallery from './components/gallery/Gallery'
import ExtractionProgress from './components/extraction/ExtractionProgress'
import ToastContainer from './components/ui/Toast'

export default function App() {
  const { appPhase } = useStore()

  return (
    <div className="noise-bg min-h-screen bg-bg-primary relative">
      {/* Global ambient background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/3 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-cyan-500/3 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-0 w-48 h-48 bg-orange-500/3 rounded-full blur-3xl" />
      </div>

      <AnimatePresence mode="wait">
        {appPhase === 'onboarding' && (
          <motion.div key="onboarding" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Onboarding />
          </motion.div>
        )}

        {appPhase === 'upload' && (
          <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <UploadZone />
          </motion.div>
        )}

        {(appPhase === 'settings' || appPhase === 'gallery') && (
          <motion.div
            key="workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex h-screen overflow-hidden"
          >
            {/* Left panel */}
            <div className="w-80 flex-shrink-0 border-r border-border-subtle bg-bg-secondary/50 backdrop-blur-sm overflow-hidden">
              <LeftPanel />
            </div>

            {/* Right panel */}
            <div className="flex-1 overflow-hidden bg-bg-primary/50">
              <Gallery />
            </div>
          </motion.div>
        )}

        {appPhase === 'extracting' && (
          <motion.div key="extracting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ExtractionProgress />
          </motion.div>
        )}
      </AnimatePresence>

      <ToastContainer />
    </div>
  )
}
