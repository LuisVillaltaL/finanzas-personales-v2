// src/pages/Home.jsx
import { Link } from 'react-router-dom'
import { FaArrowDown, FaArrowUp, FaWallet, FaChartPie, FaCalendarCheck, FaListUl, FaShieldAlt, FaMobileAlt } from 'react-icons/fa'

export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <section
        className="d-flex align-items-center justify-content-center text-center"
        style={{
          minHeight: '80vh',
          color: '#FFFFFF',
          background:
            "linear-gradient(rgba(30,41,59,0.80), rgba(30,41,59,0.80)), url('https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1600&q=80') center/cover no-repeat",
        }}
      >
        <div className="container">
          <h1 className="display-4 fw-bold hero-title">Finanzas Personales</h1>
          <p className="lead mt-3 hero-subtitle">
            Controla tus ingresos, egresos y presupuestos de forma sencilla y visual.
          </p>
          <div className="mt-4">
            <Link to="/login" className="btn btn-hero-primary btn-lg me-3">
              Iniciar Sesión
            </Link>
            <a href="#features" className="btn btn-hero-outline btn-lg">
              Conocer más
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-5" style={{ backgroundColor: '#F8FAFC' }}>
        <div className="container">
          <div className="text-center mb-4">
            <h2 className="features-title">¿Qué puedes hacer aquí?</h2>
            <p className="features-subtitle">Herramientas para administrar tus finanzas de forma simple y profesional</p>
          </div>

          <div className="row g-4">
            {/* Transacciones */}
            <div className="col-xl-4 col-md-6">
              <div className="feature-card h-100">
                <div className="feature-icon icon-green">
                  <FaArrowDown />
                </div>
                <div className="feature-icon icon-red overlap">
                  <FaArrowUp />
                </div>
                <h5 className="feature-title">Ingresos y Egresos</h5>
                <p className="feature-text">Registra, edita y controla todos tus movimientos financieros.</p>
                <Link to="/transacciones" className="btn btn-feature">
                  Ir a Transacciones
                </Link>
              </div>
            </div>

            {/* Presupuestos */}
            <div className="col-xl-4 col-md-6">
              <div className="feature-card h-100">
                <div className="feature-icon icon-amber">
                  <FaWallet />
                </div>
                <h5 className="feature-title">Presupuestos</h5>
                <p className="feature-text">Define tu presupuesto mensual y da seguimiento a tu avance.</p>
                <Link to="/presupuestos" className="btn btn-feature">
                  Administrar Presupuestos
                </Link>
              </div>
            </div>

            {/* Reportes */}
            <div className="col-xl-4 col-md-6">
              <div className="feature-card h-100">
                <div className="feature-icon icon-blue">
                  <FaChartPie />
                </div>
                <h5 className="feature-title">Reportes Visuales</h5>
                <p className="feature-text">Analiza tus finanzas con gráficos claros, filtros y comparativas.</p>
                <Link to="/reportes" className="btn btn-feature">
                  Ver Reportes
                </Link>
              </div>
            </div>

            {/* Categorías */}
            <div className="col-xl-4 col-md-6">
              <div className="feature-card h-100">
                <div className="feature-icon icon-purple">
                  <FaListUl />
                </div>
                <h5 className="feature-title">Categorías</h5>
                <p className="feature-text">Organiza tus movimientos por categorías personalizadas.</p>
                <Link to="/categorias" className="btn btn-feature btn-outline">
                  Gestionar Categorías
                </Link>
              </div>
            </div>

            {/* Recordatorios/Calendario (placeholder) */}
            <div className="col-xl-4 col-md-6">
              <div className="feature-card h-100">
                <div className="feature-icon icon-teal">
                  <FaCalendarCheck />
                </div>
                <h5 className="feature-title">Recordatorios</h5>
                <p className="feature-text">Próximamente: marca fechas clave y evita pagos olvidados.</p>
                <span className="badge-coming">Próximamente</span>
              </div>
            </div>

            {/* Seguridad/Responsive (informativo) */}
            <div className="col-xl-4 col-md-6">
              <div className="feature-card h-100">
                <div className="feature-icon icon-slate">
                  <FaShieldAlt />
                </div>
                <div className="feature-icon icon-slate overlap-right small">
                  <FaMobileAlt />
                </div>
                <h5 className="feature-title">Seguro y Responsive</h5>
                <p className="feature-text">Tu información bajo autenticación y una interfaz adaptable.</p>
              </div>
            </div>
          </div>
        </div>

        <style jsx>{`
          .hero-title { letter-spacing: 0.5px; }
          .hero-subtitle { opacity: 0.95; }

          .btn-hero-primary {
            background: #3B82F6;
            border-color: #3B82F6;
            color: #FFFFFF;
            font-weight: 600;
            border-radius: 10px;
            padding-left: 1.25rem; padding-right: 1.25rem;
          }
          .btn-hero-primary:hover { background: #2563EB; border-color: #2563EB; }

          .btn-hero-outline {
            background: transparent;
            border-color: #E0F2FE;
            color: #E0F2FE;
            font-weight: 600;
            border-radius: 10px;
            padding-left: 1.25rem; padding-right: 1.25rem;
          }
          .btn-hero-outline:hover { background: rgba(224,242,254,0.12); border-color: #E0F2FE; color: #FFFFFF; }

          .features-title { color: #1F2937; font-weight: 700; }
          .features-subtitle { color: #6B7280; }

          .feature-card {
            background: #FFFFFF;
            border-radius: 16px;
            border: 1px solid #F1F5F9;
            padding: 1.5rem;
            box-shadow: 0 1px 3px rgba(0,0,0,0.06);
            transition: transform .2s, box-shadow .2s;
            position: relative;
          }
          .feature-card:hover { transform: translateY(-4px); box-shadow: 0 10px 24px rgba(0,0,0,0.08); }

          .feature-icon { 
            width: 48px; height: 48px; border-radius: 12px; color: #fff; 
            display: inline-flex; align-items: center; justify-content: center; font-size: 1.25rem;
            margin-bottom: .75rem; position: relative;
          }
          .overlap { position: absolute; left: 64px; top: 24px; }
          .overlap-right { position: absolute; right: 24px; top: 24px; }
          .small { width: 40px; height: 40px; font-size: 1rem; }

          .icon-green { background: linear-gradient(135deg,#10B981,#059669); }
          .icon-red { background: linear-gradient(135deg,#EF4444,#DC2626); }
          .icon-amber { background: linear-gradient(135deg,#FBBF24,#F59E0B); }
          .icon-blue { background: linear-gradient(135deg,#3B82F6,#2563EB); }
          .icon-purple { background: linear-gradient(135deg,#8B5CF6,#7C3AED); }
          .icon-teal { background: linear-gradient(135deg,#14B8A6,#0D9488); }
          .icon-slate { background: linear-gradient(135deg,#334155,#1E293B); }

          .feature-title { margin-top: .25rem; font-weight: 700; color: #1F2937; }
          .feature-text { color: #6B7280; margin: .5rem 0 1rem; }

          .btn-feature { 
            background: #3B82F6; color: #fff; border-color: #3B82F6; 
            border-radius: 10px; padding: .5rem 1rem; font-weight: 600;
          }
          .btn-feature:hover { background: #2563EB; border-color: #2563EB; }
          .btn-feature.btn-outline { background: #E0F2FE; color: #3B82F6; border-color: #3B82F6; }

          .badge-coming { 
            background: #E0F2FE; color: #3B82F6; border-radius: 999px; padding: .35rem .75rem; font-weight: 600; font-size: .8rem;
          }
        `}</style>
      </section>
    </>
  )
}
