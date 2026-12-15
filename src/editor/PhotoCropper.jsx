import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

const CSS = `
.pcWrap{position:fixed;inset:0;z-index:320;display:grid;place-items:center;padding:16px;background:rgba(40,18,30,.72);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.pcCard{width:100%;max-width:420px;background:#FFF8F7;border-radius:26px;padding:18px 18px calc(env(safe-area-inset-bottom, 0px) + 18px);box-shadow:0 30px 70px -30px rgba(0,0,0,.65)}
.pcTitle{margin:0 0 12px;text-align:center;font-family:var(--font-fredoka),ui-rounded,system-ui,sans-serif;font-size:15.5px;font-weight:700;color:#4A3547}
.pcFrame{position:relative;overflow:hidden;width:100%;aspect-ratio:1 / 1;border-radius:18px;background:#2a1622;cursor:grab;touch-action:none}
.pcFrame:active{cursor:grabbing}
.pcGrid{position:absolute;inset:0;pointer-events:none;background:
  linear-gradient(to right,transparent calc(33.333% - .5px),rgba(255,255,255,.28) calc(33.333% - .5px),rgba(255,255,255,.28) calc(33.333% + .5px),transparent calc(33.333% + .5px)),
  linear-gradient(to right,transparent calc(66.666% - .5px),rgba(255,255,255,.28) calc(66.666% - .5px),rgba(255,255,255,.28) calc(66.666% + .5px),transparent calc(66.666% + .5px)),
  linear-gradient(to bottom,transparent calc(33.333% - .5px),rgba(255,255,255,.28) calc(33.333% - .5px),rgba(255,255,255,.28) calc(33.333% + .5px),transparent calc(33.333% + .5px)),
  linear-gradient(to bottom,transparent calc(66.666% - .5px),rgba(255,255,255,.28) calc(66.666% - .5px),rgba(255,255,255,.28) calc(66.666% + .5px),transparent calc(66.666% + .5px))}
.pcZoom{display:flex;align-items:center;gap:10px;margin:14px 2px 4px;color:#8d6b7b;font-size:17px}
.pcZoom input{flex:1;accent-color:#F2789F;height:22px}
.pcHint{margin:0 0 14px;text-align:center;font-size:11.5px;color:#8d6b7b;opacity:.85}
.pcHintTap{display:none}
@media (hover:none){.pcHintHover{display:none}.pcHintTap{display:inline}}
.pcRow{display:flex;gap:10px}
.pcBtn{flex:1;min-height:46px;border-radius:999px;cursor:pointer;font-family:var(--font-fredoka),ui-rounded,system-ui,sans-serif;font-size:14.5px;font-weight:700;transition:transform .16s cubic-bezier(.2,1.4,.4,1)}
.pcBtn:active{transform:scale(.97)}
.pcBtn:disabled{opacity:.6;cursor:default}
.pcGhost{background:#FFF;border:1.5px solid #F3E3EC;color:#8d6b7b}
.pcGo{border:none;background:linear-gradient(135deg,#FFA8BF,#F2789F);color:#fff}
`

