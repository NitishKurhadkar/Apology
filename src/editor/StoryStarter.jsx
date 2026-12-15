import { useCallback, useMemo, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, PenLine, Sparkles, WandSparkles, X } from 'lucide-react'
import { STORY_LIMITS, STORY_SLOTS, resolveStorySlots } from './useStoryFill'

export const UI = {
  paper: '#faf7f0',
  paperDeep: '#f3eee2',
  edge: '#e4dcc9',
  ink: '#2b2620',
  inkSoft: '#6b6357',
  inkFaint: '#a89e8c',
  accent: '#c9822f',
  accentWash: '#f6e7d2',
  danger: '#a4432c',
  font: 'var(--font-outfit), system-ui, sans-serif',
  serif: 'var(--font-tinos), Georgia, "Times New Roman", serif',
}

const TAP = 44

const INPUT = {
  width: '100%',
  minHeight: 44,
  borderRadius: 11,
  padding: '0 12px',
  fontFamily: UI.font,
  fontSize: 15,
  color: UI.ink,
  background: UI.paper,
  border: `1px solid ${UI.edge}`,
  outline: 'none',
}

const EYEBROW = {
  fontFamily: UI.font,
  fontSize: 11.5,
  letterSpacing: '0.07em',
  textTransform: 'uppercase',
  color: UI.inkSoft,
}

const CAST = {
  slots: [
    { slot: 'you', label: 'Your name', placeholder: 'Rohan', prompt: 'your name' },
    { slot: 'partner', label: 'Her name', placeholder: 'Meera', prompt: 'her name' },
    { slot: 'bestFriend', label: 'Your best friend', placeholder: 'Ananya', prompt: 'best friend' },
  ],
  sample: `${STORY_SLOTS.you} and ${STORY_SLOTS.partner} met in second year, at a birthday party neither of us wanted to be at. Three years later she still calls me by the nickname she made up that night. She hates coriander, she cries at every film, and she is the only person who can get me to shut up and eat. Last winter we took the overnight bus to Manali and got stuck in the snow for two days - still the best trip we've had. ${STORY_SLOTS.bestFriend} was the one who told me to text her first.`,
}

const SLOT_OF = { [STORY_SLOTS.you]: 'you', [STORY_SLOTS.partner]: 'partner', [STORY_SLOTS.bestFriend]: 'bestFriend' }
const PEOPLE_KEY = { you: 'userName', partner: 'partnerName', bestFriend: 'bestFriendName' }

function ChoiceButton({ primary, icon, title, subtitle, onClick, autoFocus }) {
  return (
    <button
      type="button"
      onClick={onClick}
      autoFocus={autoFocus}
      className="flex w-full items-center text-left"
      style={{
        gap: 12,
        minHeight: 60,
        padding: '12px 14px',
        borderRadius: 14,
        fontFamily: UI.font,
        color: primary ? UI.paper : UI.ink,
        background: primary ? UI.ink : UI.paper,
        border: `1px solid ${primary ? UI.ink : UI.edge}`,
        cursor: 'pointer',
      }}
    >
      <span aria-hidden="true" style={{ display: 'grid', placeItems: 'center', opacity: primary ? 1 : 0.65, flexShrink: 0 }}>
        {icon}
      </span>
      <span className="flex-1" style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 15 }}>{title}</span>
        {subtitle && (
          <span
            style={{
              display: 'block',
              fontSize: 12,
              lineHeight: 1.45,
              marginTop: 2,
              color: primary ? 'rgba(250,247,240,0.72)' : UI.inkFaint,
            }}
          >
            {subtitle}
          </span>
        )}
      </span>
      <ArrowRight size={16} aria-hidden="true" style={{ opacity: primary ? 0.8 : 0.4, flexShrink: 0 }} />
    </button>
  )
}

