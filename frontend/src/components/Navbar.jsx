import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
  // Navbar zeigt je nach Login-Status unterschiedliche Links (und für Admin extra Menüpunkt).
  const { user, logout, isAdmin } = useAuth()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const onDocClick = (e) => {
      if (!menuRef.current) return
      if (!menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  return (
    <nav className="navbar">
      <div className="container">
        <div className="nav-brand">
          <Link to="/">Hotel Yüksel</Link>
        </div>
        <div className="nav-menu">
          <Link to="/">Home</Link>
          {user ? (
            <>
              <Link to="/reservations" className="nav-cta">Jetzt reservieren</Link>
              <div className="nav-user" ref={menuRef}>
                <button
                  type="button"
                  className="nav-user-trigger"
                  onClick={() => setOpen((v) => !v)}
                  aria-haspopup="menu"
                  aria-expanded={open}
                >
                  {user.username} <span className="nav-caret">▾</span>
                </button>
                {open ? (
                  <div className="nav-dropdown" role="menu">
                    <Link to="/profile" role="menuitem" onClick={() => setOpen(false)}>
                      Profil
                    </Link>
                    {isAdmin() && (
                      <Link to="/admin" role="menuitem" onClick={() => setOpen(false)}>
                        Admin
                      </Link>
                    )}
                    <button
                      type="button"
                      className="nav-dropdown-button"
                      onClick={() => {
                        setOpen(false)
                        logout()
                      }}
                      role="menuitem"
                    >
                      Logout
                    </button>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <Link to="/reservations" className="nav-cta">Jetzt reservieren</Link>
              <Link to="/login">Login</Link>
              <Link to="/register">Registrieren</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
