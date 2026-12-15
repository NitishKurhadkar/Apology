import { useCallback, useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { RotateCw, Sparkles } from 'lucide-react'
import { CARD, CHIP, FREDOKA, INK } from '../data'
import VoiceNote from './VoiceNote'

const REVEAL_AT = 0.45

export default function ScratchCard({ data, mode, toast }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const [revealed, setRevealed] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [progress, setProgress] = useState(0)
  const drawing = useRef(false)
  const done = useRef(false)
  const last = useRef(null)
  const ctxRef = useRef(null)
  const rectRef = useRef(null)
  const lastCheck = useRef(0)
  const checkRaf = useRef(null)

  const secret = data.scratchSecret
  const images = data.scratchImages ?? []
  const voice = data.scratchVoice

  const paint = useCallback(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return

    const r = wrap.getBoundingClientRect()
    if (!r.width || !r.height) return

    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.round(r.width * dpr)
    canvas.height = Math.round(r.height * dpr)

    const ctx = canvas.getContext('2d', {
      willReadFrequently: true
    })

    if (!ctx) return

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.scale(dpr, dpr)
    ctx.globalCompositeOperation = 'source-over'

    const g = ctx.createLinearGradient(
      0, 0, r.width, r.height
    )

    g.addColorStop(0, '#ff9db8')
    g.addColorStop(0.3, '#ffc7d8')
    g.addColorStop(0.5, '#ff7fa6')
    g.addColorStop(0.7, '#ffdce7')
    g.addColorStop(1, '#ff9db8')

    ctx.fillStyle = g
    ctx.fillRect(0, 0, r.width, r.height)

    ctx.fillStyle = 'rgba(255,255,255,0.20)'

    for (let i = 0; i < 90; i++) {
      const x = Math.random() * r.width
      const y = Math.random() * r.height
      const rad = 1 + 2.4 * Math.random()

      ctx.beginPath()
      ctx.arc(x, y, rad, 0, 2 * Math.PI)
      ctx.fill()
    }

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.shadowColor = 'rgba(230,64,114,0.35)'
    ctx.shadowBlur = 6
    ctx.fillStyle = 'rgba(255,255,255,0.95)'
    ctx.font = "bold 20px 'Fredoka', system-ui, sans-serif"
    ctx.fillText('✦ Scratch to reveal ✦', r.width / 2, r.height / 2 - 10)

    ctx.font = "14px 'Inter', system-ui, sans-serif"
    ctx.fillStyle = 'rgba(255,255,255,0.78)'
    ctx.fillText(
      'use your finger or mouse ♥',
      r.width / 2,
      r.height / 2 + 16
    )

    ctx.shadowBlur = 0
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineWidth = 48
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    ctxRef.current = ctx
    rectRef.current = r
  }, [])

  useEffect(() => {
    if (revealed) return

    const raf = requestAnimationFrame(paint)

    const onResize = () => {
      if (!done.current) paint()
    }

    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [paint, revealed])

  const finish = () => {
    if (done.current) return

    done.current = true
    drawing.current = false

    if (checkRaf.current != null) {
      cancelAnimationFrame(checkRaf.current)
      checkRaf.current = null
    }

    setClearing(true)

    try {
      confetti({
        particleCount: 44,
        spread: 62,
        startVelocity: 30,
        scalar: 0.9,
        ticks: 120,
        origin: { y: 0.5 },
        colors: [
          '#ff5f8a',
          '#ffd6e2',
          '#ffb3c8',
          '#e64072',
          '#fff'
        ],
      })
    } catch {
      /* confetti is decorative */
    }

    toast("You found it, I meant every word. 💗", '💌')
    window.setTimeout(() => setRevealed(true), 560)
  }

  const measure = () => {
    const canvas = canvasRef.current
    const ctx = ctxRef.current

    if (!canvas || !ctx || done.current) return

    const px = ctx.getImageData(
      0, 0, canvas.width, canvas.height
    ).data

    let cleared = 0
    let total = 0

    for (let i = 3; i < px.length; i += 800) {
      total++
      if (px[i] === 0) cleared++
    }

    const ratio = total ? cleared / total : 0
    setProgress(ratio)

    if (ratio >= REVEAL_AT) finish()
  }

  const scratchAt = (x, y) => {
    const ctx = ctxRef.current
    if (!ctx) return

    if (last.current) {
      ctx.beginPath()
      ctx.moveTo(last.current.x, last.current.y)
      ctx.lineTo(x, y)
      ctx.stroke()
    } else {
      ctx.beginPath()
      ctx.arc(x, y, 26, 0, 2 * Math.PI)
      ctx.fill()
    }

    last.current = { x, y }
  }

  const onMove = (e) => {
    if (!drawing.current) return

    const r = rectRef.current
    if (!r) return

    const ne = e.nativeEvent
    const events = ne.getCoalescedEvents
      ? ne.getCoalescedEvents()
      : [ne]

    for (const ev of events.length ? events : [ne]) {
      scratchAt(
        ev.clientX - r.left,
        ev.clientY - r.top
      )
    }

    const t = ne.timeStamp || performance.now()

    if (
      done.current ||
      checkRaf.current != null ||
      t - lastCheck.current < 200
    ) return

    lastCheck.current = t

    checkRaf.current = requestAnimationFrame(() => {
      checkRaf.current = null
      measure()
    })
  }

  const onUp = () => {
    drawing.current = false
    last.current = null

    if (checkRaf.current != null) {
      cancelAnimationFrame(checkRaf.current)
      checkRaf.current = null
    }

    measure()
  }

  const showContent = clearing || revealed

  return (
    <section
      className="p-6 sm:p-8 relative overflow-hidden"
      style={CARD}
    >
      <div className="flex items-center justify-between mb-4 gap-2">
        <div
          className="text-xl lg:text-2xl font-semibold"
          style={{ fontFamily: FREDOKA }}
        >
          A tiny secret 🤫
        </div>

        <span
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-semibold"
          style={CHIP}
        >
          <Sparkles size={13} />
          {revealed ? 'revealed' : 'scratch me'}
        </span>
      </div>

      <div
        ref={wrapRef}
        className="relative overflow-hidden"
        style={{
          borderRadius: 24,
          background: 'linear-gradient(135deg,#fff0f3,#ffedea)',
          minHeight: 300
        }}
      >
        <div
          className="relative flex flex-col items-center justify-center gap-4 px-5 py-7 text-center"
          style={{
            minHeight: 300,
            transition: 'transform .55s cubic-bezier(.2,1.4,.4,1), filter .5s ease',
            transform: showContent ? 'scale(1)' : 'scale(.96)',
            filter: showContent ? 'none' : 'blur(5px)',
          }}
        >
          {images.length > 0 && (
            <div className="flex items-center justify-center gap-3 flex-wrap">
              {images.slice(0, 4).map((src, i) => (
                <div
                  key={i}
                  className="bg-white p-2 pb-3 rounded-xl shadow-md"
                  style={{
                    transform: `rotate(${(i % 2 ? 1 : -1) * (2 + (i % 3))}deg)`
                  }}
                >
                  <img
                    src={src}
                    alt=""
                    className="rounded-lg object-cover"
                    style={{
                      width: images.length === 1 ? 190 : 128,
                      height: images.length === 1 ? 150 : 128
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {!images.length && (
            <div className="text-4xl">💌</div>
          )}

          <p
            className="text-lg sm:text-xl leading-snug max-w-md"
            style={{ fontFamily: FREDOKA, color: INK }}
          >
            {secret || "Even when I mess up, my favorite place is right next to you. 💗"}
          </p>

          {voice ? <VoiceNote src={voice} /> : null}
        </div>

        {!revealed && (
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              drawing.current = true
              last.current = null

              const c = canvasRef.current

              if (c) {
                rectRef.current = c.getBoundingClientRect()
                c.setPointerCapture(e.pointerId)
              }

              onMove(e)
            }}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerLeave={onUp}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              touchAction: 'none',
              cursor: 'grab',
              opacity: clearing ? 0 : 1,
              transform: clearing ? 'scale(1.05)' : 'none',
              transition: 'opacity .5s ease, transform .5s ease',
              pointerEvents: clearing ? 'none' : 'auto',
            }}
          />
        )}

        {!revealed && !clearing && progress > 0.05 && (
          <div
            className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
            style={{ bottom: 12, zIndex: 3 }}
          >
            <span
              className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold"
              style={{
                background: 'rgba(230,64,114,.8)',
                color: '#fff',
                backdropFilter: 'blur(6px)'
              }}
            >
              {Math.round(
                100 * Math.min(progress / REVEAL_AT, 1)
              )}% revealed
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-2 mt-3 min-h-[24px]">
        {revealed ? (
          <button
            onClick={() => {
              done.current = false
              last.current = null
              lastCheck.current = 0
              setProgress(0)
              setClearing(false)
              setRevealed(false)
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-semibold transition-transform hover:scale-105"
            style={CHIP}
          >
            <RotateCw size={13} /> Scratch again
          </button>
        ) : mode === 'preview' ? (
          <p
            className="text-center text-xs"
            style={{ color: 'rgba(58,34,52,.5)' }}
          >
            Preview — scratch it yourself to see what your recipient will unwrap.
          </p>
        ) : null}
      </div>
    </section>
  )
}