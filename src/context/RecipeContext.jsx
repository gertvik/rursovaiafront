import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { loadRecipes, saveRecipes } from '../utils/storage'
import { useAuth } from './AuthContext'

const RecipeContext = createContext(null)

export function RecipeProvider({ children }) {
  const { user } = useAuth()
  const [recipes, setRecipes] = useState([])

  useEffect(() => {
    if (!user) {
      setRecipes([])
      return
    }
    const all = loadRecipes()
    setRecipes(all.filter((r) => r.userId === user.id))
  }, [user])

  const persistForUser = useCallback(
    (nextList) => {
      if (!user) return
      const others = loadRecipes().filter((r) => r.userId !== user.id)
      saveRecipes([...others, ...nextList])
      setRecipes(nextList)
    },
    [user],
  )

  const addRecipe = useCallback(
    (data) => {
      const now = new Date().toISOString()
      const newRecipe = {
        ...data,
        id: crypto.randomUUID(),
        userId: user.id,
        createdAt: now,
        updatedAt: now,
      }
      persistForUser([...recipes, newRecipe])
      return newRecipe.id
    },
    [user, recipes, persistForUser],
  )

  const updateRecipe = useCallback(
    (id, data) => {
      const now = new Date().toISOString()
      const next = recipes.map((r) =>
        r.id === id
          ? { ...r, ...data, updatedAt: now }
          : r,
      )
      persistForUser(next)
    },
    [recipes, persistForUser],
  )

  const deleteRecipe = useCallback(
    (id) => {
      persistForUser(recipes.filter((r) => r.id !== id))
    },
    [recipes, persistForUser],
  )

  const getRecipe = useCallback(
    (id) => recipes.find((r) => r.id === id),
    [recipes],
  )

  const value = useMemo(
    () => ({
      recipes,
      addRecipe,
      updateRecipe,
      deleteRecipe,
      getRecipe,
    }),
    [recipes, addRecipe, updateRecipe, deleteRecipe, getRecipe],
  )

  return (
    <RecipeContext.Provider value={value}>{children}</RecipeContext.Provider>
  )
}

export function useRecipes() {
  const ctx = useContext(RecipeContext)
  if (!ctx) throw new Error('useRecipes must be used within RecipeProvider')
  return ctx
}
