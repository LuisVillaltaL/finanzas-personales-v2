import Navbar from '../components/Navbar'

export default function PublicLayout({ children }) {
  console.log('Renderizando PublicLayout con:', children)
  return (
    <div className="d-flex flex-column min-vh-100 bg-warning">
      <Navbar />
      <main className="flex-grow-1 bg-light">
        {children}
      </main>
      <footer className="bg-primary text-white text-center py-2">
        © 2025 Finanzas Personales
      </footer>
    </div>
  )
}
