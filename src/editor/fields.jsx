import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Camera, Info, Loader2, Mic, Pause, Play, Plus, Square, Trash2, Upload } from 'lucide-react'
import { LIBRARY, LIBRARY_GROUPS, MUSIC_PAUSE_EVENT, MUSIC_RESUME_EVENT } from '../data'

export const ACCENT = '#e64072'
export const INPUT_CLS =
  'w-full px-4 py-3.5 rounded-xl bg-muted/40 border border-border/60 focus:outline-none focus:border-rose-300 text-[16px] leading-normal transition-colors'
export const ROW_INPUT_CLS =
  'px-3.5 py-3 rounded-xl bg-muted/40 border border-border/60 focus:outline-none focus:border-rose-300 text-[16px] leading-normal transition-colors'
export const EMOJI_INPUT_CLS = ROW_INPUT_CLS + ' shrink-0 text-center px-2'

export const pauseMusic = () => {
  try {
    window.dispatchEvent(new Event(MUSIC_PAUSE_EVENT))
  } catch {
    /* noop */
  }
}

export const resumeMusic = () => {
  try {
    window.dispatchEvent(new Event(MUSIC_RESUME_EVENT))
  } catch {
    /* noop */
  }
}

export const readAsDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = reject
    r.readAsDataURL(blob)
  })

