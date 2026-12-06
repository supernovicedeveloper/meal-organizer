/** Initial contents written to server/data/db.json the first time the API starts. */

function toISODate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function startOfWeek(date = new Date()) {
  const start = new Date(date)
  const mondayIndex = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - mondayIndex)
  return start
}

function addDays(date, amount) {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

export const seedRecipes = [
  {
    id: 1,
    name: 'Avocado Toast with Egg',
    mealTypes: ['breakfast'],
    isOutside: false,
    emoji: '🥑',
    minutes: 10,
    servings: 2,
    ingredients: [
      { name: 'Avocado', quantity: 2, unit: 'pcs' },
      { name: 'Eggs', quantity: 4, unit: 'pcs', method: 'stove', minutes: 5 },
      { name: 'Sourdough bread', quantity: 4, unit: 'slices', method: 'oven', minutes: 3, note: 'Toast until golden.' },
    ],
    tags: ['Vegetarian', 'Quick'],
  },
  {
    id: 2,
    name: 'Greek Yogurt & Berry Bowl',
    mealTypes: ['breakfast'],
    isOutside: false,
    emoji: '🍓',
    minutes: 5,
    servings: 1,
    ingredients: [
      { name: 'Greek yogurt', quantity: 300, unit: 'g' },
      { name: 'Mixed berries', quantity: 150, unit: 'g' },
      { name: 'Honey', quantity: 2, unit: 'tbsp' },
    ],
    tags: ['High protein', 'No cook'],
  },
  {
    id: 3,
    name: 'Chicken Caesar Wrap',
    mealTypes: ['lunch'],
    isOutside: false,
    emoji: '🌯',
    minutes: 15,
    servings: 2,
    ingredients: [
      { name: 'Chicken breast', quantity: 0.4, unit: 'kg', method: 'stove', minutes: 10 },
      { name: 'Tortilla wraps', quantity: 4, unit: 'pcs' },
      { name: 'Romaine lettuce', quantity: 1, unit: 'head' },
      { name: 'Caesar dressing', quantity: 0.1, unit: 'L' },
    ],
    tags: ['High protein'],
  },
  {
    id: 4,
    name: 'Roasted Tomato Soup',
    mealTypes: ['lunch'],
    isOutside: false,
    emoji: '🍅',
    minutes: 35,
    servings: 4,
    ingredients: [
      { name: 'Cherry tomatoes', quantity: 800, unit: 'g', method: 'oven', minutes: 25, note: 'Roast at 200°C until blistered.' },
      { name: 'Onion', quantity: 2, unit: 'pcs', method: 'stove', minutes: 5 },
      { name: 'Garlic', quantity: 4, unit: 'cloves' },
      { name: 'Vegetable stock', quantity: 1, unit: 'L' },
    ],
    tags: ['Vegetarian', 'Freezer friendly'],
  },
  {
    id: 5,
    name: 'Thai Green Curry',
    mealTypes: ['dinner'],
    isOutside: false,
    emoji: '🍛',
    minutes: 30,
    servings: 4,
    ingredients: [
      { name: 'Chicken breast', quantity: 0.6, unit: 'kg', method: 'stove', minutes: 15 },
      { name: 'Coconut milk', quantity: 1, unit: 'can' },
      { name: 'Green curry paste', quantity: 0.1, unit: 'jar' },
      { name: 'Jasmine rice', quantity: 0.4, unit: 'kg', method: 'steam', minutes: 12, note: 'Steam until tender, then fluff with a fork.' },
    ],
    tags: ['Spicy', 'One pot'],
  },
  {
    id: 6,
    name: 'Sheet-Pan Lemon Salmon',
    mealTypes: ['dinner'],
    isOutside: false,
    emoji: '🐟',
    minutes: 25,
    servings: 3,
    ingredients: [
      { name: 'Salmon fillet', quantity: 0.6, unit: 'kg', method: 'oven', minutes: 18, note: 'Bake at 200°C until just cooked through.' },
      { name: 'Lemon', quantity: 2, unit: 'pcs', method: 'oven', minutes: 18 },
      { name: 'Olive oil', quantity: 0.02, unit: 'L' },
      { name: 'Black pepper', quantity: 2, unit: 'g' },
    ],
    tags: ['High protein', 'Gluten free'],
  },
  {
    id: 7,
    name: 'Hummus & Veggie Plate',
    mealTypes: [],
    isOutside: false,
    emoji: '🥕',
    minutes: 8,
    servings: 2,
    ingredients: [
      { name: 'Hummus', quantity: 200, unit: 'g' },
      { name: 'Carrot', quantity: 2, unit: 'pcs' },
      { name: 'Cucumber', quantity: 1, unit: 'pcs' },
    ],
    tags: ['Snack', 'Vegan'],
  },
  {
    id: 8,
    name: 'Banana Oat Muffins',
    mealTypes: [],
    isOutside: false,
    emoji: '🧁',
    minutes: 28,
    servings: 12,
    ingredients: [
      { name: 'Banana', quantity: 3, unit: 'pcs' },
      { name: 'Oats', quantity: 200, unit: 'g', method: 'oven', minutes: 8, note: 'Toast until fragrant.' },
      { name: 'Flour', quantity: 150, unit: 'g' },
      { name: 'Eggs', quantity: 2, unit: 'pcs' },
    ],
    tags: ['Baking', 'Kid friendly'],
  },
  {
    // Special recipe: used for meals eaten out, so it never needs cooking.
    id: 9,
    name: 'Outside meal',
    mealTypes: ['breakfast', 'lunch', 'dinner'],
    isOutside: true,
    emoji: '🥡',
    minutes: 0,
    servings: 1,
    ingredients: [],
    tags: ['Dining out'],
  },
]

export const seedIngredients = [
  { id: 1, name: 'Chicken breast', category: 'Protein', emoji: '🍗', stock: 0.8, unit: 'kg', lowAt: 0.2, note: 'Use within 2 days once opened.' },
  { id: 2, name: 'Eggs', category: 'Protein', emoji: '🥚', stock: 4, unit: 'pcs', lowAt: 6, note: 'Check the date before use.' },
  { id: 3, name: 'Salmon fillet', category: 'Protein', emoji: '🐟', stock: 0, unit: 'kg', lowAt: 0.2, note: 'Freeze if not cooked today.' },
  { id: 4, name: 'Avocado', category: 'Produce', emoji: '🥑', stock: 3, unit: 'pcs', lowAt: 1, note: 'Ripens at room temperature.' },
  { id: 5, name: 'Cherry tomatoes', category: 'Produce', emoji: '🍅', stock: 250, unit: 'g', lowAt: 100, note: 'Keep out of the fridge for best flavour.' },
  { id: 6, name: 'Greek yogurt', category: 'Dairy', emoji: '🥛', stock: 400, unit: 'g', lowAt: 100, note: 'Use within 5 days of opening.' },
  { id: 7, name: 'Coconut milk', category: 'Pantry', emoji: '🥥', stock: 1, unit: 'can', lowAt: 1, note: 'Stir well before use.' },
  { id: 8, name: 'Jasmine rice', category: 'Pantry', emoji: '🍚', stock: 1.2, unit: 'kg', lowAt: 0.3, note: 'Keep in an airtight container.' },
  { id: 9, name: 'Green curry paste', category: 'Pantry', emoji: '🌿', stock: 0.1, unit: 'jar', lowAt: 0.2, note: 'Refrigerate after opening.' },
  { id: 10, name: 'Olive oil', category: 'Pantry', emoji: '🫒', stock: 0.5, unit: 'L', lowAt: 0.1, note: 'Store away from heat and light.' },
  { id: 11, name: 'Black pepper', category: 'Spice', emoji: '🌶️', stock: 40, unit: 'g', lowAt: 10, note: 'Grind fresh for more aroma.' },
  { id: 12, name: 'Sea salt', category: 'Spice', emoji: '🧂', stock: 0, unit: 'g', lowAt: 50, note: 'Refill from the bulk jar.' },
]

export const seedShoppingItems = [
  { id: 1, name: 'Salmon fillet', qty: '600 g', aisle: 'Protein', checked: false },
  { id: 2, name: 'Eggs', qty: '12 pcs', aisle: 'Protein', checked: false },
  { id: 3, name: 'Greek yogurt', qty: '500 g', aisle: 'Dairy', checked: true },
  { id: 4, name: 'Coconut milk', qty: '2 cans', aisle: 'Pantry', checked: false },
  { id: 5, name: 'Green curry paste', qty: '1 jar', aisle: 'Pantry', checked: false },
  { id: 6, name: 'Sea salt', qty: '250 g', aisle: 'Spice', checked: true },
  { id: 7, name: 'Baby spinach', qty: '200 g', aisle: 'Produce', checked: false },
]

export const seedProfile = {
  displayName: 'Guest user',
  email: 'guest@meal-organizer.app',
  householdSize: '2',
  diet: 'none',
  units: 'metric',
  weekStart: 'monday',
  googleConnected: false,
}

const sampleWeek = {
  0: { breakfast: 1, lunch: 3, dinner: 5 },
  1: { breakfast: 2, lunch: 4, dinner: 6 },
  2: { breakfast: 1, lunch: 3, dinner: 5 },
  3: { breakfast: 2, lunch: 4 },
  4: { breakfast: 1, dinner: 6 },
  5: { breakfast: 2, lunch: 7, dinner: 5 },
  6: { breakfast: 1, lunch: 3 },
}

/** Seeds the current week so the dashboard has something to show on first run. */
export function seedMealPlan(now = new Date()) {
  const monday = startOfWeek(now)
  const entries = []

  for (const [dayIndex, slots] of Object.entries(sampleWeek)) {
    const date = toISODate(addDays(monday, Number(dayIndex)))
    for (const [mealType, recipeId] of Object.entries(slots)) {
      entries.push({ date, mealType, recipeId })
    }
  }

  return entries
}
