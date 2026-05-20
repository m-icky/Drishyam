import { motion } from 'framer-motion'
import { ExternalLink } from 'lucide-react'

export default function Footer({ compact = false }) {
  if (compact) {
    return (
      <div className="flex-shrink-0 flex items-center justify-center gap-1.5 py-3 px-4 border-t border-border-subtle bg-bg-secondary/80 backdrop-blur-md text-[10px] text-slate-500 font-mono">
        <span>Designed & Developed by</span>
        <a
          href="https://iam-naveen.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-accent-blue-bright hover:text-accent-cyan font-display font-semibold transition-colors group relative"
        >
          <span className="w-1 h-1 rounded-full bg-accent-cyan animate-pulse" />
          Mack's Studio
          <motion.span
            whileHover={{ x: 1, y: -1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 10 }}
          >
            <ExternalLink size={9} className="opacity-60 group-hover:opacity-100 transition-opacity" />
          </motion.span>
        </a>
      </div>
    )
  }

  return (
    <footer className="w-full py-8 px-6 border-t border-border-subtle bg-bg-secondary/40 backdrop-blur-xl relative overflow-hidden flex-shrink-0 mt-auto">
      {/* Sleek horizontal ambient light block above footer */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4/5 h-[1px] bg-gradient-to-r from-transparent via-accent-blue/30 to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-[20px] bg-accent-blue/5 rounded-full blur-xl pointer-events-none" />

      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
        {/* Left block - branding & security assurance */}
        <div className="flex flex-col gap-1.5 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <span className="text-xs font-display font-bold text-white tracking-widest uppercase">
              Drishyam
            </span>
            <span className="tag text-[9px] px-1.5 py-0.5 font-mono uppercase bg-accent-blue/10 border border-accent-blue/20 text-accent-blue-bright">
              v1.0.0
            </span>
          </div>
          <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
            High performance frame extraction powered by WebAssembly FFmpeg. Seamless video-to-image processing.
          </p>
        </div>

        {/* Right block - Designer Credits */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-2.5 bg-bg-card/60 hover:bg-bg-card border border-border-subtle hover:border-accent-blue/20 rounded-full px-5 py-2.5 transition-all shadow-card group"
        >
          <span className="text-xs text-slate-400 font-body flex items-center gap-1.5">
            Designed & Developed by
          </span>
          <a
            href="https://macks.studio"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-display font-semibold text-white group-hover:text-accent-cyan transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-accent-cyan shadow-glow-cyan animate-pulse-glow" />
            <span className="bg-gradient-to-r from-white to-slate-200 group-hover:from-accent-blue-bright group-hover:to-accent-cyan bg-clip-text text-transparent transition-all">
              Mack's Studio
            </span>
            <motion.span
              animate={{ y: [0, -1, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            >
              <ExternalLink size={12} className="text-slate-500 group-hover:text-accent-cyan transition-colors group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
            </motion.span>
          </a>
        </motion.div>
      </div>
    </footer>
  )
}
