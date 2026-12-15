
import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Mic, Pause } from 'lucide-react'
import { FREDOKA, GRADIENT, INK, RISE, ROSE, STAGGER, TALL_CARD } from '../data'

export default function Letter({ letter, voiceUrl, senderName, recipientName }) {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  return (
    <section className="p-8 sm:p-12" style={TALL_CARD}>
      <span
        aria-hidden
        className="absolute select-none"
        style={{ top: 20, right: 26, fontSize: 30, opacity: 0.5 }}
      >
        💌
      </span>

      <span
        aria-hidden
        className="absolute select-none"
        style={{ bottom: 22, left: 26, fontSize: 22, opacity: 0.35 }}
      >
        🌸
      </span>

      <span
        aria-hidden
        className="absolute select-none"
        style={{ bottom: 60, right: 40, fontSize: 18, opacity: 0.3 }}
      >
        💗
      </span>

      <motion.div
        variants={STAGGER}
        initial="hidden"
        whileInView="show"
        viewport={{ once: false, amount: 'some' }}
        className="w-full max-w-2xl mx-auto text-center flex flex-col items-center gap-5"
      >
        <motion.div variants={RISE} className="text-5xl sm:text-6xl">
          💌
        </motion.div>

        <motion.h2
          variants={RISE}
          className="text-2xl sm:text-4xl font-bold leading-tight"
          style={{ fontFamily: FREDOKA, color: INK }}
        >
          From the bottom of my heart
        </motion.h2>

        {recipientName ? (
          <motion.div
            variants={RISE}
            className="text-sm font-semibold"
            style={{ color: ROSE, fontFamily: FREDOKA }}
          >
            Dear {recipientName},
          </motion.div>
        ) : null}

        <motion.p
          variants={RISE}
          className="leading-relaxed whitespace-pre-line"
          style={{
            color: 'rgba(58,34,51,.82)',
            fontSize: 'clamp(1.05rem, 2.4vw, 1.35rem)',
            maxWidth: 620
          }}
        >
          {letter}
        </motion.p>

        <motion.div
          variants={RISE}
          className="text-lg sm:text-xl"
          style={{ fontFamily: FREDOKA, color: ROSE }}
        >
          — {senderName || 'me'} 💗
        </motion.div>

        {voiceUrl ? (
          <motion.button
            variants={RISE}
            onClick={() => {
              const a = audioRef.current
              if (!a) return
              if (playing) a.pause()
              else a.play().catch(() => {})
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-white font-semibold text-sm transition-transform hover:scale-105"
            style={{
              background: GRADIENT,
              boxShadow: '0 12px 30px -12px rgba(230,64,114,.6)'
            }}
          >
            {playing ? (
              <Pause size={16} />
            ) : (
              <Mic size={16} />
            )}
            {playing ? 'Pause my voice' : 'Hear it in my voice'}
          </motion.button>
        ) : null}

        {voiceUrl ? (
          <audio
            ref={audioRef}
            src={voiceUrl}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            className="hidden"
          />
        ) : null}
      </motion.div>
    </section>
  )
}
