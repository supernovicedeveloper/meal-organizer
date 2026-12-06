import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { JSONFilePreset } from 'lowdb/node'
import {
  seedIngredients,
  seedMealPlan,
  seedProfile,
  seedRecipes,
  seedShoppingItems,
} from './seed.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataFile = process.env.DB_FILE
  ? path.resolve(process.env.DB_FILE)
  : path.join(__dirname, 'data', 'db.json')
fs.mkdirSync(path.dirname(dataFile), { recursive: true })

const db = await JSONFilePreset(dataFile, {
  recipes: seedRecipes,
  ingredients: seedIngredients,
  shoppingItems: seedShoppingItems,
  mealPlan: seedMealPlan(),
  profile: seedProfile,
})

const app = express()
const PORT = Number(process.env.PORT) || 3001
const MEAL_TYPES = ['breakfast', 'lunch', 'dinner']
const PROCESSING_METHODS = [
  'no-cook',
  'stove',
  'oven',
  'steam',
  'air-fryer',
  'slow-cooker',
  'other',
]
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

app.use(express.json())

// ---------- helpers ----------
const nextId = (items) => items.reduce((max, item) => Math.max(max, item.id), 0) + 1

const stockStatus = (stock, lowAt) => {
  if (stock <= 0) return 'out'
  if (stock <= lowAt) return 'low'
  return 'ok'
}

const withStatus = (item) => ({ ...item, status: stockStatus(item.stock, item.lowAt) })

const asNumber = (value, fallback = 0) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

const asTags = (value) => {
  if (Array.isArray(value)) return value.map((tag) => String(tag).trim()).filter(Boolean)
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)
  }
  return []
}

const asIngredients = (value) => {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => ({
      name: String(item?.name ?? '').trim(),
      quantity: Math.max(0, asNumber(item?.quantity, 0)),
      unit: String(item?.unit ?? '').trim(),
      method: PROCESSING_METHODS.includes(item?.method) ? item.method : 'no-cook',
      minutes: Math.max(0, asNumber(item?.minutes, 0)),
      note: String(item?.note ?? '').trim().slice(0, 300),
    }))
    .filter((item) => item.name && item.quantity > 0)
}

const isISODate = (value) => typeof value === 'string' && ISO_DATE.test(value)

