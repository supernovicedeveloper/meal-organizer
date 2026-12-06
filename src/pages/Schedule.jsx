import { Fragment, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import PageHeader from '../components/PageHeader.jsx'
import ScheduleGenerator from '../components/ScheduleGenerator.jsx'
import {
  IconChevronLeft,
  IconChevronRight,
  IconClose,
  IconMoon,
  IconPrinter,
  IconSparkles,
  IconSun,
  IconSunrise,
} from '../components/icons.jsx'
import { mealSlots } from '../data/constants.js'
import { api } from '../api/client.js'
import { useData } from '../context/dataContext.js'
import { useMealPlan } from '../hooks/useMealPlan.js'
import {
  DAY_SHORT,
  addDays,
  formatMonthDay,
  formatWeekRange,
  fromISODate,
  isSameDay,
  startOfWeek,
  toISODate,
} from '../utils/date.js'

const slotIcons = { breakfast: IconSunrise, lunch: IconSun, dinner: IconMoon }
const today = new Date()
const printedOn = today.toLocaleDateString()

export default function Schedule() {
  const { recipes } = useData()
  const [weekOffset, setWeekOffset] = useState(0)
  const [generatorOpen, setGeneratorOpen] = useState(false)
  const [generation, setGeneration] = useState(null)
  const pointerDragRef = useRef(null)
  const [dragGhost, setDragGhost] = useState(null)
  const [dropKey, setDropKey] = useState(null)

  const weekStart = addDays(startOfWeek(today), weekOffset * 7)
  const { entries, loading, setMeal, removeMeal, reload } = useMealPlan(toISODate(weekStart))
  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index))
  const recipeById = new Map(recipes.map((recipe) => [recipe.id, recipe]))

  const offsetLabel =
    weekOffset === 0
      ? 'Current week'
      : `${Math.abs(weekOffset)} week${Math.abs(weekOffset) === 1 ? '' : 's'} ${
          weekOffset > 0 ? 'ahead' : 'ago'
        }`

  const entryFor = (date, mealType) =>
    entries.find((entry) => entry.date === date && entry.mealType === mealType)

  const handleChange = async (date, mealType, value) => {
    try {
      if (value) {
        await setMeal(date, mealType, Number(value))
      } else {
        await removeMeal(date, mealType)
      }
    } catch {
      // The API error is shown in the app shell.
    }
  }

  const slotKey = (date, mealType) => `${date}|${mealType}`

  const finishPointerDrag = () => {
    pointerDragRef.current = null
    setDragGhost(null)
    setDropKey(null)
  }

  const handlePointerDown = (event, date, mealType, recipeId) => {
    if (event.button !== 0) return
    if (event.target.closest('select, .slot-remove')) return
    if (event.pointerType !== 'mouse' && !event.target.closest('.slot-grip')) return

    pointerDragRef.current = {
      date,
      mealType,
      recipeId,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
    }
  }

  const handlePointerMove = (event) => {
    const drag = pointerDragRef.current
    if (!drag || event.pointerId !== drag.pointerId) return

    if (!drag.active) {
      const moved = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY)
      if (moved < 6) return
      drag.active = true
      event.currentTarget.setPointerCapture(event.pointerId)
      setDragGhost({ recipeId: drag.recipeId, x: event.clientX, y: event.clientY })
    } else {
      setDragGhost((current) =>
        current ? { ...current, x: event.clientX, y: event.clientY } : current,
      )
    }

    const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest('.week-cell')
    setDropKey(cell?.dataset.slotKey ?? null)
  }

  const handlePointerUp = async (event) => {
    const drag = pointerDragRef.current
    if (!drag || event.pointerId !== drag.pointerId) return

    const wasActive = drag.active
    const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest('.week-cell')
    const targetKey = cell?.dataset.slotKey ?? null
    finishPointerDrag()

    if (!wasActive || !targetKey) return

    const [targetDate, targetMealType] = targetKey.split('|')
    if (targetDate === drag.date && targetMealType === drag.mealType) return

    try {
      // The target slot is overwritten, then the source slot is cleared.
      await setMeal(targetDate, targetMealType, drag.recipeId)
      await removeMeal(drag.date, drag.mealType)
    } catch {
      // The API error is shown in the app shell.
    }
  }

  const handleRemoveMeal = async (date, mealType) => {
    try {
      await removeMeal(date, mealType)
    } catch {
      // The API error is shown in the app shell.
    }
  }

  const handleGenerate = async (options) => {
    const result = await api.generateSchedule(options)
    const targetOffset = Math.round(
      (startOfWeek(fromISODate(options.startDate)) - startOfWeek(today)) /
        (7 * 24 * 60 * 60 * 1000),
    )

    setGeneration(result)
    if (targetOffset === weekOffset) {
      await reload()
    } else {
      setWeekOffset(targetOffset)
    }

    return result
  }

  return (
    <div className="page">
      <PageHeader
        title="Meal schedule"
        subtitle="Generate weeks that fit your taste, time and pantry."
        actions={
          <>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => window.print()}
            >
              <IconPrinter size={16} />
              Print
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setGeneratorOpen(true)}
            >
              <IconSparkles size={16} />
              Generate schedule
            </button>
          </>
        }
      />

      {generation && (
        <p className="notice notice-inline" role="status">
          {generation.created > 0
            ? `Generated ${generation.created} meal${
                generation.created === 1 ? '' : 's'
              } for ${formatMonthDay(fromISODate(generation.startDate))} – ${formatMonthDay(
                fromISODate(generation.endDate),
              )}.`
            : 'No meals were generated — the range is already full or has no matching recipes.'}
          {generation.skipped > 0
            ? ` ${generation.skipped} slot${
                generation.skipped === 1 ? ' was' : 's were'
              } left unchanged.`
            : ''}
        </p>
      )}

      <div className="week-toolbar">
        <button
          type="button"
          className="icon-button"
          aria-label="Previous week"
          onClick={() => setWeekOffset((offset) => offset - 1)}
        >
          <IconChevronLeft />
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label="Next week"
          onClick={() => setWeekOffset((offset) => offset + 1)}
        >
          <IconChevronRight />
        </button>
        <div className="week-range">
          <strong>{formatWeekRange(weekStart)}</strong>
          <span>{offsetLabel}</span>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setWeekOffset(0)}
          disabled={weekOffset === 0}
        >
          Today
        </button>
        {loading && <span className="field-hint">Loading…</span>}
      </div>

      <p className="week-hint">
        Drag a meal card onto another slot · × removes it
      </p>

      <section className="card week-scroll" aria-label="Weekly meal plan">
        <div className="week-grid">
          <div className="week-day-head" aria-hidden="true" />
          {days.map((date, index) => (
            <div
              key={date.toISOString()}
              className={`week-day-head${isSameDay(date, today) ? ' today' : ''}`}
            >
              <span className="dow">{DAY_SHORT[index]}</span>
              <span className="dom">{date.getDate()}</span>
            </div>
          ))}

          {mealSlots.map((slot) => {
            const SlotIcon = slotIcons[slot.id]
            return (
              <Fragment key={slot.id}>
                <div className="meal-row-label">
                  <SlotIcon size={15} />
                  {slot.label}
                </div>
                {days.map((date) => {
                  const dateISO = toISODate(date)
                  const entry = entryFor(dateISO, slot.id)
                  const recipe = entry ? recipeById.get(entry.recipeId) : null
                  const cellKey = slotKey(dateISO, slot.id)

                  return (
                    <div
                      className={`week-cell${dropKey === cellKey ? ' drop-target' : ''}`}
                      key={`${slot.id}-${dateISO}`}
                      data-slot-key={cellKey}
                    >
                      <div
                        className={`slot-meal${recipe ? '' : ' empty'}`}
                        onPointerDown={
                          recipe
                            ? (event) =>
                                handlePointerDown(event, dateISO, slot.id, recipe.id)
                            : undefined
                        }
                        onPointerMove={recipe ? handlePointerMove : undefined}
                        onPointerUp={recipe ? handlePointerUp : undefined}
                        onPointerCancel={recipe ? finishPointerDrag : undefined}
                      >
                        {recipe && (
                          <div className="slot-meal-top">
                            <span className="slot-grip" aria-hidden="true" title="Drag to move">
                              ⠿
                            </span>
                            <button
                              type="button"
                              className="slot-remove"
                              title="Remove meal"
                              aria-label={`Remove ${slot.label} on ${formatMonthDay(date)}`}
                              onClick={(event) => {
                                event.stopPropagation()
                                handleRemoveMeal(dateISO, slot.id)
                              }}
                            >
                              <IconClose size={13} />
                            </button>
                          </div>
                        )}
                        <select
                          className={`slot-select${recipe ? ' filled' : ''}`}
                          value={entry?.recipeId ?? ''}
                          onChange={(event) =>
                            handleChange(dateISO, slot.id, event.target.value)
                          }
                          aria-label={`${slot.label} on ${formatMonthDay(date)}`}
                        >
                          <option value="">+ Add {slot.label.toLowerCase()}</option>
                          {recipes.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.name}
                            </option>
                          ))}
                        </select>
                        {recipe && (
                          <span className="slot-meta">
                            {recipe.isOutside
                              ? 'Eating out'
                              : `${recipe.minutes} min · ${recipe.servings} servings`}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </Fragment>
            )
          })}
        </div>
      </section>

      {dragGhost &&
        createPortal(
          <div
            className="slot-drag-ghost"
            style={{ left: `${dragGhost.x + 14}px`, top: `${dragGhost.y + 14}px` }}
          >
            {recipeById.get(dragGhost.recipeId)?.name ?? 'Meal'}
          </div>,
          document.body,
        )}

      {generatorOpen && (
        <ScheduleGenerator
          onClose={() => setGeneratorOpen(false)}
          onGenerate={handleGenerate}
        />
      )}

      <div className="print-only">
        <header className="print-header">
          <h1>Meal schedule — {formatWeekRange(weekStart)}</h1>
          <p>Printed {printedOn}</p>
        </header>
        <table className="print-table">
          <thead>
            <tr>
              <th scope="col">Meal</th>
              {days.map((date, index) => (
                <th scope="col" key={date.toISOString()}>
                  {DAY_SHORT[index]}
                  <br />
                  {formatMonthDay(date)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mealSlots.map((slot) => (
              <tr key={slot.id}>
                <th scope="row">{slot.label}</th>
                {days.map((date) => {
                  const dateISO = toISODate(date)
                  const entry = entries.find(
                    (item) => item.date === dateISO && item.mealType === slot.id,
                  )
                  const recipe = entry ? recipeById.get(entry.recipeId) : null
                  return <td key={`${slot.id}-${dateISO}`}>{recipe ? recipe.name : '—'}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="print-footer">Meal Organizer · {formatWeekRange(weekStart)}</p>
      </div>
    </div>
  )
}
