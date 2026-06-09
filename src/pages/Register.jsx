import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register, user } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (user) navigate('/recipes', { replace: true })
  }, [user, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password.length < 6) {
      setError('Пароль не короче 6 символов')
      return
    }
    setPending(true)
    const res = await register(name, email, password)
    setPending(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    navigate('/recipes', { replace: true })
  }

  return (
    <div className="auth-panel">
      <h1>Регистрация</h1>
      <p className="muted">
        Уже зарегистрированы? <Link to="/login">Войти</Link>
      </p>

      <form className="form" onSubmit={handleSubmit} noValidate>
        {error ? (
          <div className="alert alert--error" role="alert">
            {error}
          </div>
        ) : null}

        <label className="field">
          <span className="field__label">Имя</span>
          <input
            type="text"
            name="name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
          />
        </label>

        <label className="field">
          <span className="field__label">Email</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label className="field">
          <span className="field__label">Пароль</span>
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
          <span className="field__hint">Не менее 6 символов</span>
        </label>

        <button type="submit" className="btn btn--primary btn--block" disabled={pending}>
          {pending ? 'Создание…' : 'Создать аккаунт'}
        </button>
      </form>
    </div>
  )
}
