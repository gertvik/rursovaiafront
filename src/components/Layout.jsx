import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function closeMobileNav() {
  document.body.classList.remove('nav-open')
}

export default function Layout() {
  const { user, logout } = useAuth()

  const navCls = ({ isActive }) =>
    isActive ? 'nav-link active' : 'nav-link'

  return (
    <div className="layout">
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="logo" onClick={closeMobileNav}>
            <span className="logo__mark" aria-hidden>
              ◎
            </span>
            Рецептурная
          </Link>

          <nav className="site-nav" aria-label="Основная навигация">
            {user ? (
              <>
                <NavLink to="/recipes" className={navCls} end onClick={closeMobileNav}>
                  Мои рецепты
                </NavLink>
                <NavLink
                  to="/recipes/new"
                  className={({ isActive }) =>
                    isActive ? 'nav-link nav-link--cta active' : 'nav-link nav-link--cta'
                  }
                  onClick={closeMobileNav}
                >
                  + Новый рецепт
                </NavLink>
                <span className="site-nav__user" title={user.email}>
                  {user.name}
                </span>
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => {
                    closeMobileNav()
                    logout()
                  }}
                >
                  Выйти
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navCls} onClick={closeMobileNav}>
                  Вход
                </NavLink>
                <NavLink
                  to="/register"
                  className="btn btn--primary"
                  onClick={closeMobileNav}
                >
                  Регистрация
                </NavLink>
              </>
            )}
          </nav>

          <button
            type="button"
            className="menu-toggle"
            aria-label="Открыть меню"
            onClick={() =>
              document.body.classList.toggle('nav-open')
            }
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <p>
          Курсовая работа · Фронтенд-разработка · данные в{' '}
          <code>localStorage</code>
        </p>
      </footer>
    </div>
  )
}
