// src/pages/Dashboard.jsx - Versión Simplificada
import { useEffect, useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { FinanzasContext } from '../context/FinanzasContext'
import {
  FaArrowDown,
  FaArrowUp,
  FaWallet,
  FaChartLine,
  FaPiggyBank,
  FaArrowCircleUp,
  FaArrowCircleDown,
  FaExclamationTriangle,
  FaCheckCircle
} from 'react-icons/fa'
import { Line, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { getPeriodoActual, formatoMesLargo } from '../utils/fechas'

// Registrar componentes de Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

export default function Dashboard() {
  const navigate = useNavigate()
  const { usuarioDB, transaccionesAnaliticas, categorias, totalCuotasDeudas } = useContext(FinanzasContext)
  const [mesActual, setMesActual] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const periodo = getPeriodoActual()
    setMesActual(formatoMesLargo(periodo))
    setLoading(false)
  }, [])

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    )
  }

  // Cálculos financieros - Últimos 30 días
  const ahora = new Date()
  const hace30Dias = new Date(ahora.getTime() - 30 * 24 * 60 * 60 * 1000)
  
  const transaccionesMes = transaccionesAnaliticas.filter(t => {
    const fecha = new Date(t.fecha)
    return fecha >= hace30Dias
  })

  const ingresos = transaccionesMes
    .filter((t) => t.tipo === 'ingreso')
    .reduce((a, t) => a + Number(t.monto), 0)
  
  const egresos = transaccionesMes
    .filter((t) => t.tipo === 'egreso')
    .reduce((a, t) => a + Number(t.monto), 0)
  
  const saldo = ingresos - egresos
  const tasaAhorro = ingresos > 0 ? ((ingresos - egresos) / ingresos * 100) : 0

  // Comparar con mes anterior
  const hace60Dias = new Date(ahora.getTime() - 60 * 24 * 60 * 60 * 1000)
  const transaccionesMesAnterior = transaccionesAnaliticas.filter(t => {
    const fecha = new Date(t.fecha)
    return fecha >= hace60Dias && fecha < hace30Dias
  })

  const ingresosMesAnterior = transaccionesMesAnterior
    .filter(t => t.tipo === 'ingreso')
    .reduce((a, t) => a + Number(t.monto), 0)
  
  const egresosMesAnterior = transaccionesMesAnterior
    .filter(t => t.tipo === 'egreso')
    .reduce((a, t) => a + Number(t.monto), 0)

  const cambioIngresos = ingresosMesAnterior > 0 
    ? ((ingresos - ingresosMesAnterior) / ingresosMesAnterior * 100) 
    : 0
  const cambioEgresos = egresosMesAnterior > 0
    ? ((egresos - egresosMesAnterior) / egresosMesAnterior * 100)
    : 0

  // Obtener últimos 12 meses para gráfico principal
  const obtenerUltimos12Meses = () => {
    const meses = []
    for (let i = 11; i >= 0; i--) {
      const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1)
      meses.push({
        mes: fecha.toLocaleString('es-ES', { month: 'short' }),
        mesNumero: fecha.getMonth(),
        anio: fecha.getFullYear()
      })
    }
    return meses
  }

  const meses = obtenerUltimos12Meses()
  const ingresosPorMes = meses.map(m => {
    return transaccionesAnaliticas
      .filter(t => {
        const fecha = new Date(t.fecha)
        return t.tipo === 'ingreso' && 
               fecha.getMonth() === m.mesNumero && 
               fecha.getFullYear() === m.anio
      })
      .reduce((sum, t) => sum + Number(t.monto), 0)
  })

  const egresosPorMes = meses.map(m => {
    return transaccionesAnaliticas
      .filter(t => {
        const fecha = new Date(t.fecha)
        return t.tipo === 'egreso' && 
               fecha.getMonth() === m.mesNumero && 
               fecha.getFullYear() === m.anio
      })
      .reduce((sum, t) => sum + Number(t.monto), 0)
  })

  // Datos para gráfico principal
  const chartDataLinea = {
    labels: meses.map(m => m.mes),
    datasets: [
      {
        label: 'Ingresos',
        data: ingresosPorMes,
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 3,
      },
      {
        label: 'Egresos',
        data: egresosPorMes,
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 3,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 13,
            weight: 500
          }
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleFont: { size: 14, weight: 600 },
        bodyFont: { size: 13 },
        callbacks: {
          label: function(context) {
            return `${context.dataset.label}: Q${context.parsed.y.toFixed(2)}`
          }
        }
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 12 } }
      },
      y: {
        grid: { color: 'rgba(0, 0, 0, 0.05)' },
        ticks: {
          callback: function(value) {
            return 'Q' + value
          },
          font: { size: 12 }
        }
      },
    },
  }

  // Donut: Distribución de gastos (últimos 30 días)
  const gastosPorCategoria = {}
  transaccionesMes
    .filter(t => t.tipo === 'egreso')
    .forEach(t => {
      const cat = categorias?.find(c => c.id === t.categoria_id)
      const nombreCat = t.esCuotaDeuda
        ? 'Cuotas de deudas'
        : cat?.nombre || t.categoria_nombre || 'Sin categoría'
      gastosPorCategoria[nombreCat] = (gastosPorCategoria[nombreCat] || 0) + Number(t.monto)
    })

  const donutData = {
    labels: Object.keys(gastosPorCategoria),
    datasets: [
      {
        data: Object.values(gastosPorCategoria),
        backgroundColor: ['#3B82F6', '#10B981', '#FBBF24', '#EF4444', '#8B5CF6'],
        borderWidth: 0,
      },
    ],
  }

  const donutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { boxWidth: 12, padding: 12 } },
    },
    cutout: '65%',
  }

  return (
    <>
      <div className="dashboard-simple">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h2 className="dashboard-title">
              Bienvenido, {usuarioDB?.nombre || 'Usuario'} 👋
            </h2>
            <p className="dashboard-subtitle">
              Resumen de tus finanzas · {mesActual}
            </p>
          </div>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/reportes')}
          >
            Ver reportes completos →
          </button>
        </div>

        {/* Tarjetas métricas principales */}
        <div className="row g-4 mb-5">
          {/* Ingresos */}
          <div className="col-xl-3 col-md-6">
            <div className="metric-card metric-ingresos" onClick={() => navigate('/transacciones')}>
              <div className="metric-header">
                <div className="metric-icon">
                  <FaArrowDown />
                </div>
                <div className={`metric-badge ${cambioIngresos >= 0 ? 'badge-up' : 'badge-down'}`}>
                  {cambioIngresos >= 0 ? <FaArrowCircleUp /> : <FaArrowCircleDown />}
                  <span>{Math.abs(cambioIngresos).toFixed(1)}%</span>
                </div>
              </div>
              <div className="metric-body">
                <p className="metric-label">Total Ingresos</p>
                <h3 className="metric-value">Q{ingresos.toFixed(2)}</h3>
                <p className="metric-info">
                  <span className="text-muted">Últimos 30 días</span>
                </p>
              </div>
            </div>
          </div>

          {/* Egresos */}
          <div className="col-xl-3 col-md-6">
            <div className="metric-card metric-egresos" onClick={() => navigate('/transacciones')}>
              <div className="metric-header">
                <div className="metric-icon">
                  <FaArrowUp />
                </div>
                <div className={`metric-badge ${cambioEgresos <= 0 ? 'badge-up' : 'badge-down'}`}>
                  {cambioEgresos <= 0 ? <FaArrowCircleUp /> : <FaArrowCircleDown />}
                  <span>{Math.abs(cambioEgresos).toFixed(1)}%</span>
                </div>
              </div>
              <div className="metric-body">
                <p className="metric-label">Total Egresos</p>
                <h3 className="metric-value">Q{egresos.toFixed(2)}</h3>
                <p className="metric-info">
                  <span className="text-muted">
                    Últimos 30 días · Cuotas: Q{totalCuotasDeudas.toFixed(2)}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Balance */}
          <div className="col-xl-3 col-md-6">
            <div className="metric-card metric-saldo">
              <div className="metric-header">
                <div className="metric-icon">
                  <FaWallet />
                </div>
                <div className={`metric-badge ${saldo >= 0 ? 'badge-up' : 'badge-down'}`}>
                  {saldo >= 0 ? <FaCheckCircle /> : <FaExclamationTriangle />}
                  <span>{saldo >= 0 ? 'Positivo' : 'Negativo'}</span>
                </div>
              </div>
              <div className="metric-body">
                <p className="metric-label">Balance Actual</p>
                <h3 className="metric-value">Q{saldo.toFixed(2)}</h3>
                <p className="metric-info">
                  <span className="text-muted">Disponible</span>
                </p>
              </div>
            </div>
          </div>

          {/* Tasa de Ahorro */}
          <div className="col-xl-3 col-md-6">
            <div className="metric-card metric-ahorro">
              <div className="metric-header">
                <div className="metric-icon">
                  <FaPiggyBank />
                </div>
                <div className={`metric-badge ${tasaAhorro >= 20 ? 'badge-up' : tasaAhorro >= 10 ? 'badge-neutral' : 'badge-down'}`}>
                  <FaChartLine />
                  <span>
                    {tasaAhorro >= 20 ? 'Excelente' : tasaAhorro >= 10 ? 'Bueno' : 'Mejorable'}
                  </span>
                </div>
              </div>
              <div className="metric-body">
                <p className="metric-label">Tasa de Ahorro</p>
                <h3 className="metric-value">{tasaAhorro.toFixed(1)}%</h3>
                <p className="metric-info">
                  <span className="text-muted">Meta: 20%</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Gráficos: Dona + Evolución */}
        <div className="row g-4">
          {/* Dona - Distribución de gastos */}
          <div className="col-xl-4">
            <div className="chart-card-main">
              <div className="chart-card-header">
                <h5 className="chart-card-title">Distribución de Gastos</h5>
              </div>
              <div className="chart-card-body">
                <div style={{ height: '360px' }}>
                  {Object.keys(gastosPorCategoria).length > 0 ? (
                    <Doughnut data={donutData} options={donutOptions} />
                  ) : (
                    <div className="text-center text-muted">Sin datos de gastos</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Línea - Evolución anual */}
          <div className="col-xl-8">
            <div className="chart-card-main">
              <div className="chart-card-header">
                <div>
                  <h5 className="chart-card-title">Evolución Anual</h5>
                  <p className="chart-card-subtitle">Ingresos vs Egresos (últimos 12 meses)</p>
                </div>
                <button className="btn btn-sm btn-outline-primary" onClick={() => navigate('/reportes')}>
                  Ver análisis detallado
                </button>
              </div>
              <div className="chart-card-body">
                <div style={{ height: '360px' }}>
                  <Line data={chartDataLinea} options={chartOptions} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .dashboard-simple {
          padding: 2rem 2.5rem;
          max-width: 1920px;
          margin: 0 auto;
          min-height: calc(100vh - 60px);
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .dashboard-title {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1F2937;
          margin: 0;
        }

        .dashboard-subtitle {
          color: #6B7280;
          margin: 0.25rem 0 0 0;
          font-size: 0.9375rem;
        }

        /* Metric Cards */
        .metric-card {
          background: #FFFFFF;
          border-radius: 16px;
          padding: 1.75rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          transition: all 0.3s;
          cursor: pointer;
          border-left: 4px solid transparent;
        }

        .metric-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
        }

        .metric-card.metric-ingresos {
          border-left-color: #10B981;
        }

        .metric-card.metric-egresos {
          border-left-color: #EF4444;
        }

        .metric-card.metric-saldo {
          border-left-color: #FBBF24;
        }

        .metric-card.metric-ahorro {
          border-left-color: #3B82F6;
        }

        .metric-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1.25rem;
        }

        .metric-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
          color: white;
        }

        .metric-ingresos .metric-icon {
          background: linear-gradient(135deg, #10B981, #059669);
        }

        .metric-egresos .metric-icon {
          background: linear-gradient(135deg, #EF4444, #DC2626);
        }

        .metric-saldo .metric-icon {
          background: linear-gradient(135deg, #FBBF24, #F59E0B);
        }

        .metric-ahorro .metric-icon {
          background: linear-gradient(135deg, #3B82F6, #2563EB);
        }

        .metric-badge {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.375rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8125rem;
          font-weight: 600;
        }

        .badge-up {
          background: #D1FAE5;
          color: #10B981;
        }

        .badge-down {
          background: #FEE2E2;
          color: #EF4444;
        }

        .badge-neutral {
          background: #FEF3C7;
          color: #FBBF24;
        }

        .metric-label {
          color: #6B7280;
          font-size: 0.875rem;
          font-weight: 500;
          margin: 0 0 0.5rem 0;
        }

        .metric-value {
          font-size: 1.875rem;
          font-weight: 700;
          color: #1F2937;
          margin: 0 0 0.5rem 0;
          line-height: 1.2;
        }

        .metric-info {
          font-size: 0.8125rem;
          color: #6B7280;
          margin: 0;
        }

        /* Chart Card Main */
        .chart-card-main {
          background: #FFFFFF;
          border-radius: 20px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          overflow: hidden;
        }

        .chart-card-header {
          padding: 2rem 2.5rem 1.5rem 2.5rem;
          border-bottom: 1px solid #F1F5F9;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .chart-card-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: #1F2937;
          margin: 0;
        }

        .chart-card-subtitle {
          font-size: 0.875rem;
          color: #6B7280;
          margin: 0.25rem 0 0 0;
        }

        .chart-card-body {
          padding: 2.5rem 2.5rem;
        }

        .btn-primary {
          background: #3B82F6;
          border-color: #3B82F6;
          color: white;
        }

        .btn-primary:hover {
          background: #2563EB;
          border-color: #2563EB;
        }

        .btn-outline-primary {
          border-color: #3B82F6;
          color: #3B82F6;
        }

        .btn-outline-primary:hover {
          background: #3B82F6;
          border-color: #3B82F6;
          color: white;
        }

        @media (max-width: 768px) {
          .dashboard-simple {
            padding: 1.5rem;
          }

          .metric-value {
            font-size: 1.5rem;
          }

          .chart-card-header {
            padding: 1.5rem 1.5rem 1rem 1.5rem;
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }

          .chart-card-body {
            padding: 1.5rem;
          }
        }
      `}</style>
    </>
  )
}
