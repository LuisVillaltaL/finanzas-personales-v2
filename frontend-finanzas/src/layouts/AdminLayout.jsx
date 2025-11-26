// src/layouts/AdminLayout.jsx
import { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar/Sidebar'
import { FaBars } from 'react-icons/fa'

export default function AdminLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 992)
  const [windowWidth, setWindowWidth] = useState(window.innerWidth)

  // Actualiza el ancho de ventana en tiempo real
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Ajusta automáticamente el sidebar al cambiar el tamaño de pantalla
  useEffect(() => {
    if (windowWidth < 992 && isSidebarOpen) {
      setIsSidebarOpen(false)
    } else if (windowWidth >= 992 && !isSidebarOpen) {
      setIsSidebarOpen(true)
    }
  }, [windowWidth])

  return (
    <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
      {/* Sidebar colapsable */}
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* Contenido principal */}
      <div
        className="flex-grow-1"
        style={{
          marginLeft: isSidebarOpen && windowWidth >= 992 ? '240px' : '0',
          transition: 'margin-left 0.3s ease',
          overflowX: 'hidden',
          overflowY: 'auto',
          position: 'relative',
          zIndex: 1,
          backgroundColor: '#F8FAFC'
        }}
      >
        {/* Botón hamburguesa visible solo en móvil */}
        <div className="d-flex justify-content-start align-items-center p-2 sticky-top" style={{ backgroundColor: '#FFFFFF' }}>
          <button
            className="btn d-lg-none"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            style={{
              color: '#3B82F6',
              borderColor: '#3B82F6',
              backgroundColor: 'transparent'
            }}
          >
            <FaBars />
          </button>
        </div>

        {/* Contenido dinámico */}
        <div>{children}</div>
      </div>
    </div>
  )
}
