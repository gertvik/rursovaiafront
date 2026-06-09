import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Landing() {
  const { user } = useAuth()

  return (
    <section className="landing">
      <div className="landing__hero">
        <p className="eyebrow">Кулинарная книга онлайн</p>
        <h1>Составляйте и храните рецепты в одном месте</h1>
        <p className="lead">
          Указывайте ингредиенты и шаги приготовления, время, категорию и кухню,
          добавляйте фото блюда. Всё сохраняется в браузере — без сервера.
        </p>
        <div className="landing__actions">
          {user ? (
            <Link to="/recipes" className="btn btn--primary btn--lg">
              Перейти к рецептам
            </Link>
          ) : (
            <>
              <Link to="/register" className="btn btn--primary btn--lg">
                Создать аккаунт
              </Link>
              <Link to="/login" className="btn btn--secondary btn--lg">
                Уже есть аккаунт
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
