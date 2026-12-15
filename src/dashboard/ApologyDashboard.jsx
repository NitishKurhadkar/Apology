
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { INK, INTER, MOODS, ROSE, playableMusicUrl } from '../data'
import Header from './Header'
import MusicButton from './MusicButton'
import Hero from './Hero'
import AngerMeter from './AngerMeter'
import ScratchCard from './ScratchCard'
import WhackGame from './WhackGame'
import BriberyDesk from './BriberyDesk'
import Letter from './Letter'
import Timeline from './Timeline'
import MemoryBox from './MemoryBox'
import OwningUp from './OwningUp'
import Coupons from './Coupons'
import OpenWhen from './OpenWhen'
import ReasonsJar from './ReasonsJar'
import FinalSection from './FinalSection'

const DASHBOARD_CSS = `
@keyframes apoToastIn { from{transform:translateY(-26px) scale(.92);opacity:0} to{transform:none;opacity:1} }
@keyframes apoPop { 0%{transform:scale(0) translateY(20px);opacity:0} 100%{transform:scale(1) translateY(0);opacity:1} }
@keyframes apoShine { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
.apo-root::-webkit-scrollbar { width:0;height:0;display:none }
@keyframes apoBar { 0%,100%{transform:scaleY(.3)} 50%{transform:scaleY(1)} }
.apo-shine { background:linear-gradient(120deg,transparent 30%,rgba(255,255,255,.7) 50%,transparent 70%);background-size:200% 100%;animation:apoShine 3s linear infinite;-webkit-background-clip:text }
.apo-mood { -webkit-appearance:none;appearance:none;width:100%;height:14px;border-radius:9999px;background:linear-gradient(90deg,#e6ea8a,#ffe082,#ffb8ba,#e64072);outline:none }
.apo-mood::-webkit-slider-thumb { -webkit-appearance:none;width:32px;height:32px;border-radius:50%;background:#fff;border:4px solid ${ROSE};cursor:pointer;box-shadow:0 6px 14px -4px rgba(230,64,114,.4) }
.apo-mood::-moz-range-thumb { width:32px;height:32px;border-radius:50%;background:#fff;border:4px solid ${ROSE};cursor:pointer }
`

const NAV_BTN = {
  background: '#fff',
  color: ROSE,
  border: '1px solid #ffd6e2',
  boxShadow: '0 10px 26px -12px rgba(230,64,114,.5)',
  zIndex: 45,
}

// Blends the page from blush pink (angry) to mint (forgiven).
function moodBackground(anger) {
  const t = Math.max(0, Math.min(1, anger / 100))
  const angry = [255, 220, 228]
  const calm = [223, 247, 230]
  const [r, g, b] = calm.map((c, i) => Math.round(c + (angry[i] - c) * t))
  return `rgb(${r},${g},${b})`
}

