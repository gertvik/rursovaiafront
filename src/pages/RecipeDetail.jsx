import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useRecipes } from '../context/RecipeContext'

export default function RecipeDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getRecipe, deleteRecipe } = useRecipes()
  const recipe = getRecipe(id)
  const [confirmOpen, setConfirmOpen] = useState(false)

  if (!recipe) {
    return (
      <div className="empty-state">
        <p>Рецепт не найден.</p>
        <Link to="/recipes" className="btn btn--secondary">
          К списку
        </Link>
      </div>
    )
  }

  const totalMin = (recipe.prepTimeMin || 0) + (recipe.cookTimeMin || 0)

  function handleDelete() {
    deleteRecipe(recipe.id)
    navigate('/recipes', { replace: true })
  }

  return (
    <article className="recipe-detail">
      <div className="recipe-detail__toolbar">
        <Link to="/recipes" className="btn btn--ghost">
          ← Назад
        </Link>
        <div className="recipe-detail__actions">
          <Link
            to={`/recipes/${recipe.id}/edit`}
            className="btn btn--secondary"
          >
            Редактировать
          </Link>
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => setConfirmOpen(true)}
          >
            Удалить
          </button>
        </div>
      </div>

      {confirmOpen ? (
        <div className="modal-backdrop" role="presentation">
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="del-title"
          >
            <h2 id="del-title">Удалить рецепт?</h2>
            <p className="muted">Это действие нельзя отменить.</p>
            <div className="modal__actions">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setConfirmOpen(false)}
              >
                Отмена
              </button>
              <button type="button" className="btn btn--danger" onClick={handleDelete}>
                Удалить
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <header className="recipe-detail__header">
        {recipe.imageDataUrl ? (
          <img
            className="recipe-detail__hero"
            src={recipe.imageDataUrl}
            alt=""
          />
        ) : (
          <div className="recipe-detail__hero recipe-detail__hero--empty" aria-hidden>
            <span>🍽</span>
          </div>
        )}
        <div className="recipe-detail__headline">
          <h1>{recipe.title}</h1>
          {recipe.description ? (
            <p className="recipe-detail__description">{recipe.description}</p>
          ) : null}
          <dl className="recipe-stats">
            <div>
              <dt>Подготовка</dt>
              <dd>{recipe.prepTimeMin ?? 0} мин</dd>
            </div>
            <div>
              <dt>Приготовление</dt>
              <dd>{recipe.cookTimeMin ?? 0} мин</dd>
            </div>
            <div>
              <dt>Всего</dt>
              <dd>{totalMin} мин</dd>
            </div>
            <div>
              <dt>Порции</dt>
              <dd>{recipe.servings ?? '—'}</dd>
            </div>
            <div>
              <dt>Категория</dt>
              <dd>{recipe.category}</dd>
            </div>
            <div>
              <dt>Кухня</dt>
              <dd>{recipe.cuisine}</dd>
            </div>
          </dl>
        </div>
      </header>

      <section className="recipe-section">
        <h2>Ингредиенты</h2>
        <ul className="ingredient-list">
          {(recipe.ingredients || []).map((ing, i) => (
            <li key={`${ing.name}-${i}`}>
              <span className="ingredient-list__name">{ing.name}</span>
              {ing.amount ? (
                <span className="ingredient-list__amount">{ing.amount}</span>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="recipe-section">
        <h2>Приготовление</h2>
        <ol className="steps-list">
          {(recipe.steps || []).map((step, i) => (
            <li key={i}>
              <span className="steps-list__num">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <p className="muted recipe-detail__footer-meta">
        Обновлено:{' '}
        {new Date(recipe.updatedAt).toLocaleString('ru-RU', {
          dateStyle: 'medium',
          timeStyle: 'short',
        })}
      </p>
    </article>
  )
}