function Composer({ people, setPeople, story, setStory, generating, error, onGenerate, onBack, onSkip }) {
  const areaRef = useRef(null)
  const nameRefs = useRef({})

  const parts = useMemo(() => {
    const out = []
    let last = 0
    for (const m of CAST.sample.matchAll(/\{\{(?:you|her|bestfriend)\}\}/g)) {
      const at = m.index ?? 0
      if (at > last) out.push({ kind: 'text', text: CAST.sample.slice(last, at) })
      const slot = SLOT_OF[m[0]]
      if (slot) out.push({ kind: 'slot', slot })
      last = at + m[0].length
    }
    if (last < CAST.sample.length) out.push({ kind: 'text', text: CAST.sample.slice(last) })
    return out
  }, [])

  const prompts = useMemo(() => {
    const p = { you: 'your name', partner: 'their name', bestFriend: 'their name' }
    for (const s of CAST.slots) p[s.slot] = s.prompt
    return p
  }, [])

  const setName = useCallback(
    (key, v) => setPeople((p) => ({ ...p, [key]: v.slice(0, STORY_LIMITS.name) })),
    [setPeople],
  )

  // Drops a name into the story at the caret.
  const insertName = useCallback(
    (slot) => {
      const name = people[PEOPLE_KEY[slot]].trim()
      if (!name) {
        nameRefs.current[slot]?.focus()
        return
      }
      const area = areaRef.current
      if (!area) {
        setStory((story + (story.endsWith(' ') || !story ? '' : ' ') + name).slice(0, STORY_LIMITS.story))
        return
      }
      const start = area.selectionStart ?? story.length
      const end = area.selectionEnd ?? story.length
      const before = story.slice(0, start)
      const after = story.slice(end)
      const gap = before && !/\s$/.test(before) ? ' ' : ''
      setStory((before + gap + name + after).slice(0, STORY_LIMITS.story))
      const caret = Math.min(before.length + gap.length + name.length, STORY_LIMITS.story)
      requestAnimationFrame(() => {
        area.focus()
        area.setSelectionRange(caret, caret)
      })
    },
    [people, story, setStory],
  )

  const useSample = useCallback(() => {
    setStory(resolveStorySlots(CAST.sample, people).slice(0, STORY_LIMITS.story))
    requestAnimationFrame(() => areaRef.current?.focus())
  }, [people, setStory])

  const len = story.length
  const tooShort = story.trim().length < STORY_LIMITS.minStory
  const linkBtn = {
    minHeight: TAP,
    marginTop: -6,
    background: 'transparent',
    border: 'none',
    fontFamily: UI.font,
    fontSize: 13,
    color: UI.inkSoft,
    textDecoration: 'underline',
    textUnderlineOffset: 3,
    cursor: 'pointer',
  }

  return (
    <div className="flex flex-col" style={{ gap: 18 }}>
      <button
        type="button"
        onClick={onBack}
        style={{
          alignSelf: 'flex-start',
          minHeight: TAP,
          marginTop: -8,
          marginBottom: -8,
          paddingRight: 10,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          background: 'transparent',
          border: 'none',
          fontFamily: UI.font,
          fontSize: 13,
          color: UI.inkSoft,
          cursor: 'pointer',
        }}
      >
        <ArrowLeft size={15} aria-hidden="true" />
        Back
      </button>
      <div className="flex flex-col" style={{ gap: 10 }}>
        <p style={EYEBROW}>Who's in it</p>
        {CAST.slots.map(({ slot, label, placeholder }) => (
          <div key={slot}>
            <label
              htmlFor={`story-name-${slot}`}
              style={{ display: 'block', fontFamily: UI.font, fontSize: 12, color: UI.inkFaint, marginBottom: 4 }}
            >
              {label} <span style={{ opacity: 0.75 }}>(optional)</span>
            </label>
            <input
              id={`story-name-${slot}`}
              ref={(el) => {
                nameRefs.current[slot] = el
              }}
              value={people[PEOPLE_KEY[slot]]}
              onChange={(e) => setName(PEOPLE_KEY[slot], e.target.value)}
              placeholder={placeholder}
              autoComplete="off"
              style={INPUT}
            />
          </div>
        ))}
      </div>
      <div style={{ borderRadius: 14, border: `1px solid ${UI.edge}`, background: UI.paper, padding: 13 }}>
        <p
          style={{
            fontFamily: UI.font,
            fontSize: 11.5,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: UI.inkFaint,
            marginBottom: 7,
          }}
        >
          Something like this
        </p>
        <p style={{ fontFamily: UI.serif, fontSize: 15.5, lineHeight: 1.75, color: UI.ink }}>
          {parts.map((p, i) =>
            p.kind === 'text' ? (
              <span key={i}>{p.text}</span>
            ) : (
              <button
                key={i}
                type="button"
                onClick={() => insertName(p.slot)}
                aria-label={
                  people[PEOPLE_KEY[p.slot]].trim()
                    ? `Insert ${people[PEOPLE_KEY[p.slot]].trim()} into your story`
                    : `Add ${prompts[p.slot]}`
                }
                style={{
                  display: 'inline',
                  fontFamily: UI.font,
                  fontSize: 14,
                  lineHeight: 1.75,
                  padding: '3px 9px',
                  margin: '0 1px',
                  borderRadius: 999,
                  color: UI.accent,
                  background: UI.accentWash,
                  border: `1px solid ${UI.accent}33`,
                  cursor: 'pointer',
                }}
              >
                {people[PEOPLE_KEY[p.slot]].trim() || prompts[p.slot]}
              </button>
            ),
          )}
        </p>
        <button
          type="button"
          onClick={useSample}
          style={{
            minHeight: 48,
            width: '100%',
            marginTop: 12,
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            fontFamily: UI.font,
            fontSize: 14.5,
            color: UI.accent,
            background: UI.accentWash,
            border: `1px solid ${UI.accent}55`,
            cursor: 'pointer',
          }}
        >
          <WandSparkles size={16} aria-hidden="true" />
          Use this as a starting point
        </button>
        <p
          style={{
            fontFamily: UI.font,
            fontSize: 11.5,
            lineHeight: 1.45,
            color: UI.inkFaint,
            marginTop: 7,
            textAlign: 'center',
          }}
        >
          It drops the whole thing in the box below, with your names in it. Then just correct the bits that aren't true.
        </p>
      </div>
      <div>
        <label htmlFor="story-text" style={{ ...EYEBROW, display: 'block', marginBottom: 6 }}>
          Your story
        </label>
        <textarea
          id="story-text"
          ref={areaRef}
          value={story}
          onChange={(e) => setStory(e.target.value.slice(0, STORY_LIMITS.story))}
          placeholder="How you met, what she's like, one thing that happened..."
          rows={7}
          aria-describedby="story-count"
          style={{
            ...INPUT,
            minHeight: 150,
            padding: '11px 12px',
            fontFamily: UI.serif,
            fontSize: 16,
            lineHeight: 1.65,
            resize: 'vertical',
          }}
        />
        <div
          id="story-count"
          className="flex items-center justify-between"
          style={{ marginTop: 5, fontFamily: UI.font, fontSize: 11.5 }}
        >
          <span style={{ color: tooShort ? UI.inkSoft : UI.inkFaint }}>
            {tooShort
              ? `At least ${STORY_LIMITS.minStory} characters - a sentence or two.`
              : 'Details beat adjectives. Names, places, small things.'}
          </span>
          <span style={{ color: len > 0.9 * STORY_LIMITS.story ? UI.accent : UI.inkFaint }}>
            {len}/{STORY_LIMITS.story}
          </span>
        </div>
      </div>
      <div aria-live="polite" aria-atomic="true">
        {generating && <p style={{ fontFamily: UI.font, fontSize: 13, color: UI.inkSoft }}>Writing your page...</p>}
        {!generating && error && (
          <p style={{ fontFamily: UI.font, fontSize: 13, lineHeight: 1.5, color: UI.danger }}>
            {error}
            {!/yourself/i.test(error) && ' You can also fill it in yourself.'}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={onGenerate}
        disabled={generating}
        style={{
          minHeight: 52,
          borderRadius: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          fontFamily: UI.font,
          fontSize: 15,
          color: UI.paper,
          background: UI.ink,
          border: 'none',
          opacity: generating ? 0.6 : 1,
          cursor: generating ? 'default' : 'pointer',
        }}
      >
        <Sparkles size={16} aria-hidden="true" className={generating ? 'animate-pulse' : undefined} />
        {generating ? 'Writing...' : 'Write my page'}
      </button>
      <button type="button" onClick={onSkip} style={linkBtn}>
        I'll fill it in myself
      </button>
    </div>
  )
}

export default function StoryStarter({ fill, onManual, title }) {
  const { mode, setMode, story, setStory, people, setPeople, generating, error, generate, dismiss } = fill
  const visible = mode !== 'manual'
  const close = () => {
    dismiss()
    onManual()
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-end justify-center"
          style={{ background: 'rgba(43,38,32,0.34)' }}
          onClick={close}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="story-starter-title"
            className="w-full overflow-y-auto overflow-x-hidden"
            style={{
              maxWidth: 480,
              maxHeight: '92dvh',
              background: UI.paperDeep,
              borderTopLeftRadius: 22,
              borderTopRightRadius: 22,
              padding: '18px 18px calc(24px + env(safe-area-inset-bottom, 0px))',
            }}
          >
            <div className="flex items-start gap-2" style={{ marginBottom: 14 }}>
              <h2 id="story-starter-title" style={{ fontFamily: UI.serif, fontSize: 21, lineHeight: 1.3, color: UI.ink }}>
                {title || "Let's fill this in"}
              </h2>
              <span className="flex-1" />
              <button
                type="button"
                onClick={close}
                aria-label="Close and fill it in myself"
                style={{
                  minWidth: TAP,
                  minHeight: TAP,
                  display: 'grid',
                  placeItems: 'center',
                  background: 'transparent',
                  border: 'none',
                  color: UI.inkSoft,
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </div>
            {mode === 'idle' && (
              <div className="flex flex-col" style={{ gap: 10 }}>
                <p style={{ fontFamily: UI.font, fontSize: 13.5, lineHeight: 1.55, color: UI.inkSoft, marginBottom: 2 }}>
                  Tell it about the two of you and it writes the whole page. You can change every word afterwards.
                </p>
                <ChoiceButton
                  primary
                  autoFocus
                  icon={<Sparkles size={17} />}
                  title="Write it for me"
                  subtitle="A couple of sentences is enough"
                  onClick={() => setMode('composer')}
                />
                <ChoiceButton
                  icon={<PenLine size={17} />}
                  title="I'll fill it in myself"
                  subtitle="Go straight to the form"
                  onClick={close}
                />
                <div aria-live="polite" aria-atomic="true">
                  {error && (
                    <p style={{ fontFamily: UI.font, fontSize: 13, lineHeight: 1.5, color: UI.danger, marginTop: 4 }}>
                      {error}
                      {!/yourself/i.test(error) && ' You can also fill it in yourself.'}
                    </p>
                  )}
                </div>
              </div>
            )}
            {mode === 'composer' && (
              <Composer
                people={people}
                setPeople={setPeople}
                story={story}
                setStory={setStory}
                generating={generating}
                error={error}
                onGenerate={generate}
                onBack={() => setMode('idle')}
                onSkip={close}
              />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}