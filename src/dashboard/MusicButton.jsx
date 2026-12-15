
import { useCallback, useEffect, useRef, useState } from 'react'
import { Music, Pause } from 'lucide-react'
import { GRADIENT, MUSIC_PAUSE_EVENT, MUSIC_RESUME_EVENT, ROSE } from '../data'

// Chord progression for the built-in synthesised lofi loop.
const CHORDS = [
  [261.63, 329.63, 392, 493.88],
  [220, 261.63, 329.63, 392],
  [174.61, 220, 261.63, 329.63],
  [196, 246.94, 293.66, 392],
]

export default function MusicButton({ url, toast }) {
  const [playing, setPlaying] = useState(false)
  const audioRef = useRef(null)
  const ctxRef = useRef(null)
  const gainRef = useRef(null)
  const timerRef = useRef(null)
  const lofiOn = useRef(false)
  const autoStarted = useRef(false)
  const fellBack = useRef(false)
  const pausedByEvent = useRef(false)

  const startLofi = () => {
    if (!ctxRef.current) {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const gain = ctx.createGain()
      gain.gain.value = 0.5
      gain.connect(ctx.destination)
      ctxRef.current = ctx
      gainRef.current = gain
    }

    ctxRef.current.resume().catch(() => {})
    lofiOn.current = true

    let n = 0
    const tick = () => {
      if (!lofiOn.current) return

      const ctx = ctxRef.current
      const out = gainRef.current
      const at = ctx.currentTime

      CHORDS[n % CHORDS.length].forEach((freq) => {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()

        osc.type = 'sine'
        osc.frequency.value = freq

        g.gain.setValueAtTime(0, at)
        g.gain.linearRampToValueAtTime(0.09, at + 0.05)
        g.gain.exponentialRampToValueAtTime(1e-4, at + 2.2)

        osc.connect(g).connect(out)
        osc.start(at)
        osc.stop(at + 2.2 + 0.05)
      })

      n++
      timerRef.current = setTimeout(tick, 2200)
    }

    tick()
  }

  const play = useCallback(() => {
    if (url) {
      let a = audioRef.current

      if (!a) {
        a = new Audio()
        a.referrerPolicy = 'no-referrer'
        a.src = url
        a.loop = true
        a.volume = 0.5

        a.onerror = () => {
          if (!fellBack.current) {
            fellBack.current = true
            startLofi()
          }
        }

        audioRef.current = a
      }

      a.play().catch(() => {
        if (a.error && !fellBack.current) {
          fellBack.current = true
          startLofi()
        }
      })
    } else {
      startLofi()
    }

    setPlaying(true)
  }, [url])

  const pause = useCallback(() => {
    audioRef.current?.pause()
    lofiOn.current = false

    if (timerRef.current) clearTimeout(timerRef.current)

    setPlaying(false)
  }, [])

  useEffect(() => {
    const onPause = () => {
      if (playing) {
        pausedByEvent.current = true
        pause()
      }
    }

    const onResume = () => {
      if (pausedByEvent.current) {
        pausedByEvent.current = false
        play()
      }
    }

    window.addEventListener(MUSIC_PAUSE_EVENT, onPause)
    window.addEventListener(MUSIC_RESUME_EVENT, onResume)

    return () => {
      window.removeEventListener(MUSIC_PAUSE_EVENT, onPause)
      window.removeEventListener(MUSIC_RESUME_EVENT, onResume)
    }
  }, [playing, play, pause])

  // Browsers block autoplay, so the music starts on the first tap anywhere.
  useEffect(() => {
    const first = () => {
      if (!autoStarted.current) {
        autoStarted.current = true
        play()
      }
    }

    window.addEventListener('pointerdown', first, { once: true })

    return () => window.removeEventListener('pointerdown', first)
  }, [play])

  useEffect(
    () => () => {
      audioRef.current?.pause()

      if (timerRef.current) clearTimeout(timerRef.current)

      ctxRef.current?.close().catch(() => {})
    },
    []
  )

  return (
    <button
      onClick={() => {
        if (playing) pause()
        else {
          play()
          toast('Music on 🎶', '♪')
        }
      }}
      aria-label={playing ? 'Pause music' : 'Play music'}
      className="fixed grid place-items-center rounded-full transition-transform hover:scale-105 active:scale-95"
      style={{
        right: 14,
        bottom: 'max(14px, env(safe-area-inset-bottom))',
        width: 46,
        height: 46,
        zIndex: 48,
        background: playing ? GRADIENT : '#fff',
        color: playing ? '#fff' : ROSE,
        border: '1px solid #ffdde2',
        boxShadow: '0 12px 28px -10px rgba(230,64,114,.55)',
      }}
    >
      {playing ? <Pause size={18} /> : <Music size={18} />}
    </button>
  )
}
