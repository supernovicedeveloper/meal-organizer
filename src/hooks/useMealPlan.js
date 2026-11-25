import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client.js'

/**
 * Loads the meal plan for one week (Monday-based, YYYY-MM-DD) and exposes
 * mutations that keep local state in sync with the API.
 */
export function useMealPlan(weekStart) {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    api
      .getMealPlan(weekStart)
      .then((data) => {
        if (!active) return
        setEntries(data)
        setError(null)
        setLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(err.message)
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [weekStart])

  const reload = useCallback(() => {
    setLoading(true)
    return api
      .getMealPlan(weekStart)
      .then((data) => {
        setEntries(data)
        setError(null)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [weekStart])

  const setMeal = async (date, mealType, recipeId) => {
    const entry = await api.setMeal(date, mealType, recipeId)
    setEntries((current) => [
      ...current.filter((item) => !(item.date === date && item.mealType === mealType)),
      entry,
    ])
    return entry
  }

  const removeMeal = async (date, mealType) => {
    await api.removeMeal(date, mealType)
    setEntries((current) =>
      current.filter((item) => !(item.date === date && item.mealType === mealType)),
    )
  }

  return { entries, loading, error, setMeal, removeMeal, reload }
}
