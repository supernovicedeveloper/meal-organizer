import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconChevronRight, IconClose } from './icons.jsx'

const emojiGroups = [
  {
    label: 'Meals',
    emojis: ['🍳', '🥘', '🍲', '🍛', '🍜', '🍝', '🍕', '🌮', '🌯', '🥗', '🍔', '🍟', '🌭', '🥪', '🍗', '🍖', '🥩', '🍤', '🍣', '🍱', '🥟', '🍚', '🥣', '🍽️'],
  },
  {
    label: 'Produce',
    emojis: ['🥑', '🍅', '🥕', '🥦', '🥬', '🥒', '🌽', '🫑', '🍄', '🧅', '🧄', '🥔', '🍠', '🍆', '🫒', '🌶️', '🫘', '🥜', '🌿', '🍋'],
  },
  {
    label: 'Breakfast & sweets',
    emojis: ['🥚', '🥞', '🧇', '🥐', '🥖', '🍞', '🧈', '🧀', '🥛', '☕', '🍵', '🍓', '🍌', '🍎', '🍊', '🍇', '🍉', '🥭', '🍍', '🥥', '🧁', '🍰', '🍪', '🍫', '🍯', '🍦'],
  },
  {
    label: 'Kitchen',
    emojis: ['🥄', '🍴', '🔪', '🧂', '🫙', '🧺', '🛒', '📋', '⭐', '❤️', '🔥', '🧑‍🍳'],
  },
]

const POPOVER_WIDTH = 304
const POPOVER_HEIGHT = 300

export default function EmojiPicker({ id, value, onChange, hintId }) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState(null)
  const fieldRef = useRef(null)
  const popoverRef = useRef(null)

  const positionPopover = () => {
    const trigger = fieldRef.current?.querySelector('.emoji-trigger')
    if (!trigger) return

    const rect = trigger.getBoundingClientRect()
    const width = Math.min(POPOVER_WIDTH, window.innerWidth - 24)
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12))
    const spaceBelow = window.innerHeight - rect.bottom
    const openUp = spaceBelow < POPOVER_HEIGHT && rect.top > spaceBelow
    const top = openUp
      ? Math.max(12, rect.top - POPOVER_HEIGHT - 6)
      : Math.min(rect.bottom + 6, window.innerHeight - 120)

    setPosition({ left, top, width })
  }

  const toggle = () => {
    if (open) {
      setOpen(false)
      return
    }
    positionPopover()
    setOpen(true)
  }

  const focusTrigger = () => {
    fieldRef.current?.querySelector('.emoji-trigger')?.focus()
  }

  const select = (emoji) => {
    onChange(emoji)
    setOpen(false)
    focusTrigger()
  }

  useEffect(() => {
    if (!open) return undefined

    const onPointerDown = (event) => {
      const inField = fieldRef.current?.contains(event.target)
      const inPopover = popoverRef.current?.contains(event.target)
      if (!inField && !inPopover) setOpen(false)
    }

    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      // Keep Escape from also closing the surrounding modal.
      event.stopPropagation()
      setOpen(false)
      fieldRef.current?.querySelector('.emoji-trigger')?.focus()
    }

    const onReflow = () => positionPopover()

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onReflow)
    window.addEventListener('scroll', onReflow, true)
    popoverRef.current?.querySelector('.emoji-choice')?.focus()

    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onReflow)
      window.removeEventListener('scroll', onReflow, true)
    }
  }, [open])

  return (
    <div className="emoji-field" ref={fieldRef}>
      <button
        type="button"
        id={id}
        className={`emoji-trigger${open ? ' open' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-describedby={hintId}
        onClick={toggle}
      >
        <span className="emoji-preview" aria-hidden="true">
          {value || '🍽️'}
        </span>
        <span className="emoji-trigger-text">Change emoji</span>
        <IconChevronRight size={14} className="emoji-chevron" />
      </button>

      {open &&
        position &&
        createPortal(
          <div
            className="emoji-popover"
            ref={popoverRef}
            role="dialog"
            aria-label="Choose an emoji"
            style={{ left: `${position.left}px`, top: `${position.top}px`, width: `${position.width}px` }}
          >
            <div className="emoji-popover-head">
              <span className="section-title">Choose an emoji</span>
              <button
                type="button"
                className="icon-button icon-button-sm"
                aria-label="Close emoji picker"
                onClick={() => {
                  setOpen(false)
                  focusTrigger()
                }}
              >
                <IconClose size={14} />
              </button>
            </div>

            <div className="emoji-scroll">
              {emojiGroups.map((group) => (
                <section key={group.label}>
                  <span className="emoji-group-label">{group.label}</span>
                  <div className="emoji-grid">
                    {group.emojis.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        className={`emoji-choice${emoji === value ? ' selected' : ''}`}
                        aria-pressed={emoji === value}
                        onClick={() => select(emoji)}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
