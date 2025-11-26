// src/components/Navbar.jsx
import { Link, useLocation } from 'react-router-dom'

export default function Navbar() {
  const location = useLocation()

  return (
    <nav
      className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm px-4"
      style={{ height: '70px' }}
    >
      <div className="container-fluid">
        <Link to="/" className="navbar-brand fw-bold">
          Finanzas Personales
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            <li className="nav-item">
              <Link
                to="/"
                className={`nav-link ${location.pathname === '/' ? 'active fw-bold' : ''}`}
              >
                Inicio
              </Link>
            </li>
            <li className="nav-item">
              <Link
                to="/login"
                className={`nav-link ${location.pathname === '/login' ? 'active fw-bold' : ''}`}
              >
                Iniciar Sesión
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}
