import { useSyncExternalStore } from 'react'

const DURATION = { publish: 3000, error: 3000, info: 3000, success: 3000 }
const ACCENT = { publish: '#c9a84c', success: '#3aa76d', error: '#a13540', info: '#865a2b' }

let toasts = []
let nextId = 0
const listeners = new Set()
const timers = new Map()

const emit = () => listeners.forEach((l) => l())

function clearTimer(id) {
  const t = timers.get(id)
  if (t !== undefined) {
    clearTimeout(t)
    timers.delete(id)
  }
}

export function dismissToast(id) {
  clearTimer(id)
  const next = toasts.filter((t) => t.id !== id)
  if (next.length !== toasts.length) {
    toasts = next
    emit()
  }
}

function schedule(id, ms) {
  if (ms > 0) timers.set(id, setTimeout(() => {
    timers.delete(id)
    dismissToast(id)
  }, ms))
}

export function pushToast(t) {
  const id = ++nextId
  const type = t.type ?? 'info'
  toasts = [...toasts, { ...t, type, id }]
  while (toasts.length > 3) {
    clearTimer(toasts[0].id)
    toasts = toasts.slice(1)
  }
  emit()
  schedule(id, t.duration ?? DURATION[type])
  return id
}

function hold(id) {
  clearTimer(id)
}

function release(id) {
  const t = toasts.find((x) => x.id === id)
  if (!t || timers.has(id)) return
  schedule(id, t.duration ?? DURATION[t.type])
}

const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

function TypeIcon({ type }) {
  const p = {
    width: 15,
    height: 15,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  if (type === 'publish') {
    return (
      <svg {...p}>
        <path d="M22 2 11 13" />
        <path d="M22 2 15 22l-4-9-9-4Z" />
      </svg>
    )
  }
  if (type === 'success') {
    return (
      <svg {...p}>
        <path d="M20 6 9 17l-5-5" />
      </svg>
    )
  }
  if (type === 'error') {
    return (
      <svg {...p}>
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
        <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      </svg>
    )
  }
  return (
    <svg {...p}>
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  )
}

const CSS = `
  .ss-toast-region{position:fixed;top:4.5rem;left:50%;transform:translateX(-50%);z-index:10000;display:flex;flex-direction:column;gap:8px;width:calc(100vw - 32px);max-width:380px;pointer-events:none}
  .ss-toast{pointer-events:auto;position:relative;overflow:hidden;display:flex;align-items:flex-start;gap:10px;padding:11px 12px;border-radius:14px;background:#fffdfb;border:1px solid rgba(61,12,17,0.18);box-shadow:0 10px 30px -8px rgba(61,12,17,0.28),0 2px 8px rgba(61,12,17,0.06);animation:ssToastIn 320ms cubic-bezier(0.16,1,0.3,1)}
  .ss-toast-chip{flex:none;width:26px;height:26px;border-radius:9px;display:flex;align-items:center;justify-content:center}
  .ss-toast-body{flex:1;min-width:0}
  .ss-toast-title{margin:0;font-size:13.5px;font-weight:700;line-height:1.35;color:#2a0a0e}
  .ss-toast-msg{margin:2px 0 0;font-size:12px;line-height:1.4;color:#7f5f5f}
  .ss-toast-x{flex:none;margin:-4px -6px 0 0;width:36px;height:36px;display:flex;align-items:center;justify-content:center;padding:0;border:none;background:none;border-radius:10px;color:#9a7878;cursor:pointer;line-height:0}
  .ss-toast-x:hover{background:rgba(61,12,17,0.05);color:#2a0a0e}
  .ss-toast-bar{position:absolute;left:0;bottom:0;height:2px;width:100%;transform-origin:left;opacity:.55;animation-name:ssToastDrain;animation-timing-function:linear;animation-fill-mode:forwards}
  .ss-toast:hover .ss-toast-bar,.ss-toast:focus-within .ss-toast-bar{animation-play-state:paused}
  @keyframes ssToastIn{from{opacity:0;transform:translateY(-12px) scale(0.97)}to{opacity:1;transform:none}}
  @keyframes ssToastDrain{from{transform:scaleX(1)}to{transform:scaleX(0)}}
  @media (prefers-color-scheme: dark){.ss-toast{background:#241014;border-color:rgba(255,255,255,0.18);box-shadow:0 10px 30px -8px rgba(0,0,0,0.55)}.ss-toast-title{color:#f7ece2}.ss-toast-msg{color:rgba(247,236,226,0.68)}.ss-toast-x{color:rgba(247,236,226,0.55)}.ss-toast-x:hover{background:rgba(255,255,255,0.08);color:#f7ece2}}
  @media (prefers-reduced-motion: reduce){.ss-toast{animation:none}.ss-toast-bar{display:none}}
  @media (max-width:420px){.ss-toast-region{top:3.75rem}}
`

export default function ToastHost() {
  const list = useSyncExternalStore(subscribe, () => toasts, () => [])
  if (!list.length) return null
  const urgent = list.some((t) => t.type === 'error')
  return (
    <>
      <style>{CSS}</style>
      <div className="ss-toast-region" role="status" aria-live={urgent ? 'assertive' : 'polite'} aria-atomic="false">
        {list.map((t) => {
          const accent = t.accent || ACCENT[t.type]
          const ms = t.duration ?? DURATION[t.type]
          return (
            <div
              key={t.id}
              className="ss-toast"
              onMouseEnter={() => hold(t.id)}
              onMouseLeave={() => release(t.id)}
              onFocus={() => hold(t.id)}
              onBlur={() => release(t.id)}
            >
              <span className="ss-toast-chip" style={{ color: accent, background: `${accent}1a` }}>
                <TypeIcon type={t.type} />
              </span>
              <div className="ss-toast-body">
                <p className="ss-toast-title">{t.title}</p>
                {t.message ? <p className="ss-toast-msg">{t.message}</p> : null}
              </div>
              <button type="button" className="ss-toast-x" onClick={() => dismissToast(t.id)} aria-label="Dismiss">
                <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden="true">
                  <path d="m6 6 12 12" />
                  <path d="M18 6 6 18" />
                </svg>
              </button>
              {ms > 0 ? <i className="ss-toast-bar" style={{ background: accent, animationDuration: `${ms}ms` }} /> : null}
            </div>
          )
        })}
      </div>
    </>
  )
}