import { memo, useCallback, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  Clock,
  Eye,
  Gift,
  Heart,
  Image as ImageIcon,
  Images,
  CalendarHeart,
  Gem,
  HeartHandshake,
  MailOpen,
  PartyPopper,
  Ticket,
  Lock,
  Mail,
  Music2,
  PenLine,
  Plus,
  ScrollText,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { BUILTIN_LOFI, RELATIONSHIPS } from '../data'
import PhotoCropper from './PhotoCropper'
import {
  ACCENT,
  AutoTextarea,
  EMOJI_INPUT_CLS,
  Field,
  INPUT_CLS,
  MusicPicker,
  PhotoSlot,
  ListEditor,
  ROW_INPUT_CLS,
  Section,
  VoiceInput,
  pauseMusic,
  resumeMusic,
} from './fields'

const AMBER = '#7A5512'
const MAX_PHOTO_BYTES = 20 * 1024 * 1024

const ICON_BTN =
  'w-11 h-11 shrink-0 rounded-xl border border-border/50 grid place-items-center text-muted-foreground hover:text-red-400'

function Editor({ editMode, setEditMode, form, updateField, password, setPassword, onSave, saving = false }) {
  const [crop, setCrop] = useState(null)

  const pickPhoto = useCallback((file, sink) => {
    if (file.size > MAX_PHOTO_BYTES) return
    setCrop({ url: URL.createObjectURL(file), type: file.type, sink, file })
  }, [])

  const cancelCrop = useCallback(() => {
    setCrop((c) => {
      if (c) URL.revokeObjectURL(c.url)
      return null
    })
  }, [])

  // If the cropper can't render the image, store the original file as-is.
  const useOriginal = useCallback(() => {
    setCrop((c) => {
      if (!c) return null
      const r = new FileReader()
      r.onload = (e) => {
        const v = e.target?.result
        if (typeof v === 'string') c.sink(v)
      }
      r.readAsDataURL(c.file)
      URL.revokeObjectURL(c.url)
      return null
    })
  }, [])

  const addFace = (file) => pickPhoto(file, (v) => updateField('whackFaces', [...form.whackFaces, v]))
  const addScratchImage = (file) => pickPhoto(file, (v) => updateField('scratchImages', [...form.scratchImages, v]))
  const setPromise = (i, patch) =>
    updateField('briberyItems', form.briberyItems.map((b, j) => (j === i ? { ...b, ...patch } : b)))
  const setMemory = (i, patch) => updateField('memories', form.memories.map((m, j) => (j === i ? { ...m, ...patch } : m)))
  const setChapter = (i, patch) => updateField('timeline', form.timeline.map((t, j) => (j === i ? { ...t, ...patch } : t)))
  const hasEmail = !!form.deliveryEmail.trim()
  const close = () => setEditMode('preview')

  return (
    <>
      <AnimatePresence>
        {editMode !== null && editMode !== 'preview' && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              className="fixed inset-0 z-[60] bg-black/50"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 32 }}
              className="fixed bottom-0 left-0 right-0 z-[60] pointer-events-auto lg:flex lg:items-center lg:justify-center lg:inset-0 lg:bg-transparent lg:p-6"
            >
              <div className="w-full lg:max-w-5xl max-h-[86vh] lg:max-h-[90vh] overflow-y-auto bg-background rounded-t-3xl lg:rounded-3xl shadow-2xl mx-auto">
                <div className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border/40">
                  <div className="flex justify-center pt-3 pb-1 lg:hidden">
                    <div className="w-10 h-1 rounded-full bg-border" />
                  </div>
                  <div className="flex items-center justify-between px-5 py-3">
                    <h3 className="text-base lg:text-lg font-bold flex items-center gap-2">
                      <PenLine size={16} style={{ color: ACCENT }} /> Build your apology
                    </h3>
                    <button onClick={close} aria-label="Close" className="p-2 -mr-2 text-muted-foreground">
                      <X size={20} />
                    </button>
                  </div>
                </div>
                <div className="px-4 lg:px-6 pb-8 pt-4">
                  <div className="lg:[column-count:2] lg:[column-gap:20px] pb-2">
                    <Section icon={<Heart size={14} />} title="The basics" note="Who this is from, and who it is for.">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <Field label="Your name *" hint="The person apologising - that's you.">
                          <input
                            value={form.senderName}
                            onChange={(e) => updateField('senderName', e.target.value)}
                            placeholder="e.g. "
                            className={INPUT_CLS}
                          />
                        </Field>
                        <Field label="Their name" hint="Who you're apologising to.">
                          <input
                            value={form.recipientName}
                            onChange={(e) => updateField('recipientName', e.target.value)}
                            placeholder="e.g. Aditi"
                            className={INPUT_CLS}
                          />
                        </Field>
                      </div>
                      <Field label="Relationship" hint="Tailors the wording and the game name.">
                        <select
                          value={form.relationship}
                          onChange={(e) => updateField('relationship', e.target.value)}
                          className={INPUT_CLS}
                        >
                          {RELATIONSHIPS.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Together since" hint="Your anniversary - shows a live 'days of loving you' counter on the first page. Clear it to hide.">
                        <div className="relative">
                          <CalendarHeart
                            size={16}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                          />
                          <input
                            type="date"
                            value={form.anniversary}
                            max={new Date().toISOString().slice(0, 10)}
                            onChange={(e) => updateField('anniversary', e.target.value)}
                            className={INPUT_CLS + ' pl-11'}
                          />
                        </div>
                      </Field>
                      <Field label="Headline" hint="The big title on the very first page.">
                        <input
                          value={form.headline}
                          onChange={(e) => updateField('headline', e.target.value)}
                          placeholder="I'm really, really sorry 🥺"
                          className={INPUT_CLS}
                        />
                      </Field>
                      <Field label="Sub-message" hint="The small line shown under the headline.">
                        <AutoTextarea value={form.subMessage} onChange={(v) => updateField('subMessage', v)} minRows={2} />
                      </Field>
                    </Section>

                    <Section
                      icon={<ScrollText size={14} />}
                      title="Your apology"
                      note="Leave both empty and this page is skipped entirely."
                    >
                      <Field label="Your sorry letter" hint="Your heartfelt apology - shown on its own page.">
                        <AutoTextarea
                          value={form.sorryLetter}
                          onChange={(v) => updateField('sorryLetter', v)}
                          minRows={6}
                          placeholder="Say what's in your heart..."
                        />
                        <p className="text-[11px] text-muted-foreground mt-1.5">
                          {form.sorryLetter.trim().length} characters - it grows as you write.
                        </p>
                      </Field>
                      <Field label="Voice apology (optional)" hint="Record or upload your voice - plays alongside the letter.">
                        <VoiceInput value={form.voiceUrl} onChange={(v) => updateField('voiceUrl', v)} />
                      </Field>
                    </Section>

                    <Section
                      icon={<HeartHandshake size={14} />}
                      title="What I did wrong"
                      note="Own it honestly. Each mistake is paired with what you'll do instead - she taps to reveal the promise. Remove them all and it's skipped."
                    >
                      <ListEditor
                        items={form.mistakes}
                        onChange={(v) => updateField('mistakes', v)}
                        fields={[
                          { key: 'wrong', kind: 'textarea', placeholder: 'What I did wrong...' },
                          { key: 'promise', kind: 'textarea', placeholder: "What I'll do instead..." },
                        ]}
                        newItem={{ wrong: '', promise: '' }}
                        addLabel="Add another"
                        removeLabel="Remove mistake"
                        max={6}
                      />
                    </Section>

                    <Section
                      icon={<ImageIcon size={14} />}
                      title="Photos"
                      note="Pick a photo, then drag to choose what's in frame and pinch or scroll to zoom."
                    >
                      <Field label="Your photo" hint="A photo of YOU - shown in the header at the top.">
                        <PhotoSlot
                          src={form.senderPhoto || undefined}
                          onPick={(f) => pickPhoto(f, (v) => updateField('senderPhoto', v))}
                          onRemove={() => updateField('senderPhoto', '')}
                          label="Add your photo"
                        />
                      </Field>
                      <Field
                        label="Whack game faces (optional)"
                        hint="Photo(s) of the one being whacked. No photos = the whole game is skipped."
                      >
                        <div className="flex flex-wrap gap-2.5">
                          {form.whackFaces.map((src, i) => (
                            <PhotoSlot
                              key={i}
                              src={src}
                              size={72}
                              onPick={addFace}
                              onRemove={() => updateField('whackFaces', form.whackFaces.filter((_, j) => j !== i))}
                            />
                          ))}
                          {form.whackFaces.length < 6 && <PhotoSlot size={72} onPick={addFace} label="Add a face" />}
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-2">
                          {form.whackFaces.length === 0
                            ? "No photos yet - the whack-a-mole page won't be shown."
                            : `${form.whackFaces.length} of 6.`}
                        </p>
                      </Field>
                    </Section>

                    <Section
                      icon={<Sparkles size={14} />}
                      title="A tiny secret"
                      note="Hidden under a scratch card. Leave it all empty and the card is skipped."
                    >
                      <Field label="Little note" hint="A short, sweet line hidden under the scratch card.">
                        <AutoTextarea
                          value={form.scratchSecret}
                          onChange={(v) => updateField('scratchSecret', v)}
                          minRows={3}
                          placeholder="A short, sweet line to hide under the scratch..."
                        />
                      </Field>
                      <Field label="Photos to reveal (optional)" hint="Revealed after the recipient scratches the card.">
                        <div className="flex flex-wrap gap-2.5">
                          {form.scratchImages.map((src, i) => (
                            <PhotoSlot
                              key={i}
                              src={src}
                              size={72}
                              onPick={addScratchImage}
                              onRemove={() => updateField('scratchImages', form.scratchImages.filter((_, j) => j !== i))}
                            />
                          ))}
                          {form.scratchImages.length < 4 && (
                            <PhotoSlot size={72} onPick={addScratchImage} label="Add a photo" />
                          )}
                        </div>
                      </Field>
                      <Field label="Voice note (optional)" hint="A short voice note revealed after scratching.">
                        <VoiceInput value={form.scratchVoice} onChange={(v) => updateField('scratchVoice', v)} />
                      </Field>
                    </Section>

                    <Section
                      icon={<Gift size={14} />}
                      title="Sweet Bribery Desk"
                      note="Promises you're offering. These become the conditions in the forgiveness deed - remove them all and the desk is skipped."
                    >
                      <div className="space-y-2.5">
                        {form.briberyItems.map((b, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <input
                              value={b.icon}
                              onChange={(e) => setPromise(i, { icon: e.target.value })}
                              className={EMOJI_INPUT_CLS}
                              style={{ width: 64 }}
                              maxLength={2}
                              aria-label="Emoji"
                            />
                            <input
                              value={b.label}
                              onChange={(e) => setPromise(i, { label: e.target.value })}
                              placeholder="Promise..."
                              className={ROW_INPUT_CLS + ' flex-1 min-w-0'}
                            />
                            <button
                              onClick={() => updateField('briberyItems', form.briberyItems.filter((_, j) => j !== i))}
                              aria-label="Remove promise"
                              className={ICON_BTN}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={() => updateField('briberyItems', [...form.briberyItems, { icon: '🎁', label: '' }])}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold py-1"
                          style={{ color: ACCENT }}
                        >
                          <Plus size={15} /> Add promise
                        </button>
                      </div>
                    </Section>

                    <Section
                      icon={<Clock size={14} />}
                      title="Memory Lane"
                      note="Little chapters of your story. Remove them all and the timeline is skipped."
                    >
                      <div className="space-y-3">
                        {form.timeline.map((t, i) => (
                          <div key={i} className="p-3 rounded-xl border border-border/40 bg-muted/20 space-y-2.5">
                            <div className="flex items-center gap-2">
                              <input
                                value={t.icon}
                                onChange={(e) => setChapter(i, { icon: e.target.value })}
                                className={EMOJI_INPUT_CLS}
                                style={{ width: 64 }}
                                maxLength={2}
                                aria-label="Emoji"
                              />
                              <input
                                value={t.title}
                                onChange={(e) => setChapter(i, { title: e.target.value })}
                                placeholder="Chapter title"
                                className={ROW_INPUT_CLS + ' flex-1 min-w-0'}
                              />
                              <button
                                onClick={() => updateField('timeline', form.timeline.filter((_, j) => j !== i))}
                                aria-label="Remove chapter"
                                className={ICON_BTN}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                            <AutoTextarea
                              value={t.text}
                              onChange={(v) => setChapter(i, { text: v })}
                              minRows={2}
                              placeholder="A little memory..."
                              className={ROW_INPUT_CLS + ' w-full'}
                            />
                          </div>
                        ))}
                        <button
                          onClick={() => updateField('timeline', [...form.timeline, { icon: '✨', title: '', text: '' }])}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold py-1"
                          style={{ color: ACCENT }}
                        >
                          <Plus size={15} /> Add chapter
                        </button>
                      </div>
                    </Section>

                    <Section
                      icon={<Images size={14} />}
                      title="Memory Box"
                      note="Polaroids she taps to flip - the back hides a note you never said out loud. Remove them all and the box is skipped."
                    >
                      <div className="space-y-3">
                        {form.memories.map((m, i) => (
                          <div key={i} className="p-3 rounded-xl border border-border/40 bg-muted/20 space-y-2.5">
                            <div className="flex items-start gap-2.5">
                              <PhotoSlot
                                src={m.photo || undefined}
                                size={72}
                                onPick={(f) => pickPhoto(f, (v) => setMemory(i, { photo: v }))}
                                onRemove={() => setMemory(i, { photo: '' })}
                                label="Add a memory photo"
                              />
                              <div className="flex-1 min-w-0 space-y-2">
                                <div className="flex items-center gap-2">
                                  <input
                                    value={m.emoji}
                                    onChange={(e) => setMemory(i, { emoji: e.target.value })}
                                    className={EMOJI_INPUT_CLS}
                                    style={{ width: 56 }}
                                    maxLength={2}
                                    aria-label="Emoji"
                                  />
                                  <input
                                    value={m.caption}
                                    onChange={(e) => setMemory(i, { caption: e.target.value })}
                                    placeholder="Caption, e.g. Our first trip"
                                    className={ROW_INPUT_CLS + ' flex-1 min-w-0'}
                                  />
                                  <button
                                    onClick={() => updateField('memories', form.memories.filter((_, j) => j !== i))}
                                    aria-label="Remove memory"
                                    className={ICON_BTN}
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                                <input
                                  value={m.date}
                                  onChange={(e) => setMemory(i, { date: e.target.value })}
                                  placeholder="When / where (optional)"
                                  className={ROW_INPUT_CLS + ' w-full'}
                                />
                              </div>
                            </div>
                            <AutoTextarea
                              value={m.note}
                              onChange={(v) => setMemory(i, { note: v })}
                              minRows={2}
                              placeholder="The note on the back - what this moment meant to you..."
                              className={ROW_INPUT_CLS + ' w-full'}
                            />
                          </div>
                        ))}
                        {form.memories.length < 8 && (
                          <button
                            onClick={() =>
                              updateField('memories', [...form.memories, { emoji: '📸', photo: '', caption: '', date: '', note: '' }])
                            }
                            className="inline-flex items-center gap-1.5 text-sm font-semibold py-1"
                            style={{ color: ACCENT }}
                          >
                            <Plus size={15} /> Add memory
                          </button>
                        )}
                      </div>
                      <Field label="Message after the last memory" hint="Unlocks once she has opened every polaroid.">
                        <AutoTextarea
                          value={form.memoriesFinale}
                          onChange={(v) => updateField('memoriesFinale', v)}
                          minRows={3}
                          placeholder="What all of these memories mean to you..."
                        />
                      </Field>
                    </Section>

                    <Section
                      icon={<Ticket size={14} />}
                      title="Love coupons"
                      note="Tear-off coupons she can redeem anytime. Remove them all and the page is skipped."
                    >
                      <ListEditor
                        items={form.coupons}
                        onChange={(v) => updateField('coupons', v)}
                        fields={[
                          { key: 'emoji', kind: 'emoji' },
                          { key: 'title', kind: 'input', placeholder: 'Coupon title' },
                          { key: 'detail', kind: 'textarea', placeholder: 'The fine print...' },
                        ]}
                        newItem={{ emoji: '🎟️', title: '', detail: '' }}
                        addLabel="Add coupon"
                        removeLabel="Remove coupon"
                        max={8}
                      />
                    </Section>

                    <Section
                      icon={<MailOpen size={14} />}
                      title="Open when..."
                      note="Envelopes for the moments you can't be there. Remove them all and the page is skipped."
                    >
                      <ListEditor
                        items={form.openWhen}
                        onChange={(v) => updateField('openWhen', v)}
                        fields={[
                          { key: 'emoji', kind: 'emoji' },
                          { key: 'label', kind: 'input', placeholder: 'Open when... e.g. you miss me' },
                          { key: 'message', kind: 'textarea', placeholder: 'The letter inside...' },
                        ]}
                        newItem={{ emoji: '💌', label: '', message: '' }}
                        addLabel="Add envelope"
                        removeLabel="Remove envelope"
                        max={8}
                      />
                    </Section>

                    <Section
                      icon={<Gem size={14} />}
                      title="Reasons I love you"
                      note="One reason per note - she pulls them out of a jar one at a time. Remove them all and the jar is skipped."
                    >
                      <ListEditor
                        items={form.reasons}
                        onChange={(v) => updateField('reasons', v)}
                        newItem={{ placeholder: 'A reason I love you...' }}
                        addLabel="Add reason"
                        removeLabel="Remove reason"
                        max={30}
                      />
                    </Section>

                    <Section
                      icon={<PartyPopper size={14} />}
                      title="After she says yes"
                      note="A celebration screen appears once she seals the Deed of Reconciliation."
                    >
                      <Field label="Thank-you message" hint="The first thing she reads after forgiving you.">
                        <AutoTextarea value={form.yesMessage} onChange={(v) => updateField('yesMessage', v)} minRows={3} />
                      </Field>
                      <Field label="Our first date after this" hint="A real plan - leave empty to hide it.">
                        <AutoTextarea
                          value={form.datePlan}
                          onChange={(v) => updateField('datePlan', v)}
                          minRows={2}
                          placeholder="Where you'll take her..."
                        />
                      </Field>
                    </Section>

                    <Section
                      icon={<Music2 size={14} />}
                      title="Background music"
                      note="Plays on the shared page the moment they open it. Tap ▶ to hear one before you choose."
                    >
                      <MusicPicker
                        value={form.backgroundMusic}
                        onChange={(v) => updateField('backgroundMusic', v)}
                        accent={ACCENT}
                        extras={BUILTIN_LOFI}
                        extrasLabel="Built in"
                        extrasNote="a soft synthesised loop - never fails to load"
                        onAuditionStart={pauseMusic}
                        onAuditionStop={resumeMusic}
                      />
                    </Section>

                    <Section
                      icon={<Mail size={14} />}
                      title="Where the signed deed goes"
                      note="This is the only field that reaches someone else."
                    >
                      <Field
                        label="Their email *"
                        hint="Your girlfriend/boyfriend's email - where the signed agreement is sent once they forgive you."
                      >
                        <div className="relative">
                          <Mail
                            size={16}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                          />
                          <input
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            value={form.deliveryEmail}
                            onChange={(e) => updateField('deliveryEmail', e.target.value)}
                            placeholder="their@email.com"
                            className={INPUT_CLS + ' pl-11'}
                          />
                        </div>
                      </Field>
                      <div
                        className="rounded-xl p-3.5 flex gap-3"
                        style={{
                          background: hasEmail ? '#FFFBEB' : 'rgba(0,0,0,.025)',
                          border: `1px solid ${hasEmail ? '#F5D08A' : 'rgba(0,0,0,.08)'}`,
                        }}
                      >
                        <AlertTriangle size={17} className="shrink-0 mt-0.5" style={{ color: hasEmail ? AMBER : '#9b9b9b' }} />
                        <div className="text-[12.5px] leading-relaxed" style={{ color: hasEmail ? AMBER : '#6b6b6b' }}>
                          <p className="font-bold mb-1">Double-check this address.</p>
                          <p>
                            When they sign the Deed of Forgiveness at the end of the page, the signed PDF - with your apology,
                            your promises and their signature - is emailed to{' '}
                            <strong style={{ wordBreak: 'break-all' }}>{hasEmail ? form.deliveryEmail.trim() : 'this address'}</strong>
                            , with a copy to your own account. Nothing is sent before they sign, and it cannot be unsent
                            afterwards.
                          </p>
                        </div>
                      </div>
                      <Field label="Password (optional)" hint="If set, the shared link asks for this password before opening.">
                        <div className="relative">
                          <Lock
                            size={16}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                          />
                          <input
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Leave empty for no password"
                            className={INPUT_CLS + ' pl-11'}
                          />
                        </div>
                      </Field>
                    </Section>
                  </div>
                  <div className="sticky bottom-0 -mx-4 lg:-mx-6 px-4 lg:px-6 pt-3 pb-3 bg-background/95 backdrop-blur border-t border-border/40">
                    <button
                      onClick={onSave}
                      disabled={saving || !form.senderName.trim()}
                      className="w-full py-4 rounded-xl text-white font-bold text-[15px] flex items-center justify-center gap-2 disabled:opacity-50"
                      style={{ background: 'linear-gradient(135deg,#ff7aa8,#e64072)' }}
                    >
                      <Eye size={17} /> Save &amp; preview
                    </button>
                    <p className="text-center text-[11.5px] text-muted-foreground flex items-center justify-center gap-1 mt-2">
                      <Heart size={11} />
                      {form.senderName.trim()
                        ? 'Publish from the preview to get your shareable link'
                        : 'Add your name to continue'}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      {crop && (
        <PhotoCropper
          src={crop.url}
          fileType={crop.type}
          onCancel={cancelCrop}
          onUnavailable={useOriginal}
          onDone={(v) => {
            crop.sink(v)
            cancelCrop()
          }}
        />
      )}
    </>
  )
}

export default memo(Editor)