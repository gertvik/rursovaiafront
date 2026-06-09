import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { RECIPE_CATEGORIES, CUISINE_TYPES } from '../constants/options'
import { useRecipes } from '../context/RecipeContext'

const emptyIngredient = () => ({ name: '', amount: '' })
const emptyStep = () => ''

const MAX_IMAGE_BYTES = 1_800_000

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = () => reject(new Error('Не удалось прочитать файл'))
    r.readAsDataURL(file)
  })
}

export default function RecipeForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { getRecipe, addRecipe, updateRecipe } = useRecipes()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [prepTimeMin, setPrepTimeMin] = useState(15)
  const [cookTimeMin, setCookTimeMin] = useState(30)
  const [servings, setServings] = useState(4)
  const [category, setCategory] = useState(RECIPE_CATEGORIES[0])
  const [cuisine, setCuisine] = useState(CUISINE_TYPES[0])
  const [ingredients, setIngredients] = useState([emptyIngredient(), emptyIngredient()])
  const [steps, setSteps] = useState([emptyStep(), emptyStep()])
  const [imageDataUrl, setImageDataUrl] = useState(null)
  const [imageError, setImageError] = useState('')
  const [formError, setFormError] = useState('')
  const [loaded, setLoaded] = useState(!isEdit)

  useEffect(() => {
    if (!isEdit) return
    const r = getRecipe(id)
    if (!r) {
      navigate('/recipes', { replace: true })
      return
    }
    setTitle(r.title)
    setDescription(r.description || '')
    setPrepTimeMin(r.prepTimeMin ?? 0)
    setCookTimeMin(r.cookTimeMin ?? 0)
    setServings(r.servings ?? 1)
    setCategory(r.category || RECIPE_CATEGORIES[0])
    setCuisine(r.cuisine || CUISINE_TYPES[0])
    setIngredients(
      r.ingredients?.length ? r.ingredients : [emptyIngredient()],
    )
    setSteps(r.steps?.length ? r.steps : [emptyStep()])
    setImageDataUrl(r.imageDataUrl || null)
    setLoaded(true)
  }, [isEdit, id, getRecipe, navigate])

  function addIngredientRow() {
    setIngredients((prev) => [...prev, emptyIngredient()])
  }

  function updateIngredient(i, field, value) {
    setIngredients((prev) =>
      prev.map((row, j) => (j === i ? { ...row, [field]: value } : row)),
    )
  }

  function removeIngredient(i) {
    setIngredients((prev) => prev.filter((_, j) => j !== i))
  }

  function addStepRow() {
    setSteps((prev) => [...prev, emptyStep()])
  }

  function updateStep(i, value) {
    setSteps((prev) => prev.map((s, j) => (j === i ? value : s)))
  }

  function removeStep(i) {
    setSteps((prev) => prev.filter((_, j) => j !== i))
  }

  async function onImageChange(e) {
    const file = e.target.files?.[0]
    setImageError('')
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setImageError('Выберите файл изображения (JPEG, PNG, WebP…)')
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setImageError(
        `Файл слишком большой (до ~${Math.round(MAX_IMAGE_BYTES / 1024)} КБ для сохранения в браузере).`,
      )
      return
    }
    try {
      const dataUrl = await readFileAsDataURL(file)
      setImageDataUrl(dataUrl)
    } catch {
      setImageError('Ошибка чтения файла')
    }
  }

  function validate() {
    if (!title.trim()) return 'Укажите название блюда'
    const goodIng = ingredients.filter((x) => x.name.trim())
    if (goodIng.length === 0) return 'Добавьте хотя бы один ингредиент с названием'
    const goodSteps = steps.map((s) => s.trim()).filter(Boolean)
    if (goodSteps.length === 0) return 'Добавьте хотя бы один шаг приготовления'
    return ''
  }

  function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    const err = validate()
    if (err) {
      setFormError(err)
      return
    }
    const payload = {
      title: title.trim(),
      description: description.trim(),
      prepTimeMin: Number(prepTimeMin) || 0,
      cookTimeMin: Number(cookTimeMin) || 0,
      servings: Number(servings) || 1,
      category,
      cuisine,
      ingredients: ingredients
        .filter((x) => x.name.trim())
        .map((x) => ({ name: x.name.trim(), amount: (x.amount || '').trim() })),
      steps: steps.map((s) => s.trim()).filter(Boolean),
      imageDataUrl,
    }

    if (isEdit) {
      updateRecipe(id, payload)
      navigate(`/recipes/${id}`, { replace: true })
    } else {
      const newId = addRecipe(payload)
      navigate(`/recipes/${newId}`)
    }
  }

  if (!loaded) {
    return (
      <div className="loading-screen" role="status">
        <span className="loading-spinner" aria-hidden />
        Загрузка формы…
      </div>
    )
  }

  return (
    <div className="recipe-form-page">
      <div className="page-head">
        <h1>{isEdit ? 'Редактирование рецепта' : 'Новый рецепт'}</h1>
        <Link to={isEdit ? `/recipes/${id}` : '/recipes'} className="btn btn--ghost">
          Отмена
        </Link>
      </div>

      <form className="form recipe-form" onSubmit={handleSubmit} noValidate>
        {formError ? (
          <div className="alert alert--error" role="alert">
            {formError}
          </div>
        ) : null}

        <label className="field">
          <span className="field__label">Название блюда</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={200}
          />
        </label>

        <label className="field">
          <span className="field__label">Краткое описание</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            maxLength={800}
            placeholder="Для кого блюдо, особенности…"
          />
        </label>

        <div className="form-row form-row--3">
          <label className="field">
            <span className="field__label">Подготовка, мин</span>
            <input
              type="number"
              min={0}
              max={999}
              value={prepTimeMin}
              onChange={(e) => setPrepTimeMin(e.target.value)}
            />
          </label>
          <label className="field">
            <span className="field__label">Приготовление, мин</span>
            <input
              type="number"
              min={0}
              max={999}
              value={cookTimeMin}
              onChange={(e) => setCookTimeMin(e.target.value)}
            />
          </label>
          <label className="field">
            <span className="field__label">Порции</span>
            <input
              type="number"
              min={1}
              max={99}
              value={servings}
              onChange={(e) => setServings(e.target.value)}
            />
          </label>
        </div>

        <div className="form-row form-row--2">
          <label className="field">
            <span className="field__label">Категория</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {RECIPE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field__label">Тип кухни</span>
            <select value={cuisine} onChange={(e) => setCuisine(e.target.value)}>
              {CUISINE_TYPES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        <fieldset className="fieldset">
          <legend>Фото блюда</legend>
          <div className="image-upload">
            {imageDataUrl ? (
              <img src={imageDataUrl} alt="Предпросмотр" className="image-upload__preview" />
            ) : (
              <div className="image-upload__placeholder">Нет фото</div>
            )}
            <div>
              <input
                type="file"
                accept="image/*"
                onChange={onImageChange}
                aria-label="Загрузить фотографию блюда"
              />
              {imageError ? (
                <p className="field__hint field__hint--error">{imageError}</p>
              ) : (
                <p className="field__hint">JPEG, PNG; до ~1.7 МБ</p>
              )}
              {imageDataUrl ? (
                <button
                  type="button"
                  className="btn btn--ghost btn--small"
                  onClick={() => setImageDataUrl(null)}
                >
                  Убрать фото
                </button>
              ) : null}
            </div>
          </div>
        </fieldset>

        <fieldset className="fieldset">
          <legend>Ингредиенты</legend>
          <ul className="dynamic-list">
            {ingredients.map((row, i) => (
              <li key={i} className="dynamic-list__row">
                <input
                  placeholder="Название"
                  value={row.name}
                  onChange={(e) => updateIngredient(i, 'name', e.target.value)}
                  aria-label={`Ингредиент ${i + 1}`}
                />
                <input
                  placeholder="Кол-во / ед."
                  value={row.amount}
                  onChange={(e) => updateIngredient(i, 'amount', e.target.value)}
                  aria-label={`Количество ${i + 1}`}
                />
                <button
                  type="button"
                  className="btn btn--ghost btn--icon"
                  onClick={() => removeIngredient(i)}
                  disabled={ingredients.length <= 1}
                  aria-label="Удалить строку"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn--secondary" onClick={addIngredientRow}>
            + Ингредиент
          </button>
        </fieldset>

        <fieldset className="fieldset">
          <legend>Пошаговое приготовление</legend>
          <ol className="steps-input">
            {steps.map((step, i) => (
              <li key={i}>
                <label className="visually-hidden" htmlFor={`step-${i}`}>
                  Шаг {i + 1}
                </label>
                <textarea
                  id={`step-${i}`}
                  rows={2}
                  value={step}
                  onChange={(e) => updateStep(i, e.target.value)}
                  placeholder={`Шаг ${i + 1}`}
                />
                <button
                  type="button"
                  className="btn btn--ghost btn--icon"
                  onClick={() => removeStep(i)}
                  disabled={steps.length <= 1}
                  aria-label="Удалить шаг"
                >
                  ×
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="btn btn--secondary" onClick={addStepRow}>
            + Шаг
          </button>
        </fieldset>

        <button type="submit" className="btn btn--primary btn--lg btn--block">
          {isEdit ? 'Сохранить изменения' : 'Создать рецепт'}
        </button>
      </form>
    </div>
  )
}