export default function ApologyDashboard({ data, mode }) {
  const [anger, setAnger] = useState(100)
  const [toasts, setToasts] = useState([])
  const [active, setActive] = useState(0)
  const [started, setStarted] = useState(false)
  const [acceptedPromises, setAcceptedPromises] = useState(null)
  const toastId = useRef(0)

  const setMood = useCallback((v) => setAnger(Math.max(0, Math.min(100, Math.round(v)))), [])

  const toast = useCallback((msg, emoji = '💗') => {
    const id = ++toastId.current
    setToasts((t) => [...t, { id, msg, emoji }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2700)
  }, [])

  const hint = useMemo(() => MOODS.find((m) => anger <= m.max) ?? MOODS[MOODS.length - 1], [anger])

  const sections = useMemo(() => {
    const has = (list, ...keys) =>
      Array.isArray(list) &&
      list.some((x) => (typeof x === 'string' ? x.trim() : keys.some((k) => (x[k] || '').trim())))

    const s = ['hero', 'anger']

    if (has(data.mistakes, 'wrong', 'promise')) s.push('owning')
    if (data.scratchSecret?.trim() || data.scratchImages.length > 0 || data.scratchVoice?.trim()) s.push('scratch')
    if (data.whackFaces.length > 0) s.push('whack')
    if (data.briberyItems.some((b) => b.label.trim())) s.push('bribery')
    if (data.coupons?.title) s.push('coupons')
    if (data.sorryLetter?.trim() || data.voiceUrl?.trim()) s.push('letter')
    if (has(data.openWhen, 'label', 'message')) s.push('openwhen')
    if (data.timeline.some((t) => t.title.trim() || t.text.trim())) s.push('timeline')
    if (data.memories?.some((m) => m.caption.trim() || m.note.trim() || m.photo)) s.push('memories')
    if (has(data.reasons)) s.push('reasons')
    s.push('final')

    return s
  }, [
    data.scratchSecret,
    data.scratchImages,
    data.scratchVoice,
    data.whackFaces,
    data.briberyItems,
    data.sorryLetter,
    data.voiceUrl,
    data.timeline,
    data.memories,
    data.mistakes,
    data.coupons,
    data.openWhen,
    data.reasons
  ])

  const count = sections.length
  const clamp = useCallback((i) => Math.max(0, Math.min(count - 1, i)), [count])
  const sectionRefs = useRef([])
  const activeRef = useRef(0)

  const markActive = useCallback((i) => {
    activeRef.current = i
    setActive(i)
  }, [])

  const goTo = useCallback(
    (i) => sectionRefs.current[clamp(i)]?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    [clamp]
  )

  const step = useCallback((d) => goTo(activeRef.current + d), [goTo])

  const begin = useCallback(() => {
    setStarted(true)
    requestAnimationFrame(() => goTo(1))
  }, [goTo])

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && e.intersectionRatio >= 0.5) {
            const i = Number(e.target.dataset.idx)
            if (!Number.isNaN(i)) markActive(i)
          }
        }
      },
      { threshold: [0.5, 0.8] }
    )

    sectionRefs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [sections.length, markActive])

  useEffect(() => {
    const onKey = (e) => {
      if (!started) return
      const t = e.target
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        step(1)
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        step(-1)
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [step, started])

  const renderSection = (key) => {
    switch (key) {
      case 'hero':
        return <Hero data={data} onBegin={begin} />

      case 'anger':
        return <AngerMeter anger={anger} setMood={setMood} hint={hint} />

      case 'scratch':
        return <ScratchCard data={data} mode={mode} toast={toast} />

      case 'whack':
        return <WhackGame data={data} setMood={setMood} anger={anger} toast={toast} />

      case 'bribery':
        return <BriberyDesk data={data} setMood={setMood} anger={anger} toast={toast} onLock={setAcceptedPromises} />

      case 'letter':
        return (
          <Letter
            letter={data.sorryLetter}
            voiceUrl={data.voiceUrl}
            senderName={data.senderName}
            recipientName={data.recipientName}
          />
        )

      case 'timeline':
        return <Timeline data={data} />

      case 'owning':
        return <OwningUp data={data} setMood={setMood} anger={anger} toast={toast} />

      case 'coupons':
        return <Coupons data={data} setMood={setMood} anger={anger} toast={toast} />

      case 'openwhen':
        return <OpenWhen data={data} />

      case 'reasons':
        return <ReasonsJar data={data} setMood={setMood} anger={anger} toast={toast} />

      case 'memories':
        return <MemoryBox data={data} setMood={setMood} anger={anger} toast={toast} />

      case 'final':
        return <FinalSection data={data} mode={mode} setMood={setMood} toast={toast} acceptedPromises={acceptedPromises} />

      default:
        return null
    }
  }

  return (
    <div
      className="apo-root"
      style={{
        height: '100dvh',
        overflowY: started ? 'scroll' : 'hidden',
        overflowX: 'hidden',
        background: moodBackground(anger),
        color: INK,
        fontFamily: INTER,
        transition: 'background-color .8s ease',
        position: 'relative',
        scrollSnapType: 'y mandatory',
        scrollBehavior: 'smooth',
        WebkitOverflowScrolling: 'touch',
        scrollbarWidth: 'none',
      }}
    >
      <style>{DASHBOARD_CSS}</style>

      <div
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          backgroundImage:
            'radial-gradient(rgba(230,64,114,.16) 1.6px, transparent 1.7px), radial-gradient(rgba(255,138,168,.10) 1.6px, transparent 1.7px)',
          backgroundSize: '26px 26px, 26px 26px',
          backgroundPosition: '0 0, 13px 13px',
          maskImage: 'radial-gradient(ellipse at 50% 40%, #000 60%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 40%, #000 60%, transparent 100%)',
        }}
      />

      <div
        className="fixed top-0 left-0 right-0"
        style={{
          zIndex: 40,
          background: 'rgba(255,245,245,.6)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid rgba(255,214,226,.6)',
        }}
      >
        <Header />
      </div>

      <MusicButton url={playableMusicUrl(data.backgroundMusic)} toast={toast} />

      {started && (
        <>
          <button
            onClick={() => step(-1)}
            disabled={active === 0}
            aria-label="Previous"
            className="hidden md:grid place-items-center fixed left-3 lg:left-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full transition-all disabled:opacity-0 hover:scale-110"
            style={NAV_BTN}
          >
            <ChevronLeft size={22} />
          </button>

          <button
            onClick={() => step(1)}
            disabled={active === count - 1}
            aria-label="Next"
            className="hidden md:grid place-items-center fixed right-3 lg:right-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full transition-all disabled:opacity-0 hover:scale-110"
            style={NAV_BTN}
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}

      {sections.map((key, i) => (
        <section
          key={key}
          data-idx={i}
          ref={(el) => {
            sectionRefs.current[i] = el
          }}
          className="flex items-center justify-center px-4 sm:px-6"
          style={{
            minHeight: '100dvh',
            scrollSnapAlign: 'start',
            scrollSnapStop: 'always',
            paddingTop: 88,
            paddingBottom: 92,
            position: 'relative',
            zIndex: 10,
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 'some', margin: '0px 0px -12% 0px' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-4xl"
          >
            {renderSection(key)}
          </motion.div>
        </section>
      ))}

      <div
        className="fixed left-1/2 -translate-x-1/2 flex flex-col gap-2 items-center pointer-events-none px-4 w-full max-w-md"
        style={{ zIndex: 60, top: 84 }}
      >
        {toasts.slice(-3).map((t) => (
          <div
            key={t.id}
            className="bg-white/95 shadow-lg px-4 py-2 rounded-full font-semibold flex items-center gap-2 text-sm sm:text-base"
            style={{ border: '1px solid #ffd6e2', color: ROSE, animation: 'apoToastIn .35s ease' }}
          >
            <span>{t.emoji}</span>
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
