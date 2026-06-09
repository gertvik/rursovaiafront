const USERS_KEY = 'recipebook_users_v1'
const RECIPES_KEY = 'recipebook_recipes_v1'
const SESSION_KEY = 'recipebook_session_v1'

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function loadUsers() {
  return readJson(USERS_KEY, [])
}

export function saveUsers(users) {
  writeJson(USERS_KEY, users)
}

export function loadRecipes() {
  return readJson(RECIPES_KEY, [])
}

export function saveRecipes(recipes) {
  writeJson(RECIPES_KEY, recipes)
}

export function getSessionUserId() {
  return readJson(SESSION_KEY, null)
}

export function setSessionUserId(userId) {
  writeJson(SESSION_KEY, userId)
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}
