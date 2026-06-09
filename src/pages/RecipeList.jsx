import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { RECIPE_CATEGORIES, CUISINE_TYPES } from '../constants/options'
import { useRecipes } from '../context/RecipeContext'

function totalTimeMin(r) {
  return (r.prepTimeMin || 0) + (r.cookTimeMin || 0)
}

export default function RecipeList() {
  const { recipes } = useRecipes()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [cuisine, setCuisine] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return recipes
      .filter((r) => {
        if (category && r.category !== category) return false
        if (cuisine && r.cuisine !== cuisine) return false
        if (!q) return true
        const inTitle = r.title.toLowerCase().includes(q)
        const inDesc = (r.description || '').toLowerCase().includes(q)
        return inTitle || inDesc
      })
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
  }, [recipes, query, category, cuisine])

  return (
    <div className="recipe-list-page">
      <div className="page-head">
        <h1>Мои рецепты</h1>
        <Link to="/recipes/new" className="btn btn--primary">
          + Добавить
        </Link>
      </div>

      <div className="filters" role="search">
        <label className="field field--inline">
          <span className="visually-hidden">Поиск</span>
          <input
            type="search"
            placeholder="Поиск по названию или описанию…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Поиск рецептов"
          />
        </label>
        <label className="field field--inline">
          <span className="field__label">Категория</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Фильтр по категории"
          >
            <option value="">Все</option>
            {RECIPE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="field field--inline">
          <span className="field__label">Кухня</span>
          <select
            value={cuisine}
            onChange={(e) => setCuisine(e.target.value)}
            aria-label="Фильтр по типу кухни"
          >
            <option value="">Все</option>
            {CUISINE_TYPES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>
            {recipes.length === 0
              ? 'Пока нет рецептов. Создайте первый — кнопка «Добавить» выше.'
              : 'Ничего не найдено. Измените фильтры или поиск.'}
          </p>
          {recipes.length === 0 ? (
            <Link to="/recipes/new" className="btn btn--primary">
              Новый рецепт
            </Link>
          ) : null}
        </div>
      ) : (
        <ul className="recipe-grid">
          {filtered.map((r) => (
            <li key={r.id}>
              <article className="recipe-card">
                <Link to={`/recipes/${r.id}`} className="recipe-card__link">
                  <div className="recipe-card__image-wrap">
                    {r.imageDataUrl ? (
                      <img
                        src={r.imageDataUrl}
                        alt=""
                        className="recipe-card__image"
                        loading="lazy"
                      />
                    ) : (
                      <div className="recipe-card__placeholder" aria-hidden>
                        <span>🍽</span>
                      </div>
                    )}
                  </div>
                  <div className="recipe-card__body">
                    <h2 className="recipe-card__title">{r.title}</h2>
                    <p className="recipe-card__meta">
                      {r.category} · {r.cuisine} · {totalTimeMin(r)} мин
                    </p>
                  </div>
                </Link>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
