import { useState } from 'react'
import Modal from '../components/Modal.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { IconCheck, IconPlus, IconPrinter, IconSparkles, IconTrash } from '../components/icons.jsx'
import { aisleOptions } from '../data/constants.js'
import { useData } from '../context/dataContext.js'
import { formatWeekRange, fromISODate } from '../utils/date.js'

const blankItem = { name: '', qty: '1', aisle: 'Other' }
const printedOn = new Date().toLocaleDateString()

function ShoppingItemForm({ onSubmit }) {
  const [form, setForm] = useState(blankItem)
  const [busy, setBusy] = useState(false)

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    try {
      await onSubmit(form)
    } catch {
      // The API error is shown in the app shell.
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="itemName">Item</label>
          <input
            id="itemName"
            value={form.name}
            onChange={update('name')}
            placeholder="Baby spinach"
            required
            autoFocus
          />
        </div>
        <div className="field">
          <label htmlFor="itemQty">Quantity</label>
          <input
            id="itemQty"
            value={form.qty}
            onChange={update('qty')}
            placeholder="200 g"
          />
        </div>
        <div className="field">
          <label htmlFor="itemAisle">Aisle</label>
          <select id="itemAisle" value={form.aisle} onChange={update('aisle')}>
            {aisleOptions.map((aisle) => (
              <option key={aisle} value={aisle}>
                {aisle}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-footer">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Adding…' : 'Add to list'}
        </button>
      </div>
    </form>
  )
}

export default function ShoppingList() {
  const {
    shoppingItems: items,
    loading,
    addShoppingItem,
    toggleShoppingItem,
    deleteShoppingItem,
    clearCheckedItems,
    generateShoppingList,
  } = useData()
  const [creating, setCreating] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [generation, setGeneration] = useState(null)

  const toggleItem = async (item) => {
    try {
      await toggleShoppingItem(item.id, !item.checked)
    } catch {
      // The API error is shown in the app shell.
    }
  }

  const removeItem = async (item) => {
    try {
      await deleteShoppingItem(item.id)
    } catch {
      // The API error is shown in the app shell.
    }
  }

  const handleClearChecked = async () => {
    try {
      await clearCheckedItems()
    } catch {
      // The API error is shown in the app shell.
    }
  }

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const result = await generateShoppingList()
      setGeneration(result)
    } catch {
      // The API error is shown in the app shell.
    } finally {
      setGenerating(false)
    }
  }

  const done = items.filter((item) => item.checked).length
  const remaining = items.length - done
  const progress = items.length ? Math.round((done / items.length) * 100) : 0

  if (loading) {
    return (
      <div className="page">
        <p className="muted">Loading shopping list…</p>
      </div>
    )
  }

  return (
    <div className="page">
      <PageHeader
        title="Shopping list"
        subtitle="Calculated from next week's meals minus what's already in stock."
        actions={
          <>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleGenerate}
              disabled={generating}
            >
              <IconSparkles size={16} />
              {generating ? 'Calculating…' : 'Generate from schedule'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setCreating(true)}>
              <IconPlus size={16} />
              Add item
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
              <IconPrinter size={16} />
              Print
            </button>
          </>
        }
      />

      {generation && (
        <p className="notice notice-inline" role="status">
          {generation.mealsCounted === 0
            ? 'No meals are planned for next week yet — add meals to the meal schedule, then generate again.'
            : `Generated from ${generation.mealsCounted} planned meals for ${formatWeekRange(
                fromISODate(generation.weekStart),
              )}. Manual items were kept.`}
        </p>
      )}

      <div className="shopping-grid">
        <section className="card" aria-label="Shopping items">
          <div className="card-header">
            <h2 className="card-title">To buy</h2>
            <span className="badge">{remaining} remaining</span>
          </div>
          {items.length > 0 ? (
            <div className="list">
              {items.map((item) => (
                <div
                  className={`list-row shopping-item${item.checked ? ' done' : ''}`}
                  key={item.id}
                >
                  <button
                    type="button"
                    className={`check${item.checked ? ' done' : ''}`}
                    onClick={() => toggleItem(item)}
                    aria-pressed={item.checked}
                    aria-label={`Mark ${item.name} as ${item.checked ? 'not bought' : 'bought'}`}
                  >
                    {item.checked && <IconCheck size={12} />}
                  </button>
                  <div className="list-main">
                    <span className="list-title">{item.name}</span>
                    <span className="list-sub">{item.aisle}</span>
                  </div>
                  {item.source === 'auto' && <span className="badge">Auto</span>}
                  <span className="shopping-qty">{item.qty}</span>
                  <button
                    type="button"
                    className="icon-button icon-button-sm"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeItem(item)}
                  >
                    <IconTrash size={14} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty">
              <strong>Your list is empty</strong>
              <span>Generate from next week&apos;s plan, or add items yourself.</span>
            </div>
          )}
        </section>

        <aside className="card" aria-label="Shopping summary">
          <div className="card-header">
            <h2 className="card-title">Summary</h2>
          </div>
          <div className="card-body stack-sm">
            <span className="summary-value">{remaining}</span>
            <span className="list-sub">items left to pick up</span>
            <div className="progress">
              <span style={{ width: `${progress}%` }} />
            </div>
            <div className="summary-row">
              <span>Checked off</span>
              <strong>{done}</strong>
            </div>
            <div className="summary-row">
              <span>Total items</span>
              <strong>{items.length}</strong>
            </div>
            {generation && (
              <>
                <div className="summary-row">
                  <span>Next week</span>
                  <strong>{formatWeekRange(fromISODate(generation.weekStart))}</strong>
                </div>
                <div className="summary-row">
                  <span>Meals counted</span>
                  <strong>{generation.mealsCounted}</strong>
                </div>
                <div className="summary-row">
                  <span>Auto items</span>
                  <strong>{items.filter((item) => item.source === 'auto').length}</strong>
                </div>
              </>
            )}
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleClearChecked}
              disabled={done === 0}
            >
              Clear checked items
            </button>
          </div>
        </aside>
      </div>

      {creating && (
        <Modal title="Add shopping item" onClose={() => setCreating(false)}>
          <ShoppingItemForm
            onSubmit={async (payload) => {
              await addShoppingItem(payload)
              setCreating(false)
            }}
          />
        </Modal>
      )}

      <div className="print-only">
        <header className="print-header">
          <h1>Shopping list</h1>
          <p>
            {remaining} item{remaining === 1 ? '' : 's'} to buy
            {generation
              ? ` · from ${formatWeekRange(fromISODate(generation.weekStart))}`
              : ''}
            {' · printed '}
            {printedOn}
          </p>
        </header>
        {items.length > 0 ? (
          <table className="print-table">
            <thead>
              <tr>
                <th scope="col" className="print-check-col">
                  <span className="sr-only">Bought</span>
                </th>
                <th scope="col">Item</th>
                <th scope="col">Aisle</th>
                <th scope="col">Qty</th>
              </tr>
            </thead>
            <tbody>
              {[...items]
                .sort(
                  (a, b) =>
                    a.aisle.localeCompare(b.aisle) || a.name.localeCompare(b.name),
                )
                .map((item) => (
                  <tr key={item.id}>
                    <td className="print-check-col">
                      <span className={`print-check${item.checked ? ' checked' : ''}`}>
                        {item.checked ? '✓' : ''}
                      </span>
                    </td>
                    <td>
                      {item.name}
                      {item.source === 'auto' ? ' (auto)' : ''}
                    </td>
                    <td>{item.aisle}</td>
                    <td>{item.qty}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        ) : (
          <p>Nothing to buy.</p>
        )}
        <p className="print-footer">Meal Organizer · shopping list</p>
      </div>
    </div>
  )
}
