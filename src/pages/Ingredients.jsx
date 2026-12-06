import { useState } from 'react'
import EmojiPicker from '../components/EmojiPicker.jsx'
import Modal from '../components/Modal.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { IconEdit, IconPlus, IconTrash } from '../components/icons.jsx'
import { ingredientCategories } from '../data/constants.js'
import { useData } from '../context/dataContext.js'

const statusMap = {
  ok: { label: 'In stock', className: 'badge-success' },
  low: { label: 'Low stock', className: 'badge-warning' },
  out: { label: 'Out of stock', className: 'badge-danger' },
}

const filterCategories = ['All', ...ingredientCategories]

const blankIngredient = {
  name: '',
  category: 'Pantry',
  emoji: '🥫',
  stock: 0,
  unit: 'pcs',
  lowAt: 1,
  note: '',
}

function IngredientForm({ initial, onSubmit, onDelete }) {
  const [form, setForm] = useState(() =>
    initial
      ? {
          name: initial.name,
          category: initial.category,
          emoji: initial.emoji,
          stock: initial.stock,
          unit: initial.unit,
          lowAt: initial.lowAt,
          note: initial.note ?? '',
        }
      : blankIngredient,
  )
  const [busy, setBusy] = useState(false)

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    try {
      await onSubmit({
        ...form,
        stock: Number(form.stock),
        lowAt: Number(form.lowAt),
      })
    } catch {
      // The API error is shown in the app shell.
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!window.confirm(`Delete "${form.name}" from your pantry?`)) return
    setBusy(true)
    try {
      await onDelete()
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
          <label htmlFor="ingredientName">Name</label>
          <input
            id="ingredientName"
            value={form.name}
            onChange={update('name')}
            placeholder="Olive oil"
            required
            autoFocus
          />
        </div>
        <div className="field">
          <label htmlFor="ingredientCategory">Category</label>
          <select
            id="ingredientCategory"
            value={form.category}
            onChange={update('category')}
          >
            {ingredientCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="ingredientEmoji">Emoji</label>
          <EmojiPicker
            id="ingredientEmoji"
            value={form.emoji}
            onChange={(emoji) => setForm((current) => ({ ...current, emoji }))}
          />
        </div>
        <div className="field">
          <label htmlFor="ingredientStock">Stock</label>
          <input
            id="ingredientStock"
            type="number"
            min="0"
            step="0.01"
            value={form.stock}
            onChange={update('stock')}
          />
        </div>
        <div className="field">
          <label htmlFor="ingredientUnit">Unit</label>
          <input
            id="ingredientUnit"
            value={form.unit}
            onChange={update('unit')}
            placeholder="g, kg, pcs"
          />
        </div>
        <div className="field">
          <label htmlFor="ingredientLowAt">Low stock threshold</label>
          <input
            id="ingredientLowAt"
            type="number"
            min="0"
            step="0.01"
            value={form.lowAt}
            onChange={update('lowAt')}
          />
          <span className="field-hint">Flagged as low at or below this amount</span>
        </div>
        <div className="field field-span-2">
          <label htmlFor="ingredientNote">Note</label>
          <textarea
            id="ingredientNote"
            rows="2"
            value={form.note}
            onChange={update('note')}
            placeholder="Storage tips, brand, opened date…"
            maxLength={300}
          />
          <span className="field-hint">Optional — shown under the ingredient name</span>
        </div>
      </div>

      <div className="form-footer">
        {onDelete && (
          <button type="button" className="btn btn-danger" onClick={remove} disabled={busy}>
            <IconTrash size={15} />
            Delete
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save ingredient'}
        </button>
      </div>
    </form>
  )
}

export default function Ingredients() {
  const { ingredients, loading, addIngredient, updateIngredient, deleteIngredient } = useData()
  const [activeCategory, setActiveCategory] = useState('All')
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState(null)

  const rows =
    activeCategory === 'All'
      ? ingredients
      : ingredients.filter((item) => item.category === activeCategory)

  const closeEditor = () => {
    setCreating(false)
    setEditing(null)
  }

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}" from your pantry?`)) return
    try {
      await deleteIngredient(item.id)
    } catch {
      // The API error is shown in the app shell.
    }
  }

  if (loading) {
    return (
      <div className="page">
        <p className="muted">Loading ingredients…</p>
      </div>
    )
  }

  return (
    <div className="page">
      <PageHeader
        title="Ingredients"
        subtitle="Track what's in the pantry and keep stock levels up to date."
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
            <IconPlus size={16} />
            Add ingredient
          </button>
        }
      />

      <div className="chip-row">
        {filterCategories.map((category) => (
          <button
            key={category}
            type="button"
            className={`chip${activeCategory === category ? ' active' : ''}`}
            onClick={() => setActiveCategory(category)}
            aria-pressed={activeCategory === category}
          >
            {category}
          </button>
        ))}
      </div>

      <section className="card table-wrap" aria-label="Ingredient stock">
        {rows.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Ingredient</th>
                <th scope="col">Category</th>
                <th scope="col">In stock</th>
                <th scope="col">Status</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => {
                const status = statusMap[item.status] ?? statusMap.ok
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="cell-name">
                        <span className="food-dot" aria-hidden="true">
                          {item.emoji}
                        </span>
                        <span className="cell-text">
                          <span>{item.name}</span>
                          {item.note && <span className="cell-note">{item.note}</span>}
                        </span>
                      </div>
                    </td>
                    <td className="muted">{item.category}</td>
                    <td>
                      {item.stock} {item.unit}
                    </td>
                    <td>
                      <span className={`badge ${status.className}`}>{status.label}</span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-button icon-button-sm"
                          aria-label={`Edit ${item.name}`}
                          onClick={() => setEditing(item)}
                        >
                          <IconEdit size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-button icon-button-sm"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => handleDelete(item)}
                        >
                          <IconTrash size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : (
          <div className="empty">
            <strong>No ingredients in this category</strong>
            <span>Add one to start tracking stock.</span>
          </div>
        )}
      </section>

      {creating && (
        <Modal title="Add ingredient" onClose={closeEditor}>
          <IngredientForm
            onSubmit={async (payload) => {
              await addIngredient(payload)
              closeEditor()
            }}
          />
        </Modal>
      )}

      {editing && (
        <Modal title="Edit ingredient" onClose={closeEditor}>
          <IngredientForm
            initial={editing}
            onSubmit={async (payload) => {
              await updateIngredient(editing.id, payload)
              closeEditor()
            }}
            onDelete={async () => {
              await deleteIngredient(editing.id)
              closeEditor()
            }}
          />
        </Modal>
      )}
    </div>
  )
}
