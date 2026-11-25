export const mealTypeOptions = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
]

export const categories = [
  { id: 'all', label: 'All recipes' },
  ...mealTypeOptions,
  { id: 'outside', label: 'Outside meals' },
]

export const categoryLabels = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
}

export const processingMethods = [
  { id: 'no-cook', label: 'No cook' },
  { id: 'stove', label: 'Stove' },
  { id: 'oven', label: 'Oven' },
  { id: 'steam', label: 'Steam' },
  { id: 'air-fryer', label: 'Air fryer' },
  { id: 'slow-cooker', label: 'Slow cooker' },
  { id: 'other', label: 'Other' },
]

export function processingLabel(method) {
  return processingMethods.find((option) => option.id === method)?.label ?? 'Other'
}

/** Summarises per-ingredient processing, e.g. "Oven 18 min · Steam 12 min". */
export function describeRecipeProcessing(recipe) {
  const byMethod = new Map()

  for (const item of recipe.ingredients ?? []) {
    const minutes = Number(item.minutes) || 0
    if (!item.method || item.method === 'no-cook' || minutes <= 0) continue
    byMethod.set(item.method, Math.max(byMethod.get(item.method) ?? 0, minutes))
  }

  return [...byMethod.entries()]
    .map(([method, minutes]) => `${processingLabel(method)} ${minutes} min`)
    .join(' · ')
}

/** Unique processing notes across a recipe's ingredients. */
export function describeRecipeNotes(recipe) {
  const notes = new Set()

  for (const item of recipe.ingredients ?? []) {
    const note = String(item.note ?? '').trim()
    if (note) notes.add(note)
  }

  return [...notes].join(' · ')
}

/** Human-readable summary of a recipe's meal types. */
export function describeRecipeType(recipe) {
  if (recipe.isOutside) return 'Outside meal'
  if (!recipe.mealTypes?.length) return 'Any time'
  return recipe.mealTypes.map((type) => categoryLabels[type] ?? type).join(' · ')
}

export const mealSlots = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
]

export const scheduleCriteria = [
  { id: 'balanced', label: 'Balanced' },
  { id: 'high-protein', label: 'High protein' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'quick', label: 'Quick (under 30 min)' },
]

export const ingredientCategories = ['Produce', 'Protein', 'Dairy', 'Pantry', 'Spice', 'Other']

export const aisleOptions = ['Produce', 'Protein', 'Dairy', 'Pantry', 'Spice', 'Frozen', 'Other']
