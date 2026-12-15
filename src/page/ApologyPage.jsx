import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Heart, PenLine } from 'lucide-react'
import ApologyDashboard from '../dashboard/ApologyDashboard'
import Editor from '../editor/Editor'
import StoryStarter from '../editor/StoryStarter'
import { useStoryFill } from '../editor/useStoryFill'
import { DEMO_DATA } from '../data'
import ToastHost, { pushToast } from './Toasts'

const DRAFT_KEY = 'apology_draft'

function storage() {
  try {
    return window.localStorage
  } catch {
    try {
      return window.sessionStorage
    } catch {
      return null
    }
  }
}

function saveDraft(draft) {
  try {
    storage()?.setItem(DRAFT_KEY, JSON.stringify(draft))
  } catch {
    /* storage may be unavailable */
  }
}

function loadDraft() {
  try {
    const raw = storage()?.getItem(DRAFT_KEY) ?? window.sessionStorage.getItem(DRAFT_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const PILL = {
  background: 'rgba(255,255,255,.9)',
  color: '#e64072',
  border: '1px solid #ffd6e2',
  backdropFilter: 'blur(8px)',
}

export default function ApologyPage() {
  const [content, setContent] = useState(DEMO_DATA)
  const [form, setForm] = useState({ ...DEMO_DATA })
  const [editMode, setEditMode] = useState(null)
  const [password, setPassword] = useState('')
  const [personalized, setPersonalized] = useState(false)
  const [version, setVersion] = useState(0)
  const fill = useStoryFill({ current: form, onFilled: setForm })

  const bump = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    const draft = loadDraft()
    if (!draft?.data) return
    const data = { ...DEMO_DATA, ...draft.data }
    setForm(data)
    if (draft.password) setPassword(draft.password)
    if (draft.completed) {
      setContent(data)
      setPersonalized(true)
      setEditMode('preview')
      bump()
    }
  }, [bump])

  useEffect(() => {
    if (editMode === 'manual' || editMode === 'choose') saveDraft({ data: form, password, completed: false })
  }, [form, password, editMode])

  const editing = editMode === 'manual' || editMode === 'choose'
  const displayData = editing ? form : content

  const updateField = useCallback((key, value) => setForm((f) => ({ ...f, [key]: value })), [])

  const openCreate = useCallback(() => {
    setForm(personalized ? { ...content } : { ...DEMO_DATA })
    setEditMode('manual')
  }, [personalized, content])

  const openEdit = useCallback(() => {
    setForm({ ...content })
    setEditMode('manual')
  }, [content])

  const save = useCallback(() => {
    if (!form.senderName.trim()) {
      pushToast({ type: 'info', title: 'Add your name first' })
      return
    }
    setContent(form)
    setPersonalized(true)
    setEditMode('preview')
    bump()
    saveDraft({ data: form, password, completed: true })
    pushToast({ type: 'success', title: 'Saved!', message: 'Preview it, then publish ♥' })
  }, [form, password, bump])

  const publish = useCallback(() => {
    if (!content.deliveryEmail.trim()) {
      pushToast({ type: 'info', title: 'Delivery email required', message: 'Add it in Edit so signed cards reach you' })
      setEditMode('manual')
      setForm({ ...content })
      return
    }
    // Publishing needs the hosted service; this local build stops at the preview.
    pushToast({ type: 'info', title: 'Publish failed', message: 'Please try again' })
  }, [content])

  const goBack = () => {
    if (window.history.length > 1) window.history.back()
  }

  const action = personalized
    ? { label: 'Publish', onClick: publish, icon: <Heart size={14} fill="#fff" /> }
    : { label: 'Create', onClick: openCreate, icon: <PenLine size={14} /> }

  return (
    <div style={{ minHeight: '100dvh', position: 'relative' }}>
      <div
        className="fixed top-3 left-0 right-0 z-[120] px-3 flex items-center gap-2"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        {/* <button
          onClick={goBack}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-semibold shadow-sm"
          style={PILL}
        >
          <ArrowLeft size={15} /> Back
        </button> */}
        <div className="flex-1" />
        {personalized && (
          <button
            onClick={openEdit}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold shadow-sm"
            style={PILL}
          >
            <PenLine size={14} /> Edit
          </button>
        )}
        {/* <button
          onClick={action.onClick}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold text-white shadow-md disabled:opacity-60"
          style={{ background: 'linear-gradient(135deg,#ff7aa8,#e64072)' }}
        >
          {action.icon} {action.label}
        </button> */}
      </div>
      <ApologyDashboard key={version} data={displayData} mode="preview" />
      <Editor
        editMode={editMode}
        setEditMode={setEditMode}
        form={form}
        updateField={updateField}
        password={password}
        setPassword={setPassword}
        onSave={save}
      />
      {editMode === 'manual' && !personalized && (
        <StoryStarter fill={fill} onManual={() => setEditMode('manual')} title="Let's write your apology" />
      )}
      <ToastHost />
    </div>
  )
}