export function Field({ label, hint, children }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  return (
    <div>
      <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
        <span>{label}</span>
        {hint && (
          <span ref={ref} className="relative inline-flex items-center">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setOpen((o) => !o)
              }}
              onMouseEnter={() => setOpen(true)}
              onMouseLeave={() => setOpen(false)}
              aria-label={hint}
              aria-expanded={open}
              className="inline-grid place-items-center w-5 h-5 rounded-full shrink-0 transition-transform active:scale-90"
              style={{ background: open ? ACCENT : 'rgba(230,64,114,.12)', color: open ? '#fff' : ACCENT }}
            >
              <Info size={12} />
            </button>
            <AnimatePresence>
              {open && (
                <motion.span
                  role="tooltip"
                  initial={{ opacity: 0, y: -4, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute z-[70] normal-case tracking-normal font-medium"
                  style={{
                    top: 'calc(100% + 8px)',
                    left: 0,
                    width: 'min(260px, 72vw)',
                    background: '#3a2233',
                    color: '#fff',
                    fontSize: 11.5,
                    lineHeight: 1.5,
                    letterSpacing: 0,
                    padding: '9px 12px',
                    borderRadius: 10,
                    boxShadow: '0 12px 30px -8px rgba(58,34,51,.5)',
                  }}
                >
                  <span
                    aria-hidden
                    style={{
                      position: 'absolute',
                      top: -5,
                      left: 6,
                      width: 10,
                      height: 10,
                      background: '#3a2233',
                      transform: 'rotate(45deg)',
                      borderRadius: 2,
                    }}
                  />
                  {hint}
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        )}
      </label>
      {children}
    </div>
  )
}

export function Section({ icon, title, note, children }) {
  return (
    <section
      className="rounded-2xl border border-border/50 p-4 space-y-4 mb-4"
      style={{ breakInside: 'avoid', background: '#fffdfd' }}
    >
      <div>
        <h4 className="text-sm font-bold flex items-center gap-2" style={{ color: ACCENT }}>
          {icon} {title}
        </h4>
        {note && <p className="text-[11.5px] text-muted-foreground mt-1 leading-relaxed">{note}</p>}
      </div>
      {children}
    </section>
  )
}

export function AutoTextarea({ value, onChange, placeholder, minRows = 3, className }) {
  const grow = useCallback((el) => {
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [])
  return (
    <textarea
      ref={grow}
      value={value}
      onChange={(e) => {
        onChange(e.target.value)
        grow(e.currentTarget)
      }}
      rows={minRows}
      placeholder={placeholder}
      className={(className || INPUT_CLS) + ' resize-none overflow-hidden'}
      style={{ minHeight: `${26 * minRows + 24}px` }}
    />
  )
}

export function PhotoSlot({ src, onPick, onRemove, size = 84, label }) {
  const inputRef = useRef(null)
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full h-full rounded-2xl border-2 border-dashed border-border/60 hover:border-rose-300 overflow-hidden grid place-items-center transition-colors"
        style={src ? { borderStyle: 'solid' } : undefined}
        aria-label={label || 'Add a photo'}
      >
        {src ? (
          <img src={src} alt="" className="w-full h-full object-cover" />
        ) : (
          <span className="grid place-items-center gap-1 text-muted-foreground">
            <Camera size={18} />
            <span className="text-[10px] font-medium">Add</span>
          </span>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onPick(file)
          e.target.value = ''
        }}
      />
      {src && onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove photo"
          className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-black/75 text-white grid place-items-center text-[12px] leading-none"
        >
          ×
        </button>
      )}
    </div>
  )
}

export function VoiceInput({ value, onChange }) {
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')
  const recorderRef = useRef(null)
  const chunks = useRef([])
  const streamRef = useRef(null)
  const timerRef = useRef(null)
  const audioRef = useRef(null)
  const fileRef = useRef(null)

  const cleanup = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  useEffect(() => () => cleanup(), [cleanup])

  const start = useCallback(async () => {
    setError('')
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError("Recording isn't supported here - upload a file instead.")
      return
    }
    pauseMusic()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : ''
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
      chunks.current = []
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.current.push(e.data)
      }
      rec.onstop = async () => {
        const blob = new Blob(chunks.current, { type: rec.mimeType || 'audio/webm' })
        cleanup()
        resumeMusic()
        try {
          onChange(await readAsDataUrl(blob))
        } catch {
          setError('Could not save the recording.')
        }
      }
      recorderRef.current = rec
      rec.start()
      setRecording(true)
      setSeconds(0)
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000)
    } catch {
      resumeMusic()
      setError('Microphone permission denied. You can upload a file instead.')
    }
  }, [onChange, cleanup])

  const stop = useCallback(() => {
    const rec = recorderRef.current
    if (rec && rec.state !== 'inactive') rec.stop()
    setRecording(false)
  }, [])

  const upload = useCallback(
    async (file) => {
      if (!file) return
      if (file.size > 10 * 1024 * 1024) {
        setError('Audio too large. Please keep it under 10MB.')
        return
      }
      setError('')
      try {
        onChange(await readAsDataUrl(file))
      } catch {
        setError('Could not read that file.')
      }
    },
    [onChange],
  )

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <div className="space-y-2">
      {value ? (
        <div className="rounded-2xl p-3 flex items-center gap-3" style={{ background: '#fff0f4', border: '1px solid #ffd6e2' }}>
          <button
            type="button"
            onClick={() => {
              const a = audioRef.current
              if (!a) return
              if (playing) a.pause()
              else {
                pauseMusic()
                a.play().catch(() => {})
              }
            }}
            className="w-10 h-10 rounded-full grid place-items-center text-white shrink-0"
            style={{ background: 'linear-gradient(135deg,#ff7aa8,#e64072)' }}
          >
            {playing ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <div className="flex-1 text-sm font-medium" style={{ color: ACCENT }}>
            Voice apology ready 🎙️
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="text-xs font-semibold px-3 py-1.5 rounded-full"
            style={{ color: ACCENT, border: '1px solid #ffd6e2' }}
          >
            Replace
          </button>
          <button
            type="button"
            onClick={() => {
              audioRef.current?.pause()
              setPlaying(false)
              onChange('')
            }}
            className="w-8 h-8 rounded-full grid place-items-center"
            style={{ color: ACCENT, border: '1px solid #ffd6e2' }}
          >
            <Trash2 size={14} />
          </button>
          <audio
            ref={audioRef}
            src={value}
            onPlay={() => setPlaying(true)}
            onPause={() => {
              setPlaying(false)
              resumeMusic()
            }}
            onEnded={() => {
              setPlaying(false)
              resumeMusic()
            }}
            className="hidden"
          />
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {recording ? (
            <button
              type="button"
              onClick={stop}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-white font-semibold text-sm"
              style={{ background: 'linear-gradient(135deg,#ff7aa8,#e64072)' }}
            >
              <Square size={14} /> Stop · {mm}:{ss}
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            </button>
          ) : (
            <button
              type="button"
              onClick={start}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-semibold text-sm"
              style={{ color: ACCENT, background: '#fff0f4', border: '1.5px solid #ffd0dc' }}
            >
              <Mic size={15} /> Record voice apology
            </button>
          )}
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-semibold text-sm"
            style={{ color: '#8a6b78', background: '#fff', border: '1px solid #ffe4ea' }}
          >
            <Upload size={14} /> Upload audio
          </button>
        </div>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          upload(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      {error && (
        <p className="text-xs" style={{ color: ACCENT }}>
          {error}
        </p>
      )}
    </div>
  )
}

function TrackRow({ id, title, by, emoji, on, src, accent, line, soft, playing, loading, onAudition, onPick }) {
  return (
    <div
      className="flex items-center gap-2 rounded-2xl px-2 py-2"
      style={{ border: `2px solid ${on ? accent : line}`, background: on ? soft : '#FFF' }}
    >
      <button type="button" onClick={onPick} aria-pressed={on} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
        <span aria-hidden className="text-[17px] leading-none">
          {emoji}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[13.5px] font-bold leading-tight" style={{ color: on ? accent : 'inherit' }}>
            {title}
          </span>
          <span className="block truncate text-[11px] leading-snug opacity-60">{by}</span>
        </span>
      </button>
      {src && (
        <button
          type="button"
          onClick={() => onAudition(id, src)}
          aria-label={playing === id ? `Stop ${title}` : `Listen to ${title}`}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full transition-transform active:scale-90"
          style={{ border: `1.5px solid ${line}`, background: '#FFF', color: accent }}
        >
          {loading === id ? (
            <Loader2 size={16} className="animate-spin" />
          ) : playing === id ? (
            <Pause size={16} />
          ) : (
            <Play size={16} />
          )}
        </button>
      )}
    </div>
  )
}

function Shelf({ id, label, note, count, open, line, onToggle, children }) {
  return (
    <div className="rounded-2xl" style={{ border: `1.5px solid ${line}`, background: '#FFFDFC' }}>
      <button
        type="button"
        onClick={() => onToggle(id)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-3 py-3 text-left"
      >
        <span className="min-w-0">
          <span className="block text-[13px] font-bold">
            {label} <span className="opacity-55 font-semibold">· {count}</span>
          </span>
          <span className="block text-[11px] opacity-55">{note}</span>
        </span>
        <span aria-hidden className="opacity-55 text-xs">
          {open ? '▾' : '▸'}
        </span>
      </button>
      {open && <div className="grid gap-1.5 px-2.5 pb-2.5">{children}</div>}
    </div>
  )
}

export function MusicPicker({ value, onChange, accent, extras = [], extrasLabel = 'Built in', extrasNote = 'no file to fetch', onAuditionStart, onAuditionStop }) {
  const soft = `${accent}14`
  const line = `${accent}26`
  const current = (value || '').trim()
  const libTrack = LIBRARY.find((t) => t.url === current) ?? null
  const extraTrack = extras.find((t) => t.value === current) ?? null
  const custom = !libTrack && !extraTrack && /^https?:\/\//i.test(current)
  const initialOpen = extras.length ? 'extras' : (libTrack?.group ?? 'love')
  const [open, setOpen] = useState(libTrack ? libTrack.group : initialOpen)
  const [playing, setPlaying] = useState(null)
  const [loading, setLoading] = useState(null)
  const audioRef = useRef(null)

  useEffect(() => {
    const a = new Audio()
    a.preload = 'none'
    audioRef.current = a
    return () => {
      a.pause()
      a.src = ''
      audioRef.current = null
    }
  }, [])

  const stopRef = useRef(onAuditionStop)
  useEffect(() => {
    stopRef.current = onAuditionStop
  }, [onAuditionStop])
  useEffect(() => () => stopRef.current?.(), [])

  const audition = useCallback(
    (id, src) => {
      const a = audioRef.current
      if (!a) return
      if (playing === id) {
        a.pause()
        setPlaying(null)
        onAuditionStop?.()
        return
      }
      a.pause()
      a.src = src
      a.currentTime = 0
      a.volume = 0.75
      setLoading(id)
      onAuditionStart?.()
      a.play()
        .then(() => {
          setLoading(null)
          setPlaying(id)
        })
        .catch(() => {
          setLoading(null)
          setPlaying(null)
          onAuditionStop?.()
        })
      a.onended = () => {
        setPlaying(null)
        onAuditionStop?.()
      }
    },
    [playing, onAuditionStart, onAuditionStop],
  )

  const toggle = useCallback((id) => setOpen((o) => (o === id ? null : id)), [])
  const common = { accent, line, soft, playing, loading, onAudition: audition }

  return (
    <div className="grid gap-2">
      {extras.length > 0 && (
        <Shelf id="extras" label={extrasLabel} note={extrasNote} count={extras.length} open={open === 'extras'} line={line} onToggle={toggle}>
          {extras.map((t) => (
            <TrackRow key={t.id} {...common} id={t.id} title={t.title} by={t.by} emoji={t.emoji} on={current === t.value} src={t.src} onPick={() => onChange(t.value)} />
          ))}
        </Shelf>
      )}
      {LIBRARY_GROUPS.map((g) => {
        const tracks = LIBRARY.filter((t) => t.group === g.id)
        return (
          <Shelf key={g.id} id={g.id} label={g.label} note={g.note} count={tracks.length} open={open === g.id} line={line} onToggle={toggle}>
            {tracks.map((t) => (
              <TrackRow key={t.id} {...common} id={t.id} title={t.title} by={t.by} emoji={t.emoji} on={current === t.url} src={t.url} onPick={() => onChange(t.url)} />
            ))}
          </Shelf>
        )
      })}
      <div className="rounded-2xl px-3 py-3" style={{ border: `1.5px solid ${line}`, background: '#FFFDFC' }}>
        <label className="block text-[13px] font-bold mb-1.5">Or paste a link to your own song</label>
        <input
          type="url"
          inputMode="url"
          value={custom ? current : ''}
          onChange={(e) => onChange(e.target.value.trim())}
          placeholder="https://.../our-song.mp3"
          className="w-full rounded-xl px-3.5 py-3 text-[16px] outline-none"
          style={{ border: `1.5px solid ${line}`, background: '#FFF' }}
        />
        <p className="mt-1.5 text-[11px] opacity-60">A direct link to an audio file. It plays on the page exactly as it is.</p>
      </div>
    </div>
  )
}

// Editable list of small records (or plain strings when 'fields' is omitted).
export function ListEditor({ items, onChange, fields, newItem, addLabel, max = 12, removeLabel = 'Remove' }) {
  const set = (i, patch) => onChange(items.map((it, j) => (j === i ? (fields ? { ...it, ...patch } : patch) : it)))
  const remove = (i) => onChange(items.filter((_, j) => j !== i))
  const rowCls =
    'px-3.5 py-3 rounded-xl bg-muted/40 border border-border/60 focus:outline-none focus:border-rose-300 text-[16px] leading-normal transition-colors'
  const trash = (i) => (
    <button
      onClick={() => remove(i)}
      aria-label={removeLabel}
      className="w-11 h-11 shrink-0 rounded-xl border border-border/50 grid place-items-center text-muted-foreground hover:text-red-400"
    >
      <Trash2 size={15} />
    </button>
  )

  return (
    <div className="space-y-3">
      {items.map((it, i) => {
        if (!fields) {
          return (
            <div key={i} className="flex items-start gap-2">
              <AutoTextarea value={it} onChange={(v) => set(i, v)} minRows={1} placeholder={newItem.placeholder} className={rowCls + ' flex-1 min-w-0'} />
              {trash(i)}
            </div>
          )
        }
        const head = fields.filter((f) => f.kind !== 'textarea')
        const body = fields.filter((f) => f.kind === 'textarea')
        return (
          <div key={i} className="p-3 rounded-xl border border-border/40 bg-muted/20 space-y-2.5">
            <div className="flex items-center gap-2">
              {head.map((f) => (
                <input
                  key={f.key}
                  value={it[f.key]}
                  onChange={(e) => set(i, { [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  maxLength={f.kind === 'emoji' ? 2 : undefined}
                  aria-label={f.kind === 'emoji' ? 'Emoji' : f.placeholder}
                  className={f.kind === 'emoji' ? rowCls + ' shrink-0 text-center px-2' : rowCls + ' flex-1 min-w-0'}
                  style={f.kind === 'emoji' ? { width: 64 } : undefined}
                />
              ))}
              {trash(i)}
            </div>
            {body.map((f) => (
              <AutoTextarea
                key={f.key}
                value={it[f.key]}
                onChange={(v) => set(i, { [f.key]: v })}
                minRows={2}
                placeholder={f.placeholder}
                className={rowCls + ' w-full'}
              />
            ))}
          </div>
        )
      })}
      {items.length < max && (
        <button
          onClick={() => onChange([...items, fields ? { ...newItem } : ''])}
          className="inline-flex items-center gap-1.5 text-sm font-semibold py-1"
          style={{ color: ACCENT }}
        >
          <Plus size={15} /> {addLabel}
        </button>
      )}
    </div>
  )
}