const addDaysISO = (isoDate, amount) => {
  const date = new Date(`${isoDate}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + amount)
  return date.toISOString().slice(0, 10)
}

const weekDates = (weekStart) => new Set(
  Array.from({ length: 7 }, (_, index) => addDaysISO(weekStart, index)),
)

const normalizeMealTypes = (value) => {
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter((type) => MEAL_TYPES.includes(type)))]
}

const toLocalISODate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Monday of the week after the current one, as YYYY-MM-DD. */
const nextWeekStart = () => {
  const now = new Date()
  const mondayOffset = (now.getDay() + 6) % 7
  const monday = new Date(now)
  monday.setDate(now.getDate() - mondayOffset + 7)
  return toLocalISODate(monday)
}

// ---------- migrations ----------
let migrated = false

const seedByName = new Map(seedRecipes.map((recipe) => [recipe.name, recipe]))

db.data.recipes = db.data.recipes.map((recipe) => {
  let next = recipe

  // Older records stored a single `category`; convert them to meal type arrays.
  if (!Array.isArray(next.mealTypes)) {
    const { category, ...rest } = next
    next = {
      ...rest,
      mealTypes: MEAL_TYPES.includes(category) ? [category] : [],
      isOutside: Boolean(next.isOutside),
    }
    migrated = true
  }

  // Older records had no ingredient list; pull it from the matching seed recipe.
  if (!Array.isArray(next.ingredients)) {
    const seedMatch = seedByName.get(next.name)
    next = { ...next, ingredients: seedMatch?.ingredients ?? [] }
    migrated = true
  }

  // Processing moved from the recipe onto each ingredient.
  if ('processing' in next) {
    const { processing: _processing, ...rest } = next
    next = rest
    migrated = true
  }

  // Ensure every ingredient carries a processing method and duration.
  const seedMatch = seedByName.get(next.name)
  const seedIngredientsByName = new Map(
    (seedMatch?.ingredients ?? []).map((item) => [item.name.toLowerCase(), item]),
  )
  const ingredients = next.ingredients.map((item) => {
    const seedItem = seedIngredientsByName.get(String(item.name).toLowerCase())
    const method = PROCESSING_METHODS.includes(item.method)
      ? item.method
      : seedItem && PROCESSING_METHODS.includes(seedItem.method)
        ? seedItem.method
        : 'no-cook'

    return {
      name: item.name,
      quantity: item.quantity,
      unit: item.unit ?? '',
      method,
      minutes: Math.max(0, asNumber(item.minutes, seedItem?.minutes ?? 0)),
      note: String(item.note ?? seedItem?.note ?? '').trim(),
    }
  })

  if (JSON.stringify(ingredients) !== JSON.stringify(next.ingredients)) {
    next = { ...next, ingredients }
    migrated = true
  }

  return next
})

// The special outside-meal recipe must always exist once.
if (!db.data.recipes.some((recipe) => recipe.isOutside)) {
  const outsideSeed = seedRecipes.find((recipe) => recipe.isOutside)
  db.data.recipes.push({ ...outsideSeed, id: nextId(db.data.recipes) })
  migrated = true
}

// Pantry ingredients gained an optional note.
const seedIngredientByName = new Map(
  seedIngredients.map((item) => [item.name.toLowerCase(), item]),
)

db.data.ingredients = db.data.ingredients.map((item) => {
  const seedItem = seedIngredientByName.get(item.name.toLowerCase())
  const next = {
    ...item,
    note: String(item.note ?? seedItem?.note ?? '').trim(),
  }

  if (JSON.stringify(next) !== JSON.stringify(item)) migrated = true
  return next
})

// Items created before generation tracked their origin explicitly.
db.data.shoppingItems = db.data.shoppingItems.map((item) => {
  if (item.source) return item
  migrated = true
  return { ...item, source: 'manual' }
})

if (migrated) await db.write()

// ---------- state ----------
app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

app.get('/api/state', (req, res) => {
  res.json({
    recipes: db.data.recipes,
    ingredients: db.data.ingredients.map(withStatus),
    shoppingItems: db.data.shoppingItems,
    profile: db.data.profile,
  })
})

// ---------- recipes ----------
app.get('/api/recipes', (req, res) => {
  res.json(db.data.recipes)
})

app.post('/api/recipes', async (req, res) => {
  const { name, mealTypes, isOutside, emoji, minutes, servings, tags, ingredients } =
    req.body ?? {}
  if (!name?.trim()) {
    return res.status(400).json({ error: 'Recipe name is required' })
  }

  const recipe = {
    id: nextId(db.data.recipes),
    name: name.trim(),
    mealTypes: normalizeMealTypes(mealTypes),
    isOutside: Boolean(isOutside),
    emoji: emoji || '🍽️',
    minutes: Math.max(0, asNumber(minutes, 30)),
    servings: Math.max(1, asNumber(servings, 2)),
    ingredients: asIngredients(ingredients),
    tags: asTags(tags),
  }

  db.data.recipes.push(recipe)
  await db.write()
  return res.status(201).json(recipe)
})

app.put('/api/recipes/:id', async (req, res) => {
  const id = asNumber(req.params.id, -1)
  const recipe = db.data.recipes.find((item) => item.id === id)
  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' })
  }

  const { name, mealTypes, isOutside, emoji, minutes, servings, tags, ingredients } =
    req.body ?? {}
  if (name !== undefined && !String(name).trim()) {
    return res.status(400).json({ error: 'Recipe name is required' })
  }

  if (name !== undefined) recipe.name = String(name).trim()
  if (mealTypes !== undefined) recipe.mealTypes = normalizeMealTypes(mealTypes)
  if (isOutside !== undefined) recipe.isOutside = Boolean(isOutside)
  if (emoji !== undefined) recipe.emoji = emoji || '🍽️'
  if (minutes !== undefined) recipe.minutes = Math.max(0, asNumber(minutes, recipe.minutes))
  if (servings !== undefined) recipe.servings = Math.max(1, asNumber(servings, recipe.servings))
  if (ingredients !== undefined) recipe.ingredients = asIngredients(ingredients)
  if (tags !== undefined) recipe.tags = asTags(tags)

  await db.write()
  return res.json(recipe)
})

app.delete('/api/recipes/:id', async (req, res) => {
  const id = asNumber(req.params.id, -1)
  const before = db.data.recipes.length
  db.data.recipes = db.data.recipes.filter((item) => item.id !== id)
  if (db.data.recipes.length === before) {
    return res.status(404).json({ error: 'Recipe not found' })
  }

  // Keep the schedule consistent when a recipe is deleted.
  db.data.mealPlan = db.data.mealPlan.filter((entry) => entry.recipeId !== id)

  await db.write()
  return res.status(204).end()
})

// ---------- ingredients ----------
app.get('/api/ingredients', (req, res) => {
  res.json(db.data.ingredients.map(withStatus))
})

app.post('/api/ingredients', async (req, res) => {
  const { name, category, emoji, stock, unit, lowAt, note } = req.body ?? {}
  if (!name?.trim()) {
    return res.status(400).json({ error: 'Ingredient name is required' })
  }

  const ingredient = {
    id: nextId(db.data.ingredients),
    name: name.trim(),
    category: category || 'Other',
    emoji: emoji || '🥫',
    stock: Math.max(0, asNumber(stock, 0)),
    unit: unit || 'pcs',
    lowAt: Math.max(0, asNumber(lowAt, 1)),
    note: String(note ?? '').trim().slice(0, 300),
  }

  db.data.ingredients.push(ingredient)
  await db.write()
  return res.status(201).json(withStatus(ingredient))
})

app.put('/api/ingredients/:id', async (req, res) => {
  const id = asNumber(req.params.id, -1)
  const ingredient = db.data.ingredients.find((item) => item.id === id)
  if (!ingredient) {
    return res.status(404).json({ error: 'Ingredient not found' })
  }

  const { name, category, emoji, stock, unit, lowAt, note } = req.body ?? {}
  if (name !== undefined && !String(name).trim()) {
    return res.status(400).json({ error: 'Ingredient name is required' })
  }

  if (name !== undefined) ingredient.name = String(name).trim()
  if (category !== undefined) ingredient.category = category
  if (emoji !== undefined) ingredient.emoji = emoji || '🥫'
  if (stock !== undefined) ingredient.stock = Math.max(0, asNumber(stock, ingredient.stock))
  if (unit !== undefined) ingredient.unit = unit || 'pcs'
  if (lowAt !== undefined) ingredient.lowAt = Math.max(0, asNumber(lowAt, ingredient.lowAt))
  if (note !== undefined) ingredient.note = String(note).trim().slice(0, 300)

  await db.write()
  return res.json(withStatus(ingredient))
})

app.delete('/api/ingredients/:id', async (req, res) => {
  const id = asNumber(req.params.id, -1)
  const before = db.data.ingredients.length
  db.data.ingredients = db.data.ingredients.filter((item) => item.id !== id)
  if (db.data.ingredients.length === before) {
    return res.status(404).json({ error: 'Ingredient not found' })
  }

  await db.write()
  return res.status(204).end()
})

// ---------- shopping list ----------
app.get('/api/shopping-items', (req, res) => {
  res.json(db.data.shoppingItems)
})

app.post('/api/shopping-items', async (req, res) => {
  const { name, qty, aisle } = req.body ?? {}
  if (!name?.trim()) {
    return res.status(400).json({ error: 'Item name is required' })
  }

  const item = {
    id: nextId(db.data.shoppingItems),
    name: name.trim(),
    qty: qty?.trim() || '1',
    aisle: aisle || 'Other',
    checked: false,
    source: 'manual',
  }

  db.data.shoppingItems.push(item)
  await db.write()
  return res.status(201).json(item)
})

app.patch('/api/shopping-items/:id', async (req, res) => {
  const id = asNumber(req.params.id, -1)
  const item = db.data.shoppingItems.find((entry) => entry.id === id)
  if (!item) {
    return res.status(404).json({ error: 'Shopping item not found' })
  }

  if (typeof req.body?.checked === 'boolean') item.checked = req.body.checked
  if (typeof req.body?.qty === 'string' && req.body.qty.trim()) item.qty = req.body.qty.trim()

  await db.write()
  return res.json(item)
})

app.delete('/api/shopping-items/:id', async (req, res) => {
  const id = asNumber(req.params.id, -1)
  const before = db.data.shoppingItems.length
  db.data.shoppingItems = db.data.shoppingItems.filter((item) => item.id !== id)
  if (db.data.shoppingItems.length === before) {
    return res.status(404).json({ error: 'Shopping item not found' })
  }

  await db.write()
  return res.status(204).end()
})

app.delete('/api/shopping-items', async (req, res) => {
  if (req.query.checked !== 'true') {
    return res.status(400).json({ error: 'Use ?checked=true to clear checked items' })
  }

  db.data.shoppingItems = db.data.shoppingItems.filter((item) => !item.checked)
  await db.write()
  return res.json({ ok: true })
})

// Rebuild auto-generated items from next week's plan minus pantry stock.
app.post('/api/shopping-list/generate', async (req, res) => {
  const weekStart = nextWeekStart()
  const weekEnd = addDaysISO(weekStart, 6)
  const days = weekDates(weekStart)
  const entries = db.data.mealPlan.filter((entry) => days.has(entry.date))
  const recipeById = new Map(db.data.recipes.map((recipe) => [recipe.id, recipe]))

  const needed = new Map()
  let mealsCounted = 0

  for (const entry of entries) {
    const recipe = recipeById.get(entry.recipeId)
    if (!recipe || recipe.isOutside || !recipe.ingredients?.length) continue
    mealsCounted += 1

    for (const ingredient of recipe.ingredients) {
      const unit = ingredient.unit ?? ''
      const key = `${ingredient.name.toLowerCase()}|${unit.toLowerCase()}`
      const item = needed.get(key) ?? { name: ingredient.name, unit, quantity: 0 }
      item.quantity += Number(ingredient.quantity) || 0
      needed.set(key, item)
    }
  }

  const pantry = new Map(
    db.data.ingredients.map((item) => [
      `${item.name.toLowerCase()}|${item.unit.toLowerCase()}`,
      item,
    ]),
  )

  const autoItems = []
  for (const need of needed.values()) {
    const pantryItem = pantry.get(`${need.name.toLowerCase()}|${need.unit.toLowerCase()}`)
    const stock = Number(pantryItem?.stock) || 0
    const shortage = Math.round((need.quantity - stock) * 100) / 100
    if (shortage <= 0) continue

    autoItems.push({
      name: need.name,
      qty: need.unit ? `${shortage} ${need.unit}` : String(shortage),
      aisle: pantryItem?.category ?? 'Other',
      checked: false,
      source: 'auto',
    })
  }

  autoItems.sort(
    (a, b) => a.aisle.localeCompare(b.aisle) || a.name.localeCompare(b.name),
  )

  const manual = db.data.shoppingItems.filter((item) => item.source !== 'auto')
  let nextItemId = nextId(manual)
  const items = [
    ...manual,
    ...autoItems.map((item) => ({ id: nextItemId++, ...item })),
  ]

  db.data.shoppingItems = items
  await db.write()

  return res.json({ weekStart, weekEnd, mealsCounted, shoppingItems: items })
})

// ---------- meal plan ----------
app.get('/api/meal-plan', (req, res) => {
  const { weekStart } = req.query
  if (!isISODate(weekStart)) {
    return res.status(400).json({ error: 'weekStart must be a YYYY-MM-DD date' })
  }

  const days = weekDates(weekStart)
  return res.json(db.data.mealPlan.filter((entry) => days.has(entry.date)))
})

app.put('/api/meal-plan/:date/:mealType', async (req, res) => {
  const { date, mealType } = req.params
  const recipeId = asNumber(req.body?.recipeId, -1)

  if (!isISODate(date) || !MEAL_TYPES.includes(mealType)) {
    return res.status(400).json({ error: 'Invalid date or meal type' })
  }

  const recipe = db.data.recipes.find((item) => item.id === recipeId)
  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' })
  }

  db.data.mealPlan = db.data.mealPlan.filter(
    (entry) => !(entry.date === date && entry.mealType === mealType),
  )
  const entry = { date, mealType, recipeId }
  db.data.mealPlan.push(entry)

  await db.write()
  return res.json(entry)
})

app.delete('/api/meal-plan/:date/:mealType', async (req, res) => {
  const { date, mealType } = req.params
  if (!isISODate(date) || !MEAL_TYPES.includes(mealType)) {
    return res.status(400).json({ error: 'Invalid date or meal type' })
  }

  const before = db.data.mealPlan.length
  db.data.mealPlan = db.data.mealPlan.filter(
    (entry) => !(entry.date === date && entry.mealType === mealType),
  )

  if (db.data.mealPlan.length === before) {
    return res.status(404).json({ error: 'Meal slot is empty' })
  }

  await db.write()
  return res.status(204).end()
})

// Fill a date range with meals that match the chosen criteria.
app.post('/api/meal-plan/generate', async (req, res) => {
  const { startDate, endDate, criteria = [], mealTypes, overwrite = false } = req.body ?? {}

  if (!isISODate(startDate) || !isISODate(endDate)) {
    return res.status(400).json({ error: 'startDate and endDate must be YYYY-MM-DD' })
  }
  if (startDate > endDate) {
    return res.status(400).json({ error: 'startDate must be on or before endDate' })
  }

  const dayCount =
    Math.round(
      (new Date(`${endDate}T00:00:00Z`) - new Date(`${startDate}T00:00:00Z`)) / 86400000,
    ) + 1

  if (dayCount > 62) {
    return res.status(400).json({ error: 'Date range can be at most 62 days' })
  }

  const selectedTypes = normalizeMealTypes(mealTypes)
  const types = selectedTypes.length ? selectedTypes : [...MEAL_TYPES]
  const wanted = Array.isArray(criteria) ? criteria : []
  const baseRecipes = db.data.recipes.filter((recipe) => !recipe.isOutside)

  const matchesCriteria = (recipe) => {
    const tags = recipe.tags ?? []
    if (wanted.includes('vegetarian') && !tags.includes('Vegetarian') && !tags.includes('Vegan')) {
      return false
    }
    if (wanted.includes('high-protein') && !tags.includes('High protein')) return false
    if (wanted.includes('quick') && Number(recipe.minutes) > 30) return false
    return true
  }

  const dates = Array.from({ length: dayCount }, (_, index) => addDaysISO(startDate, index))
  const lastPicked = {}
  let created = 0
  let skipped = 0

  for (const date of dates) {
    const usedToday = new Set()

    for (const mealType of types) {
      const existing = db.data.mealPlan.find(
        (entry) => entry.date === date && entry.mealType === mealType,
      )
      if (existing && !overwrite) {
        skipped += 1
        continue
      }

      const fitsType = (recipe) =>
        !recipe.mealTypes?.length || recipe.mealTypes.includes(mealType)

      let pool = baseRecipes.filter(
        (recipe) => fitsType(recipe) && matchesCriteria(recipe),
      )
      if (!pool.length) {
        // Relax the criteria before giving up on the slot.
        pool = baseRecipes.filter(fitsType)
      }
      if (!pool.length) {
        skipped += 1
        continue
      }

      let choices = pool
      if (choices.length > 1) {
        const withoutLast = choices.filter((recipe) => recipe.id !== lastPicked[mealType])
        if (withoutLast.length) choices = withoutLast
        const withoutToday = choices.filter((recipe) => !usedToday.has(recipe.id))
        if (withoutToday.length) choices = withoutToday
      }

      const recipe = choices[Math.floor(Math.random() * choices.length)]
      lastPicked[mealType] = recipe.id
      usedToday.add(recipe.id)

      if (existing) {
        existing.recipeId = recipe.id
      } else {
        db.data.mealPlan.push({ date, mealType, recipeId: recipe.id })
      }
      created += 1
    }
  }

  await db.write()
  return res.json({ created, skipped, startDate, endDate })
})

// ---------- profile ----------
app.get('/api/profile', (req, res) => {
  res.json(db.data.profile)
})

app.put('/api/profile', async (req, res) => {
  const allowed = ['displayName', 'email', 'householdSize', 'diet', 'units', 'weekStart']
  for (const field of allowed) {
    if (typeof req.body?.[field] === 'string' && req.body[field].trim()) {
      db.data.profile[field] = req.body[field].trim()
    }
  }

  await db.write()
  return res.json(db.data.profile)
})

// ---------- static frontend (production build) ----------
const distDir = path.join(__dirname, '..', 'dist')

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' })
})

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir))
  app.get(/^(?!\/api(?:\/|$)).*/, (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

// ---------- errors ----------
app.use((err, req, res, _next) => {
  if (err instanceof SyntaxError) {
    return res.status(400).json({ error: 'Invalid JSON body' })
  }
  console.error(err)
  return res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`Meal Organizer API listening on http://localhost:${PORT}`)
  console.log(`Database file: ${dataFile}`)
  if (fs.existsSync(distDir)) {
    console.log(`Serving frontend from: ${distDir}`)
  } else {
    console.log('No dist/ build found — API only (run npm run dev or npm run build)')
  }
})