export default function PhotoCropper({ src, fileType, onCancel, onDone, onUnavailable, aspect = 1 }) {
  const frameRef = useRef(null)
  const imgRef = useRef(null)
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 })
  const [ready, setReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const [dragging, setDragging] = useState(false)
  const pointers = useRef(new Map())
  const pinch = useRef(null)
  const drag = useRef(null)

  const fit = useCallback(() => {
    const fw = frameRef.current?.clientWidth ?? 0
    const img = imgRef.current
    if (!fw || !img || !img.naturalWidth) return null
    const fh = fw / aspect
    const ratio = img.naturalWidth / img.naturalHeight
    return ratio >= aspect ? { w: fh * ratio, h: fh, fw, fh } : { w: fw, h: fw / ratio, fw, fh }
  }, [aspect])

  const clampView = useCallback(
    (v) => {
      const f = fit()
      if (!f) return v
      const scale = Math.min(4, Math.max(1, v.scale))
      const mx = Math.max(0, (f.w * scale - f.fw) / 2)
      const my = Math.max(0, (f.h * scale - f.fh) / 2)
      return { scale, x: Math.min(mx, Math.max(-mx, v.x)), y: Math.min(my, Math.max(-my, v.y)) }
    },
    [fit],
  )

  const refit = useCallback(() => {
    if (fit()) {
      setReady(true)
      setView((v) => clampView(v))
    }
  }, [fit, clampView])

  useEffect(() => {
    window.addEventListener('resize', refit)
    window.addEventListener('orientationchange', refit)
    return () => {
      window.removeEventListener('resize', refit)
      window.removeEventListener('orientationchange', refit)
    }
  }, [refit])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onCancel])

  useEffect(() => {
    const el = frameRef.current
    if (!el) return
    const onWheel = (e) => {
      e.preventDefault()
      setView((v) => clampView({ ...v, scale: v.scale * (e.deltaY < 0 ? 1.1 : 1 / 1.1) }))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [clampView])

  const endPointer = (e) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
    if (pointers.current.size === 0) {
      drag.current = null
      setDragging(false)
    }
  }

  const save = () => {
    const f = fit()
    const img = imgRef.current
    if (!f || !img) return
    setSaving(true)
    try {
      const dw = f.w * view.scale
      const dh = f.h * view.scale
      const k = img.naturalWidth / dw
      const sx = (dw / 2 - f.fw / 2 - view.x) * k
      const sy = (dh / 2 - f.fh / 2 - view.y) * k
      const canvas = document.createElement('canvas')
      canvas.width = 1080
      canvas.height = Math.round(1080 / aspect)
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('no 2d context')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, sx, sy, f.fw * k, f.fh * k, 0, 0, canvas.width, canvas.height)
      const url =
        fileType === 'image/png' || fileType === 'image/webp'
          ? canvas.toDataURL('image/webp', 0.86)
          : canvas.toDataURL('image/jpeg', 0.84)
      if (!url || url.length < 24) throw new Error('empty')
      onDone(url)
    } catch {
      setSaving(false)
      onUnavailable()
    }
  }

  const f = fit()
  const w = f ? f.w * view.scale : 0
  const h = f ? f.h * view.scale : 0

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Choose what the photo shows" className="pcWrap">
      <div className="pcCard">
        <p className="pcTitle">Move and zoom to frame it</p>
        <div
          ref={frameRef}
          className="pcFrame"
          style={aspect !== 1 ? { aspectRatio: `${aspect} / 1` } : undefined}
          onPointerDown={(e) => {
            e.target.setPointerCapture?.(e.pointerId)
            pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
            setDragging(true)
            if (pointers.current.size === 2) {
              const [a, b] = [...pointers.current.values()]
              pinch.current = { dist: dist(a, b), scale: view.scale }
              drag.current = null
              return
            }
            drag.current = { p: { x: e.clientX, y: e.clientY }, x: view.x, y: view.y }
          }}
          onPointerMove={(e) => {
            if (!pointers.current.has(e.pointerId)) return
            pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
            if (pointers.current.size === 2 && pinch.current) {
              const [a, b] = [...pointers.current.values()]
              const r = dist(a, b) / (pinch.current.dist || 1)
              setView((v) => clampView({ ...v, scale: pinch.current.scale * r }))
              return
            }
            const d = drag.current
            if (d) setView((v) => clampView({ ...v, x: d.x + (e.clientX - d.p.x), y: d.y + (e.clientY - d.p.y) }))
          }}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
        >
          <img
            ref={imgRef}
            src={src}
            alt=""
            draggable={false}
            onLoad={refit}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: w || undefined,
              height: h || undefined,
              maxWidth: 'none',
              transform: `translate(calc(-50% + ${view.x}px), calc(-50% + ${view.y}px))`,
              transition: dragging ? 'none' : 'width .14s ease-out, height .14s ease-out',
              userSelect: 'none',
              WebkitUserSelect: 'none',
              opacity: ready ? 1 : 0,
            }}
          />
          <span aria-hidden className="pcGrid" />
        </div>
        <label className="pcZoom">
          <span aria-hidden>-</span>
          <input
            type="range"
            min={1}
            max={4}
            step={0.01}
            value={view.scale}
            aria-label="Zoom"
            onChange={(e) => setView((v) => clampView({ ...v, scale: Number(e.target.value) }))}
          />
          <span aria-hidden>+</span>
        </label>
        <p className="pcHint">
          <span className="pcHintHover">drag to move · scroll to zoom</span>
          <span className="pcHintTap">drag to move · pinch with two fingers to zoom</span>
        </p>
        <div className="pcRow">
          <button type="button" onClick={onCancel} className="pcBtn pcGhost">
            Cancel
          </button>
          <button type="button" onClick={save} disabled={!ready || saving} className="pcBtn pcGo">
            {saving ? 'Saving...' : 'Use this photo'}
          </button>
        </div>
      </div>
      <style>{CSS}</style>
    </div>,
    document.body,
  )
}