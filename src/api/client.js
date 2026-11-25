const BASE = '/api'

async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    ...options,
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
  })

  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const data = await response.json()
      if (data?.error) message = data.error
    } catch {
      // Response had no JSON body.
    }
    throw new Error(message)
  }

  if (response.status === 204) return null
  return response.json()
}

const json = (payload) => JSON.stringify(payload)

export const api = {
  getState: () => request('/state'),

  createRecipe: (payload) => request('/recipes', { method: 'POST', body: json(payload) }),
  updateRecipe: (id, payload) =>
    request(`/recipes/${id}`, { method: 'PUT', body: json(payload) }),
  deleteRecipe: (id) => request(`/recipes/${id}`, { method: 'DELETE' }),

  createIngredient: (payload) =>
    request('/ingredients', { method: 'POST', body: json(payload) }),
  updateIngredient: (id, payload) =>
    request(`/ingredients/${id}`, { method: 'PUT', body: json(payload) }),
  deleteIngredient: (id) => request(`/ingredients/${id}`, { method: 'DELETE' }),

  createShoppingItem: (payload) =>
    request('/shopping-items', { method: 'POST', body: json(payload) }),
  setShoppingItemChecked: (id, checked) =>
    request(`/shopping-items/${id}`, { method: 'PATCH', body: json({ checked }) }),
  deleteShoppingItem: (id) => request(`/shopping-items/${id}`, { method: 'DELETE' }),
  clearCheckedShoppingItems: () => request('/shopping-items?checked=true', { method: 'DELETE' }),
  generateShoppingList: () => request('/shopping-list/generate', { method: 'POST' }),

  getMealPlan: (weekStart) => request(`/meal-plan?weekStart=${encodeURIComponent(weekStart)}`),
  setMeal: (date, mealType, recipeId) =>
    request(`/meal-plan/${date}/${mealType}`, { method: 'PUT', body: json({ recipeId }) }),
  removeMeal: (date, mealType) =>
    request(`/meal-plan/${date}/${mealType}`, { method: 'DELETE' }),
  generateSchedule: (payload) =>
    request('/meal-plan/generate', { method: 'POST', body: json(payload) }),

  updateProfile: (payload) => request('/profile', { method: 'PUT', body: json(payload) }),
}
