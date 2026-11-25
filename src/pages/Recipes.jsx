import { useState } from 'react'
import EmojiPicker from '../components/EmojiPicker.jsx'
import Modal from '../components/Modal.jsx'
import PageHeader from '../components/PageHeader.jsx'
import {
  IconClock,
  IconEdit,
  IconPlus,
  IconSearch,
  IconTrash,
  IconUsers,
} from '../components/icons.jsx'
import {
  categories,
  categoryLabels,
  describeRecipeNotes,
  describeRecipeProcessing,
  mealTypeOptions,
  processingMethods,
} from '../data/constants.js'
import { useData } from '../context/dataContext.js'

const blankRecipe = {
  name: '',
  mealTypes: ['dinner'],
  isOutside: false,
  emoji: '🍽️',
  minutes: 30,
  servings: 2,
  tags: '',
  ingredients: [],
}

function RecipeForm({ initial, onSubmit, onDelete }) {
  const [form, setForm] = useState(() =>
    initial
      ? {
          ...initial,
          mealTypes: initial.mealTypes ?? [],
          isOutside: Boolean(initial.isOutside),
          tags: (initial.tags ?? []).join(', '),
          ingredients: (initial.ingredients ?? []).map((item) => ({
            name: item.name,
            quantity: String(item.quantity),
            unit: item.unit ?? '',
            method: item.method ?? 'no-cook',
            minutes: String(item.minutes ?? 0),
            note: item.note ?? '',
          })),
        }
      : blankRecipe,
  )
  const [busy, setBusy] = useState(false)

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }))

  const toggleMealType = (type) => {
    setForm((current) => ({
      ...current,
      mealTypes: current.mealTypes.includes(type)
        ? current.mealTypes.filter((item) => item !== type)
        : [...current.mealTypes, type],
    }))
  }

  const updateIngredient = (index, field) => (event) => {
    const { value } = event.target
    setForm((current) => ({
      ...current,
      ingredients: current.ingredients.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    }))
  }

  const addIngredientRow = () => {
    setForm((current) => ({
      ...current,
      ingredients: [
        ...current.ingredients,
        { name: '', quantity: '1', unit: '', method: 'no-cook', minutes: '0', note: '' },
      ],
    }))
  }

  const removeIngredientRow = (index) => {
    setForm((current) => ({
      ...current,
      ingredients: current.ingredients.filter((_, itemIndex) => itemIndex !== index),
    }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    try {
      await onSubmit({
        ...form,
        minutes: Number(form.minutes),
        servings: Number(form.servings),
        ingredients: form.ingredients
          .filter((item) => item.name.trim() && Number(item.quantity) > 0)
          .map((item) => ({
            name: item.name.trim(),
            quantity: Number(item.quantity),
            unit: item.unit.trim(),
            method: item.method,
            minutes: Number(item.minutes) || 0,
            note: item.note.trim(),
          })),
      })
    } catch {
      // The API error is shown in the app shell.
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!window.confirm(`Delete "${form.name}"?`)) return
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
          <label htmlFor="recipeName">Name</label>
          <input
            id="recipeName"
            value={form.name}
            onChange={update('name')}
            placeholder="Lemon herb chicken"
            required
            autoFocus
          />
        </div>
        <div className="field field-span-2">
          <span className="field-label">Meal types</span>
          <div className="chip-row">
            {mealTypeOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`chip${form.mealTypes.includes(option.id) ? ' active' : ''}`}
                aria-pressed={form.mealTypes.includes(option.id)}
                onClick={() => toggleMealType(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <span className="field-hint">
            Pick one or more — leave all off for an any-time recipe.
          </span>
        </div>
        <div className="field">
          <label htmlFor="recipeEmoji">Emoji</label>
          <EmojiPicker
            id="recipeEmoji"
            value={form.emoji}
            hintId="recipeEmojiHint"
            onChange={(emoji) => setForm((current) => ({ ...current, emoji }))}
          />
          <span id="recipeEmojiHint" className="field-hint">
            Shown on the recipe card
          </span>
        </div>
        <div className="field">
          <label htmlFor="recipeMinutes">Minutes</label>
          <input
            id="recipeMinutes"
            type="number"
            min="1"
            value={form.minutes}
            onChange={update('minutes')}
          />
        </div>
        <div className="field">
          <label htmlFor="recipeServings">Servings</label>
          <input
            id="recipeServings"
            type="number"
            min="1"
            value={form.servings}
            onChange={update('servings')}
          />
        </div>
        <div className="field">
          <label htmlFor="recipeTags">Tags</label>
          <input
            id="recipeTags"
            value={form.tags}
            onChange={update('tags')}
            placeholder="Vegetarian, Quick"
          />
          <span className="field-hint">Comma separated</span>
        </div>

        <div className="field field-span-2">
          <span className="field-label">Ingredients</span>
          {form.ingredients.length > 0 ? (
            <div className="ingredient-rows">
              {form.ingredients.map((ingredient, index) => (
                <div className="ingredient-row" key={index}>
                  <input
                    className="ing-name"
                    value={ingredient.name}
                    onChange={updateIngredient(index, 'name')}
                    placeholder="Ingredient"
                    aria-label={`Ingredient ${index + 1} name`}
                  />
                  <input
                    className="ing-qty"
                    type="number"
                    min="0"
                    step="0.01"
                    value={ingredient.quantity}
                    onChange={updateIngredient(index, 'quantity')}
                    placeholder="Qty"
                    aria-label={`Ingredient ${index + 1} quantity`}
                  />
                  <input
                    className="ing-unit"
                    value={ingredient.unit}
                    onChange={updateIngredient(index, 'unit')}
                    placeholder="Unit"
                    aria-label={`Ingredient ${index + 1} unit`}
                  />
                  <button
                    type="button"
                    className="icon-button icon-button-sm ing-remove"
                    aria-label={`Remove ingredient ${index + 1}`}
                    onClick={() => removeIngredientRow(index)}
                  >
                    <IconTrash size={14} />
                  </button>
                  <select
                    className="ing-method"
                    value={ingredient.method}
                    onChange={updateIngredient(index, 'method')}
                    aria-label={`Ingredient ${index + 1} processing method`}
                  >
                    {processingMethods.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <div className="ing-minutes">
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={ingredient.minutes}
                      onChange={updateIngredient(index, 'minutes')}
                      aria-label={`Ingredient ${index + 1} processing minutes`}
                    />
                    <span>min</span>
                  </div>
                  <input
                    className="ing-note"
                    value={ingredient.note}
                    onChange={updateIngredient(index, 'note')}
                    placeholder="Processing note (e.g. preheat to 200°C)"
                    aria-label={`Ingredient ${index + 1} processing note`}
                  />
                </div>
              ))}
            </div>
          ) : (
            <span className="field-hint">No ingredients yet.</span>
          )}
          <div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={addIngredientRow}>
              <IconPlus size={14} />
              Add ingredient
            </button>
          </div>
          <span className="field-hint">
            Processing sets how each ingredient is cooked (oven, steam…) in minutes.
          </span>
          <span className="field-hint">
            Names and units are matched against the pantry for shopping-list stock.
          </span>
        </div>

        <label className="check-field field-span-2">
          <input
            type="checkbox"
            checked={form.isOutside}
            onChange={(event) =>
              setForm((current) => ({ ...current, isOutside: event.target.checked }))
            }
          />
          <span>
            <strong>Outside meal</strong>
            <span className="field-hint">
              Use this for meals eaten out instead of cooked at home.
            </span>
          </span>
        </label>
      </div>

      <div className="form-footer">
        {onDelete && (
          <button type="button" className="btn btn-danger" onClick={remove} disabled={busy}>
            <IconTrash size={15} />
            Delete
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save recipe'}
        </button>
      </div>
    </form>
  )
}

function ProcessingBadge({ recipe }) {
  const summary = describeRecipeProcessing(recipe)
  return summary ? <span className="badge">{summary}</span> : null
}

function RecipeNotes({ recipe }) {
  const notes = describeRecipeNotes(recipe)
  return notes ? <p className="recipe-note">Note: {notes}</p> : null
}

export default function Recipes() {
  const { recipes, loading, addRecipe, updateRecipe, deleteRecipe } = useData()
  const [activeCategory, setActiveCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState(null)

  const search = query.trim().toLowerCase()
  const filtered = recipes.filter((recipe) => {
    const matchesCategory =
      activeCategory === 'all' ||
      (activeCategory === 'outside'
        ? recipe.isOutside
        : recipe.mealTypes.includes(activeCategory))
    const matchesQuery =
      !search ||
      recipe.name.toLowerCase().includes(search) ||
      recipe.tags.some((tag) => tag.toLowerCase().includes(search))
    return matchesCategory && matchesQuery
  })

  const closeEditor = () => {
    setCreating(false)
    setEditing(null)
  }

  const handleDelete = async (recipe) => {
    if (!window.confirm(`Delete "${recipe.name}"?`)) return
    try {
      await deleteRecipe(recipe.id)
    } catch {
      // The API error is shown in the app shell.
    }
  }

  if (loading) {
    return (
      <div className="page">
        <p className="muted">Loading recipes…</p>
      </div>
    )
  }

  return (
    <div className="page">
      <PageHeader
        title="Recipes"
        subtitle="Your library, organised by breakfast, lunch, dinner and everything in between."
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
            <IconPlus size={16} />
            New recipe
          </button>
        }
      />

      <div className="toolbar">
        <label className="search">
          <IconSearch size={16} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name or tag…"
            aria-label="Search recipes"
          />
        </label>
        <span className="field-hint">
          {filtered.length} of {recipes.length} recipes
        </span>
      </div>

      <div className="chip-row">
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={`chip${activeCategory === category.id ? ' active' : ''}`}
            onClick={() => setActiveCategory(category.id)}
            aria-pressed={activeCategory === category.id}
          >
            {category.label}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <section className="recipe-grid" aria-label="Recipe list">
          {filtered.map((recipe) => (
            <article className="card recipe-card" key={recipe.id}>
              <div className="recipe-thumb" aria-hidden="true">
                {recipe.emoji}
              </div>
              <div className="recipe-body">
                <div className="recipe-title-row">
                  <h2 className="recipe-title">{recipe.name}</h2>
                  {recipe.isOutside && <span className="badge badge-warning">Outside</span>}
                </div>
                <div className="recipe-meta">
                  {recipe.isOutside ? (
                    <span className="meta-item">
                      <IconUsers size={13} />
                      No cooking
                    </span>
                  ) : (
                    <>
                      <span className="meta-item">
                        <IconClock size={13} />
                        {recipe.minutes} min
                      </span>
                      <span className="meta-item">
                        <IconUsers size={13} />
                        {recipe.servings} servings
                      </span>
                    </>
                  )}
                </div>
                <div className="tag-row">
                  {!recipe.isOutside && recipe.mealTypes.length === 0 && (
                    <span className="badge">Any time</span>
                  )}
                  {recipe.mealTypes.map((type) => (
                    <span className="badge" key={type}>
                      {categoryLabels[type]}
                    </span>
                  ))}
                  <ProcessingBadge recipe={recipe} />
                  {recipe.tags.map((tag) => (
                    <span className="badge" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
                <RecipeNotes recipe={recipe} />
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setEditing(recipe)}
                  >
                    <IconEdit size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="icon-button icon-button-sm"
                    aria-label={`Delete ${recipe.name}`}
                    onClick={() => handleDelete(recipe)}
                  >
                    <IconTrash size={15} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <div className="card empty">
          <strong>No recipes match that search</strong>
          <span>Try a different category or clear the search field.</span>
        </div>
      )}

      {creating && (
        <Modal title="New recipe" onClose={closeEditor}>
          <RecipeForm
            onSubmit={async (payload) => {
              await addRecipe(payload)
              closeEditor()
            }}
          />
        </Modal>
      )}

      {editing && (
        <Modal title="Edit recipe" onClose={closeEditor}>
          <RecipeForm
            initial={editing}
            onSubmit={async (payload) => {
              await updateRecipe(editing.id, payload)
              closeEditor()
            }}
            onDelete={async () => {
              await deleteRecipe(editing.id)
              closeEditor()
            }}
          />
        </Modal>
      )}
    </div>
  )
}
