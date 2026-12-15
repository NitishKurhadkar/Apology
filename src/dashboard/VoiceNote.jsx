
import { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { GRADIENT, PINK } from '../data'

const BARS = [0.5, 0.85, 0.6, 1, 0.7, 0.45, 0.8]

export default function VoiceNote({ src }) {
  const [playing, setPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [current, setCurrent] = useState(0)
  const audioRef = useRef(null)
  const rafRef = useRef(null)

  useEffect(() => {
    const a = new Audio()
    a.preload = 'metadata'
    audioRef.current = a

    const onMeta = () => setDuration(a.duration || 0)
    const onEnd = () => {
      setPlaying(false)
      setCurrent(0)
    }

    a.addEventListener('loadedmetadata', onMeta)
    a.addEventListener('ended', onEnd)
    a.src = src

    return () => {
      a.pause()
      a.src = ''
      a.removeEventListener('loadedmetadata', onMeta)
      a.removeEventListener('ended', onEnd)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [src])

  const track = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    setCurrent(a.currentTime)
    rafRef.current = requestAnimationFrame(track)
  }, [])

  const progress = duration > 0 ? Math.min(current / duration, 1) : 0

  const toggle = () => {
    const a = audioRef.current
    if (!a) return

    if (playing) {
      a.pause()
      setPlaying(false)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    } else {
      a.play().catch(() => {})
      setPlaying(true)
      rafRef.current = requestAnimationFrame(track)
    }
  }

  return (
    <div
      className="flex items-center gap-3 w-full max-w-xs mx-auto px-3 py-2.5 rounded-2xl"
      style={{
        background: '#fff',
        border: '1px solid #ffd6e2',
        boxShadow: '0 6px 18px -10px rgba(230,64,114,.4)'
      }}
    >
      <button
        onClick={toggle}
        className="grid place-items-center rounded-full shrink-0 text-white"
        style={{
          width: 38,
          height: 38,
          background: GRADIENT
        }}
        aria-label={playing ? 'Pause' : 'Play'}
      >
        {playing ? <Pause size={16} /> : <Play size={16} fill="#fff" />}
      </button>

      <div className="flex items-end gap-[3px] h-5 shrink-0">
        {BARS.map((h, i) => (
          <span
            key={i}
            style={{
              width: 3,
              height: `${20 * h}px`,
              borderRadius: 3,
              background: PINK,
              transformOrigin: 'bottom',
              opacity: playing ? 0.9 + 0.1 * Math.sin(i * 0.8) : 1,
              animation: playing
                ? `apoBar ${0.6 + 0.07 * i}s ease-in-out infinite ${i * 0.06}s`
                : 'none',
              transition: 'opacity .3s'
            }}
          />
        ))}
      </div>

      <div className="flex-1">
        <div
          style={{
            height: 5,
            borderRadius: 999,
            background: '#ffe0e9',
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${100 * progress}%`,
              background: 'linear-gradient(90deg,#ff7aa8,#e64072)',
              borderRadius: 999
            }}
          />
        </div>

        <div
          className="flex justify-between mt-1 text-[10px] font-medium"
          style={{ color: 'rgba(58,34,51,.5)' }}
        >
          <span>voice note</span>
          <span>
            {duration
              ? `${Math.floor(duration / 60)}:${String(Math.floor(duration % 60)).padStart(2, '0')}`
              : '0:00'}
          </span>
        </div>
      </div>
    </div>
  )
}
