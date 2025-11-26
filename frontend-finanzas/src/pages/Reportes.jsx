// src/pages/Reportes.jsx - Versión Completa con Widgets
import { useState, useEffect, useContext } from 'react'
import { FinanzasContext } from '../context/FinanzasContext'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title } from 'chart.js'
import { Doughnut, Line, Bar } from 'react-chartjs-2'
import { FaChartPie, FaChartLine, FaTable, FaArrowUp, FaArrowDown, FaCalendarAlt, FaClock } from 'react-icons/fa'

// Registrar componentes de Chart.js
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title)

export default function Reportes() {
  const { transacciones, categorias } = useContext(FinanzasContext)
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState('mes')
  const [transaccionesFiltradas, setTransaccionesFiltradas] = useState([])

  useEffect(() => {
    filtrarTransacciones()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transacciones, periodoSeleccionado])

  const filtrarTransacciones = () => {
    const ahora = new Date()
    let filtradas = transacciones

    if (periodoSeleccionado === 'semana') {
      const hace7Dias = new Date(ahora.getTime() - 7 * 24 * 60 * 60 * 1000)
      filtradas = transacciones.filter(t => new Date(t.fecha) >= hace7Dias)
    } else if (periodoSeleccionado === 'mes') {
      filtradas = transacciones.filter(t => {
        const fecha = new Date(t.fecha)
        return fecha.getMonth() === ahora.getMonth() && fecha.getFullYear() === ahora.getFullYear()
      })
    } else if (periodoSeleccionado === 'trimestre') {
      const tresMesesAtras = new Date(ahora.getFullYear(), ahora.getMonth() - 3, 1)
      filtradas = transacciones.filter(t => new Date(t.fecha) >= tresMesesAtras)
    } else if (periodoSeleccionado === 'anio') {
      filtradas = transacciones.filter(t => new Date(t.fecha).getFullYear() === ahora.getFullYear())
    }

    setTransaccionesFiltradas(filtradas)
  }

  // Calcular totales
  const totalIngresos = transaccionesFiltradas
    .filter(t => t.tipo === 'ingreso')
    .reduce((sum, t) => sum + Number(t.monto), 0)

  const totalEgresos = transaccionesFiltradas
    .filter(t => t.tipo === 'egreso')
    .reduce((sum, t) => sum + Number(t.monto), 0)

  const balance = totalIngresos - totalEgresos

  // Gastos por categoría
  const gastosPorCategoria = {}
  transaccionesFiltradas
    .filter(t => t.tipo === 'egreso')
    .forEach(t => {
      const cat = categorias.find(c => c.id === t.categoria_id)
      const nombreCat = cat?.nombre || 'Sin categoría'
      gastosPorCategoria[nombreCat] = (gastosPorCategoria[nombreCat] || 0) + Number(t.monto)
    })

  const topCategorias = Object.entries(gastosPorCategoria)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  // Datos para gráfico de dona - Distribución de gastos (se actualiza con filtros)
  const donutLabels = Object.keys(gastosPorCategoria)
  const donutData = Object.values(gastosPorCategoria)
  const coloresDonut = ['#3B82F6', '#10B981', '#FBBF24', '#EF4444', '#8B5CF6', '#06B6D4', '#A855F7', '#F97316', '#EC4899', '#14B8A6']
  
  const chartDataDonut = {
    labels: donutLabels,
    datasets: [
      {
        label: 'Distribución de Gastos',
        data: donutData,
        backgroundColor: coloresDonut.slice(0, donutLabels.length),
        borderColor: '#FFFFFF',
        borderWidth: 2,
      },
    ],
  }

  const donutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          boxWidth: 12,
          padding: 15,
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || ''
            const value = context.parsed || 0
            const total = context.dataset.data.reduce((a, b) => a + b, 0)
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0
            return `${label}: Q${value.toFixed(2)} (${percentage}%)`
          }
        }
      }
    },
    cutout: '65%',
  }

  // Datos para gráfico de barras - Comparativa últimos 6 meses
  const obtenerUltimos6Meses = () => {
    const meses = []
    const ahora = new Date()
    for (let i = 5; i >= 0; i--) {
      const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1)
      meses.push({
        mes: fecha.toLocaleString('es-ES', { month: 'short' }),
        mesNumero: fecha.getMonth(),
        anio: fecha.getFullYear()
      })
    }
    return meses
  }

  const meses = obtenerUltimos6Meses()
  const ingresosPorMes = meses.map(m => {
    return transacciones
      .filter(t => {
        const fecha = new Date(t.fecha)
        return t.tipo === 'ingreso' && 
               fecha.getMonth() === m.mesNumero && 
               fecha.getFullYear() === m.anio
      })
      .reduce((sum, t) => sum + Number(t.monto), 0)
  })

  const egresosPorMes = meses.map(m => {
    return transacciones
      .filter(t => {
        const fecha = new Date(t.fecha)
        return t.tipo === 'egreso' && 
               fecha.getMonth() === m.mesNumero && 
               fecha.getFullYear() === m.anio
      })
      .reduce((sum, t) => sum + Number(t.monto), 0)
  })

  // Datos para gráfico de barras
  const chartDataBarras = {
    labels: meses.map(m => m.mes),
    datasets: [
      {
        label: 'Ingresos',
        data: ingresosPorMes,
        backgroundColor: '#3B82F6',
        borderRadius: 6,
      },
      {
        label: 'Egresos',
        data: egresosPorMes,
        backgroundColor: '#10B981',
        borderRadius: 6,
      },
    ],
  }

  const barrasOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `${context.dataset.label}: Q${context.parsed.y.toFixed(2)}`
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
      },
      y: {
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          callback: function(value) {
            return 'Q' + value
          }
        }
      },
    },
  }

  // Widget de categorías principales
  const actividadCategorias = topCategorias.map(([nombre, monto]) => {
    const total = Object.values(gastosPorCategoria).reduce((a, b) => a + b, 0)
    const porcentaje = total > 0 ? (monto / total * 100).toFixed(1) : 0
    return { nombre, monto, porcentaje }
  })

  // Transacciones recientes
  const transaccionesRecientes = [...transaccionesFiltradas]
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
    .slice(0, 5)

  return (
    <>
      <div className="reportes-page">
        {/* Header */}
        <div className="reportes-header mb-4">
          <div>
            <h2 className="reportes-title">
              <FaChartLine className="me-2" style={{ color: '#3B82F6' }} />
              Reportes Financieros
            </h2>
            <p className="reportes-subtitle">
              Análisis detallado de tus ingresos, gastos y tendencias
            </p>
          </div>
          <div className="reportes-filters">
            <div className="btn-group" role="group">
              <button
                className={`btn btn-filter ${periodoSeleccionado === 'semana' ? 'active' : ''}`}
                onClick={() => setPeriodoSeleccionado('semana')}
              >
                7 días
              </button>
              <button
                className={`btn btn-filter ${periodoSeleccionado === 'mes' ? 'active' : ''}`}
                onClick={() => setPeriodoSeleccionado('mes')}
              >
                30 días
              </button>
              <button
                className={`btn btn-filter ${periodoSeleccionado === 'trimestre' ? 'active' : ''}`}
                onClick={() => setPeriodoSeleccionado('trimestre')}
              >
                3 meses
              </button>
              <button
                className={`btn btn-filter ${periodoSeleccionado === 'anio' ? 'active' : ''}`}
                onClick={() => setPeriodoSeleccionado('anio')}
              >
                12 meses
              </button>
            </div>
          </div>
        </div>

        {/* Sección de gráficos - Comparativa y Distribución */}
        <div className="row g-4 mb-4">
          {/* Comparativa Mensual */}
          <div className="col-xl-8">
            <div className="chart-card">
              <div className="chart-card-header">
                <div>
                  <h5 className="chart-card-title">Comparativa Mensual</h5>
                  <p className="chart-card-subtitle">Últimos 6 meses</p>
                </div>
                <span className="filter-badge">Últimos 6 meses</span>
              </div>
              <div className="chart-card-body">
                <div style={{ height: '320px' }}>
                  <Bar data={chartDataBarras} options={barrasOptions} />
                </div>
              </div>
            </div>
          </div>

          {/* Distribución de Gastos - Gráfico Circular */}
          <div className="col-xl-4">
            <div className="chart-card">
              <div className="chart-card-header">
                <div>
                  <h5 className="chart-card-title">
                    <FaChartPie className="me-2" style={{ color: '#3B82F6' }} />
                    Distribución de Gastos
                  </h5>
                  <p className="chart-card-subtitle">Por categoría</p>
                </div>
              </div>
              <div className="chart-card-body">
                {donutLabels.length > 0 ? (
                  <div style={{ height: '320px' }}>
                    <Doughnut data={chartDataDonut} options={donutOptions} />
                  </div>
                ) : (
                  <div className="empty-state">
                    <p className="text-muted">No hay gastos registrados</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sección de Evolución Mensual y Categorías */}
        <div className="row g-4 mb-4">
          {/* Evolución Mensual - Gráfico de Líneas */}
          <div className="col-xl-8">
            <div className="chart-card">
              <div className="chart-card-header">
                <div>
                  <h5 className="chart-card-title">
                    <FaChartLine className="me-2" style={{ color: '#3B82F6' }} />
                    Evolución Mensual
                  </h5>
                  <p className="chart-card-subtitle">Ingresos vs Egresos (últimos 6 meses)</p>
                </div>
              </div>
              <div className="chart-card-body">
                <div style={{ height: '320px' }}>
                  <Line data={{
                    labels: meses.map(m => `${m.mes} ${m.anio}`),
                    datasets: [
                      {
                        label: 'Ingresos',
                        data: ingresosPorMes,
                        borderColor: '#3B82F6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        tension: 0.4,
                        fill: true,
                      },
                      {
                        label: 'Egresos',
                        data: egresosPorMes,
                        borderColor: '#10B981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        tension: 0.4,
                        fill: true,
                      },
                    ],
                  }} options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                      },
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: {
                          callback: function(value) {
                            return 'Q' + value.toFixed(0)
                          }
                        }
                      }
                    }
                  }} />
                </div>
              </div>
            </div>
          </div>

          {/* Categorías Principales */}
          <div className="col-xl-4">
            <div className="widget-card">
              <div className="widget-header">
                <h5 className="widget-title">Categorías Principales</h5>
                <span className="widget-badge">{actividadCategorias.length} categorías</span>
              </div>
              <div className="widget-body">
                {actividadCategorias.length > 0 ? (
                  actividadCategorias.map((cat, index) => (
                    <div key={index} className="category-item">
                      <div className="category-info">
                        <span className="category-name">{cat.nombre}</span>
                        <span className="category-amount">Q{cat.monto.toFixed(2)}</span>
                      </div>
                      <div className="category-progress">
                        <div 
                          className="category-progress-bar" 
                          style={{ 
                            width: `${cat.porcentaje}%`,
                            backgroundColor: ['#3B82F6', '#10B981', '#FBBF24', '#EF4444', '#8B5CF6'][index]
                          }}
                        ></div>
                      </div>
                      <span className="category-percentage">{cat.porcentaje}%</span>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">
                    <p className="text-muted">No hay gastos registrados</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabla de transacciones recientes */}
        <div className="row g-4">
          <div className="col-12">
            <div className="table-card">
              <div className="table-card-header">
                <div>
                  <h5 className="table-card-title">
                    <FaClock className="me-2" style={{ color: '#3B82F6' }} />
                    Transacciones Recientes
                  </h5>
                  <p className="table-card-subtitle">Últimas {transaccionesRecientes.length} transacciones</p>
                </div>
                <button className="btn btn-primary">
                  Ver todas
                </button>
              </div>
              <div className="table-card-body" style={{ padding: '0' }}>
                {transaccionesRecientes.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table-pro">
                      <thead>
                        <tr>
                          <th>Fecha</th>
                          <th>Descripción</th>
                          <th>Categoría</th>
                          <th>Tipo</th>
                          <th className="text-end">Monto</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transaccionesRecientes.map((t) => {
                          const categoria = categorias.find(c => c.id === t.categoria_id)
                          return (
                            <tr key={t.id}>
                              <td>
                                <div className="date-cell">
                                  <FaCalendarAlt className="me-2 text-muted" />
                                  {new Date(t.fecha).toLocaleDateString('es-ES', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric'
                                  })}
                                </div>
                              </td>
                              <td className="fw-medium">{t.descripcion || 'Sin descripción'}</td>
                              <td>
                                <span className="badge-category">{categoria?.nombre || 'Sin categoría'}</span>
                              </td>
                              <td>
                                <span className={`badge-type ${t.tipo === 'ingreso' ? 'badge-ingreso' : 'badge-egreso'}`}>
                                  {t.tipo === 'ingreso' ? <FaArrowDown className="me-1" /> : <FaArrowUp className="me-1" />}
                                  {t.tipo === 'ingreso' ? 'Ingreso' : 'Egreso'}
                                </span>
                              </td>
                              <td className="text-end">
                                <span className={`amount ${t.tipo === 'ingreso' ? 'amount-positive' : 'amount-negative'}`}>
                                  {t.tipo === 'ingreso' ? '+' : '-'}Q{Number(t.monto).toFixed(2)}
                                </span>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty-state">
                    <p className="text-muted">No hay transacciones para mostrar</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .reportes-page {
          padding: 2rem 2.5rem;
          max-width: 1920px;
          margin: 0 auto;
          min-height: calc(100vh - 60px);
        }

        .reportes-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .reportes-title {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1F2937;
          margin: 0;
        }

        .reportes-subtitle {
          color: #6B7280;
          margin: 0.25rem 0 0 0;
          font-size: 0.9375rem;
        }

        .reportes-filters .btn-filter {
          padding: 0.5rem 1.25rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: #6B7280;
          background: #FFFFFF;
          border: 1px solid #E5E7EB;
          transition: all 0.2s;
        }

        .reportes-filters .btn-filter:hover {
          color: #3B82F6;
          border-color: #3B82F6;
          background: #E0F2FE;
        }

        .reportes-filters .btn-filter.active {
          color: white;
          background: #3B82F6;
          border-color: #3B82F6;
        }

        .chart-card,
        .widget-card,
        .table-card {
          background: #FFFFFF;
          border-radius: 20px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          overflow: hidden;
        }

        .chart-card-header,
        .widget-header,
        .table-card-header {
          padding: 1.25rem 1.75rem;
          border-bottom: 1px solid #F1F5F9;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .chart-card-title,
        .widget-title,
        .table-card-title {
          font-size: 1.125rem;
          font-weight: 600;
          color: #1F2937;
          margin: 0;
        }

        .chart-card-subtitle,
        .table-card-subtitle {
          font-size: 0.8125rem;
          color: #6B7280;
          margin: 0.25rem 0 0 0;
        }

        .chart-card-body,
        .widget-body,
        .table-card-body {
          padding: 1.5rem 1.75rem;
        }

        .filter-badge {
          padding: 0.25rem 0.75rem;
          background: #E0F2FE;
          border-radius: 12px;
          font-size: 0.8125rem;
          font-weight: 500;
          color: #3B82F6;
        }

        .widget-badge {
          padding: 0.25rem 0.75rem;
          background: #E0F2FE;
          border-radius: 12px;
          font-size: 0.8125rem;
          font-weight: 500;
          color: #3B82F6;
        }

        .category-item {
          padding: 1rem 0;
          border-bottom: 1px solid #F1F5F9;
        }

        .category-item:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .category-item:first-child {
          padding-top: 0;
        }

        .category-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .category-name {
          font-size: 0.875rem;
          font-weight: 500;
          color: #6B7280;
        }

        .category-amount {
          font-size: 0.875rem;
          font-weight: 600;
          color: #1F2937;
        }

        .category-progress {
          height: 6px;
          background: #F1F5F9;
          border-radius: 3px;
          overflow: hidden;
          margin-bottom: 0.375rem;
        }

        .category-progress-bar {
          height: 100%;
          border-radius: 3px;
          transition: width 0.3s ease;
        }

        .category-percentage {
          font-size: 0.75rem;
          color: #6B7280;
          font-weight: 500;
        }

        .table-pro {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
        }

        .table-pro thead th {
          background: #F8FAFC;
          padding: 1rem 1.25rem;
          font-size: 0.8125rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #6B7280;
          border-bottom: 1px solid #E5E7EB;
        }

        .table-pro tbody td {
          padding: 1rem 1.25rem;
          font-size: 0.875rem;
          color: #1F2937;
          border-bottom: 1px solid #F1F5F9;
        }

        .table-pro tbody tr:hover {
          background: #F8FAFC;
        }

        .date-cell {
          display: flex;
          align-items: center;
          font-size: 0.8125rem;
        }

        .badge-category {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          background: #F1F5F9;
          border-radius: 12px;
          font-size: 0.8125rem;
          font-weight: 500;
          color: #6B7280;
        }

        .badge-type {
          display: inline-flex;
          align-items: center;
          padding: 0.375rem 0.875rem;
          border-radius: 14px;
          font-size: 0.8125rem;
          font-weight: 600;
        }

        .badge-ingreso {
          background: #D1FAE5;
          color: #10B981;
        }

        .badge-egreso {
          background: #FEE2E2;
          color: #EF4444;
        }

        .amount {
          font-weight: 600;
          font-size: 0.9375rem;
        }

        .amount-positive {
          color: #10B981;
        }

        .amount-negative {
          color: #EF4444;
        }

        .btn-primary {
          background: #3B82F6;
          border-color: #3B82F6;
          color: white;
          padding: 0.5rem 1.25rem;
          border-radius: 8px;
          font-weight: 500;
        }

        .btn-primary:hover {
          background: #2563EB;
          border-color: #2563EB;
        }

        .empty-state {
          text-align: center;
          padding: 3rem 1rem;
        }

        @media (max-width: 768px) {
          .reportes-page {
            padding: 1.5rem;
          }

          .reportes-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .reportes-filters {
            width: 100%;
          }

          .reportes-filters .btn-group {
            width: 100%;
            display: flex;
          }

          .reportes-filters .btn-filter {
            flex: 1;
            padding: 0.5rem 0.5rem;
            font-size: 0.8125rem;
          }
        }
      `}</style>
    </>
  )
}
