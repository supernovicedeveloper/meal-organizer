import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client.js'
import { DataContext } from './dataContext.js'

const emptyState = {
  recipes: [],
  ingredients: [],
  shoppingItems: [],
  profile: null,
}

export function DataProvider({ children }) {
  const [data, setData] = useState(emptyState)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(
    () =>
      api
        .getState()
        .then((state) => {
          setData(state)
          setError(null)
          setLoading(false)
        })
        .catch((err) => {
          setError(err.message)
          setLoading(false)
        }),
    [],
  )

  useEffect(() => {
    let active = true
    api
      .getState()
      .then((state) => {
        if (!active) return
        setData(state)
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
  }, [])

  const run = async (action) => {
    try {
      const result = await action()
      setError(null)
      return result
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const addRecipe = (payload) =>
    run(async () => {
      const recipe = await api.createRecipe(payload)
      setData((current) => ({ ...current, recipes: [...current.recipes, recipe] }))
      return recipe
    })

  const updateRecipe = (id, payload) =>
    run(async () => {
      const recipe = await api.updateRecipe(id, payload)
      setData((current) => ({
        ...current,
        recipes: current.recipes.map((item) => (item.id === id ? recipe : item)),
      }))
      return recipe
    })

  const deleteRecipe = (id) =>
    run(async () => {
      await api.deleteRecipe(id)
      setData((current) => ({
        ...current,
        recipes: current.recipes.filter((item) => item.id !== id),
      }))
    })

  const addIngredient = (payload) =>
    run(async () => {
      const ingredient = await api.createIngredient(payload)
      setData((current) => ({
        ...current,
        ingredients: [...current.ingredients, ingredient],
      }))
      return ingredient
    })

  const updateIngredient = (id, payload) =>
    run(async () => {
      const ingredient = await api.updateIngredient(id, payload)
      setData((current) => ({
        ...current,
        ingredients: current.ingredients.map((item) => (item.id === id ? ingredient : item)),
      }))
      return ingredient
    })

  const deleteIngredient = (id) =>
    run(async () => {
      await api.deleteIngredient(id)
      setData((current) => ({
        ...current,
        ingredients: current.ingredients.filter((item) => item.id !== id),
      }))
    })

  const addShoppingItem = (payload) =>
    run(async () => {
      const item = await api.createShoppingItem(payload)
      setData((current) => ({
        ...current,
        shoppingItems: [...current.shoppingItems, item],
      }))
      return item
    })

  const toggleShoppingItem = (id, checked) =>
    run(async () => {
      const item = await api.setShoppingItemChecked(id, checked)
      setData((current) => ({
        ...current,
        shoppingItems: current.shoppingItems.map((entry) =>
          entry.id === id ? item : entry,
        ),
      }))
      return item
    })

  const deleteShoppingItem = (id) =>
    run(async () => {
      await api.deleteShoppingItem(id)
      setData((current) => ({
        ...current,
        shoppingItems: current.shoppingItems.filter((item) => item.id !== id),
      }))
    })

  const clearCheckedItems = () =>
    run(async () => {
      await api.clearCheckedShoppingItems()
      setData((current) => ({
        ...current,
        shoppingItems: current.shoppingItems.filter((item) => !item.checked),
      }))
    })

  const generateShoppingList = () =>
    run(async () => {
      const result = await api.generateShoppingList()
      setData((current) => ({ ...current, shoppingItems: result.shoppingItems }))
      return result
    })

  const updateProfile = (payload) =>
    run(async () => {
      const profile = await api.updateProfile(payload)
      setData((current) => ({ ...current, profile }))
      return profile
    })

  const value = {
    ...data,
    loading,
    error,
    refresh,
    addRecipe,
    updateRecipe,
    deleteRecipe,
    addIngredient,
    updateIngredient,
    deleteIngredient,
    addShoppingItem,
    toggleShoppingItem,
    deleteShoppingItem,
    clearCheckedItems,
    generateShoppingList,
    updateProfile,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
