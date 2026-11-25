import { useState } from 'react'
import Modal from './Modal.jsx'
import { mealTypeOptions, scheduleCriteria } from '../data/constants.js'
import {
  addDays,
  formatMonthDay,
  fromISODate,
  startOfWeek,
  toISODate,
} from '../utils/date.js'

const nextWeekStart = addDays(startOfWeek(), 7)

export default function ScheduleGenerator({ onClose, onGenerate }) {
  const [startDate, setStartDate] = useState(toISODate(nextWeekStart))
  const [endDate, setEndDate] = useState(toISODate(addDays(nextWeekStart, 6)))
  const [criteria, setCriteria] = useState(['balanced'])
  const [mealTypes, setMealTypes] = useState(['breakfast', 'lunch', 'dinner'])
  const [overwrite, setOverwrite] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const validRange = Boolean(startDate && endDate && startDate <= endDate)
  const canGenerate = validRange && mealTypes.length > 0 && !busy

  const dayCount = validRange
    ? Math.round(
        (new Date(`${endDate}T00:00:00`) - new Date(`${startDate}T00:00:00`)) / 86400000,
      ) + 1
    : 0

  const toggleIn = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((item) => item !== value) : [...list, value])
  }

  const applyRange = (start, days) => {
    setStartDate(toISODate(start))
    setEndDate(toISODate(addDays(start, days - 1)))
  }

  const submit = async (event) => {
    event.preventDefault()
    if (!canGenerate) return

    setBusy(true)
    setError(null)
    try {
      await onGenerate({ startDate, endDate, criteria, mealTypes, overwrite })
      onClose()
    } catch (err) {
      setError(err.message ?? 'Could not generate the schedule')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title="Generate schedule" onClose={onClose}>
      <form onSubmit={submit}>
        <div className="form-grid">
          <div className="field field-span-2">
            <span className="field-label">Quick ranges</span>
            <div className="chip-row">
              <button
                type="button"
                className="chip"
                onClick={() => applyRange(startOfWeek(), 7)}
              >
                This week
              </button>
              <button
                type="button"
                className="chip"
                onClick={() => applyRange(nextWeekStart, 7)}
              >
                Next week
              </button>
              <button
                type="button"
                className="chip"
                onClick={() => applyRange(nextWeekStart, 14)}
              >
                Next 2 weeks
              </button>
            </div>
          </div>

          <div className="field">
            <label htmlFor="genStart">Start date</label>
            <input
              id="genStart"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="genEnd">End date</label>
            <input
              id="genEnd"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              required
            />
          </div>

          <span className="field-hint field-span-2">
            {validRange
              ? `${formatMonthDay(fromISODate(startDate))} – ${formatMonthDay(
                  fromISODate(endDate),
                )} · ${dayCount} day${dayCount === 1 ? '' : 's'}`
              : 'End date must be on or after the start date.'}
          </span>

          <div className="field field-span-2">
            <span className="field-label">Meals to fill</span>
            <div className="chip-row">
              {mealTypeOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`chip${mealTypes.includes(option.id) ? ' active' : ''}`}
                  aria-pressed={mealTypes.includes(option.id)}
                  onClick={() => toggleIn(mealTypes, setMealTypes, option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field field-span-2">
            <span className="field-label">Criteria</span>
            <div className="chip-row">
              {scheduleCriteria.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`chip${criteria.includes(option.id) ? ' active' : ''}`}
                  aria-pressed={criteria.includes(option.id)}
                  onClick={() => toggleIn(criteria, setCriteria, option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <span className="field-hint">
              Multiple criteria are combined. &ldquo;Balanced&rdquo; means no restriction.
            </span>
          </div>

          <label className="check-field field-span-2">
            <input
              type="checkbox"
              checked={overwrite}
              onChange={(event) => setOverwrite(event.target.checked)}
            />
            <span>
              <strong>Overwrite existing meals</strong>
              <span className="field-hint">
                Leave off to fill only the empty slots in this range.
              </span>
            </span>
          </label>

          {!validRange && (
            <p className="field-error field-span-2" role="alert">
              End date must be on or after the start date.
            </p>
          )}
          {mealTypes.length === 0 && (
            <p className="field-error field-span-2" role="alert">
              Choose at least one meal to fill.
            </p>
          )}
          {error && (
            <p className="field-error field-span-2" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="form-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={!canGenerate}>
            {busy ? 'Generating…' : 'Generate'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
