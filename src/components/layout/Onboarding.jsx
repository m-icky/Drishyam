import { motion } from 'framer-motion'
import { Film, Zap, Shield, Download, ChevronRight, Layers } from 'lucide-react'
import { useStore } from '../../store'
import Footer from './Footer'

const features = [
  { icon: <Zap size={20} />, title: 'Lightning Fast', desc: 'WebAssembly-powered FFmpeg runs at native speed in your browser' },
  { icon: <Shield size={20} />, title: '100% Private', desc: 'Advanced sandboxed security. Your videos are secure and private.' },
  { icon: <Layers size={20} />, title: 'Smart Extraction', desc: 'Auto FPS, manual intervals, or pick exact timestamps' },
  { icon: <Download size={20} />, title: 'Bulk Export', desc: 'Download individual frames or bundle everything into a ZIP' },
]

export default function Onboarding() {
  const { setAppPhase } = useStore()

  return (
    <div className="min-h-screen flex flex-col justify-between relative overflow-hidden">
      {/* Ambient glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Animated grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `linear-gradient(rgba(59,130,246,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      <div className="flex-grow flex flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-2xl relative z-10 w-full"
        >
          {/* Logo */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-center gap-3 mb-8"
          >
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-glow-blue">
                <Film size={26} className="text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-orange-500 animate-pulse-glow" />
            </div>
            <div className="text-left">
              <h1 className="text-3xl font-display font-700 tracking-tight text-white">Drishyam</h1>
              <p className="text-xs font-mono text-blue-400 tracking-widest">v1.0 · WEB PRO</p>
            </div>
          </motion.div>

          {/* Tagline */}
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-4xl md:text-5xl font-display font-semibold text-white mb-4 leading-tight"
          >
            Extract cinematic frames
            <br />
            <span className="gradient-text">from any video.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-slate-400 text-lg mb-12 max-w-lg mx-auto leading-relaxed"
          >
            Professional frame extraction powered by FFmpeg.wasm.
            No uploads, no servers — everything runs in your browser.
          </motion.p>

          {/* Features grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-2 gap-3 mb-10 text-left"
          >
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.08 }}
                className="glass-card rounded-xl p-4 flex gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0 text-blue-400">
                  {f.icon}
                </div>
                <div>
                  <div className="text-sm font-display font-semibold text-white mb-0.5">{f.title}</div>
                  <div className="text-xs text-slate-500 leading-relaxed">{f.desc}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <button
              onClick={() => setAppPhase('upload')}
              className="btn-primary flex items-center gap-2 justify-center text-base px-8 py-3"
            >
              <Film size={18} />
              Get Started
              <ChevronRight size={16} />
            </button>
            <button
              onClick={() => setAppPhase('upload')}
              className="btn-ghost flex items-center gap-2 justify-center text-base px-6 py-3"
            >
              Try Demo Mode
            </button>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="text-xs text-slate-600 mt-6"
          >
            Supports MP4, MOV, WEBM, AVI · Secure & Private · No account needed
          </motion.p>
        </motion.div>
      </div>

      <Footer />
    </div>
  )
}

