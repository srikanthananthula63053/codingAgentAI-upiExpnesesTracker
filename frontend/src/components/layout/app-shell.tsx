import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { clearAccessToken, getAccessToken } from '../../services/token-storage'

const navItems = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Expenses', to: '/expenses' },
]

export function AppShell() {
  const navigate = useNavigate()
  const isAuthenticated = Boolean(getAccessToken())

  const onLogout = () => {
    clearAccessToken()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <h1 className="app-title">UPI Expenses Tracker</h1>
        <nav className="topnav" aria-label="Main navigation">
          {isAuthenticated &&
            navItems.map((item) => (
              <NavLink
                key={item.to}
                className={({ isActive }) =>
                  isActive ? 'nav-link nav-link-active' : 'nav-link'
                }
                to={item.to}
              >
                {item.label}
              </NavLink>
            ))}
          {isAuthenticated && (
            <a className="nav-link nav-cta" href="/expenses#add-expense">
              Add Expense
            </a>
          )}
          {isAuthenticated && (
            <button type="button" className="nav-link" onClick={onLogout}>
              Logout
            </button>
          )}
        </nav>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
