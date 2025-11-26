import { Link, useLocation } from 'react-router-dom'
import {
  FaTachometerAlt,
  FaExchangeAlt,
  FaMoneyCheckAlt,
  FaWallet,
  FaUser,
  FaChartBar,
  FaSignOutAlt,
  FaListUl
} from 'react-icons/fa'
import { auth } from '../../firebase'
import { useEffect, useState } from 'react'
import './Sidebar.css'

export default function Sidebar({ isOpen, setIsOpen }) {
  const location = useLocation()
  const [isDesktop, setIsDesktop] = useState(window.matchMedia('(min-width: 992px)').matches)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 992px)')
    const handleChange = (e) => setIsDesktop(e.matches)
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  const handleLogout = async () => {
    await auth.signOut()
    window.location.href = '/login'
  }

  const navItems = [
    { to: '/dashboard', icon: <FaTachometerAlt />, label: 'Dashboard' },
    { to: '/transacciones', icon: <FaExchangeAlt />, label: 'Transacciones' },
    { to: '/deudas', icon: <FaMoneyCheckAlt />, label: 'Deudas' },
    { to: '/presupuestos', icon: <FaWallet />, label: 'Presupuestos' },
    { to: '/categorias', icon: <FaListUl />, label: 'Categorías' },
    { to: '/perfil', icon: <FaUser />, label: 'Perfil' },
    { to: '/reportes', icon: <FaChartBar />, label: 'Reportes' }
  ]

  return (
    <div
      className={`sidebar d-flex flex-column p-3 shadow ${isOpen ? 'open' : ''}`}
      style={{
        width: '240px',
        height: '100vh',
        position: 'fixed',
        top: 0,
        left: isOpen || isDesktop ? '0' : '-240px',
        transition: 'left 0.3s ease',
        zIndex: 1050,
        overflowY: 'auto',
        background: '#1E293B'
      }}
    >
      <h3 className="text-center mb-4 fw-bold text-white">Finanzas</h3>

      <ul className="nav nav-pills flex-column mb-auto">
        {navItems.map((item) => (
          <li key={item.to} className="nav-item mb-2">
            <Link
              to={item.to}
              className={`nav-link d-flex align-items-center ${
                location.pathname === item.to ? 'active' : ''
              }`}
              onClick={() => {
                if (!isDesktop) setIsOpen(false)
              }}
              style={{
                color: location.pathname === item.to ? '#3B82F6' : '#CBD5E1',
                backgroundColor: location.pathname === item.to ? '#E0F2FE' : 'transparent',
                fontWeight: location.pathname === item.to ? '600' : '400',
                borderRadius: '8px',
                padding: '0.75rem 1rem'
              }}
            >
              <span className="me-2">{item.icon}</span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>

      <button
        className="btn mt-auto d-flex align-items-center justify-content-center"
        onClick={handleLogout}
        style={{
          background: '#FFFFFF',
          color: '#3B82F6',
          border: 'none',
          borderRadius: '8px',
          padding: '0.75rem 1rem',
          fontWeight: '500'
        }}
      >
        <FaSignOutAlt className="me-2" /> Cerrar sesión
      </button>

      <p className="small text-center mt-3 mb-0" style={{ color: '#CBD5E1' }}>
        © 2025 Finanzas Personales
      </p>
    </div>
  )
}


