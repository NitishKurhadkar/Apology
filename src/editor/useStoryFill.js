import { useCallback, useState } from 'react'

export const STORY_LIMITS = { story: 4000, minStory: 20, name: 40, title: 120 }
export const STORY_SLOTS = { you: '{{you}}', partner: '{{her}}', bestFriend: '{{bestfriend}}' }

const EMPTY_PEOPLE = { userName: '', partnerName: '', bestFriendName: '', partnerPronouns: '' }

export function resolveStorySlots(text, people) {
  const map = {
    [STORY_SLOTS.you]: people.userName.trim() || 'me',
    [STORY_SLOTS.partner]: people.partnerName.trim() || 'my partner',
    [STORY_SLOTS.bestFriend]: people.bestFriendName.trim() || 'my best friend',
  }
  return text.replace(/\{\{(?:you|her|bestfriend)\}\}/g, (m) => map[m] ?? m)
}

// Local stand-in for the hosted story-fill hook. The AI writer lives on the
// original service, so generation reports it as unavailable (HTTP 503 copy).
export function useStoryFill() {
  const [mode, setMode] = useState('idle')
  const [story, setStory] = useState('')
  const [people, setPeople] = useState(EMPTY_PEOPLE)
  const [error, setError] = useState(null)

  const generate = useCallback(() => {
    const text = resolveStorySlots(story, people).trim()
    if (text.length < STORY_LIMITS.minStory) {
      setError(`A little more, please - about ${STORY_LIMITS.minStory} characters is enough to start from.`)
      return
    }
    setError("AI isn't available right now - you can still fill this in yourself.")
  }, [story, people])

  const dismiss = useCallback(() => {
    setError(null)
    setMode('manual')
  }, [])

  return { mode, setMode, story, setStory, people, setPeople, generating: false, error, generate, dismiss }
}