import { useFinanzas } from '../hooks/useFinanzas'

export default function ResumenFinanciero({ ingresos: ingresosProps, egresos: egresosProps }) {
  const { transacciones, presupuestos, totalCuotasDeudas } = useFinanzas()

  // Usar props si están disponibles, sino calcular desde transacciones
  const ingresos = ingresosProps !== undefined 
    ? ingresosProps 
    : transacciones.filter(t => t.tipo === 'ingreso').reduce((acc, t) => acc + Number(t.monto), 0)

  const egresos = egresosProps !== undefined
    ? egresosProps
    : transacciones.filter(t => t.tipo === 'egreso').reduce((acc, t) => acc + Number(t.monto), 0)

  const egresosTotales = egresos + (totalCuotasDeudas || 0)

  const saldo = ingresos - egresosTotales

  // Presupuesto actual (si existe)
  const presupuestoActual = presupuestos?.length ? presupuestos[0] : null
  const presupuesto = presupuestoActual ? Number(presupuestoActual.monto) : 0
  const restante = presupuesto - egresosTotales
  const porcentaje = presupuesto ? (egresosTotales / presupuesto) * 100 : 0

  // Fecha actual
  const fecha = new Date()
  const nombreMes = fecha.toLocaleString('es-ES', { month: 'long' })
  const año = fecha.getFullYear()

  // Determinar color según porcentaje
  const colorBarra =
    porcentaje >= 90
      ? '#dc3545' // rojo
      : porcentaje >= 60
      ? '#ff8800' // naranja
      : '#198754' // verde

  const colorTexto =
    porcentaje >= 90
      ? 'text-danger'
      : porcentaje >= 60
      ? 'text-warning'
      : 'text-success'

  return (
    <>
      {/* Tarjetas principales */}
      <div className="row text-center mb-3 g-3">
        <div className="col-12">
          <div className="card bg-primary text-white shadow-sm p-3">
            <h6 className="mb-2">Ingresos</h6>
            <h4 className="mb-0">Q{ingresos.toFixed(2)}</h4>
          </div>
        </div>
        <div className="col-12">
          <div className="card bg-danger text-white shadow-sm p-3">
            <h6 className="mb-2">Egresos</h6>
            <h4 className="mb-0">Q{egresosTotales.toFixed(2)}</h4>
            {totalCuotasDeudas > 0 && (
              <small className="opacity-75 mt-2 d-block">
                Incluye cuotas: Q{(totalCuotasDeudas || 0).toFixed(2)}
              </small>
            )}
          </div>
        </div>
        <div className="col-12">
          <div className={`card text-white shadow-sm p-3 ${saldo >= 0 ? 'bg-success' : 'bg-warning'}`}>
            <h6 className="mb-2">Saldo</h6>
            <h4 className="mb-0">Q{saldo.toFixed(2)}</h4>
          </div>
        </div>
      </div>

      {/* Tarjeta de presupuesto (solo si existe) */}
      {presupuesto > 0 && (
        <div
          className="card text-dark shadow-sm p-4 mb-4"
          style={{ backgroundColor: '#ffc107' }}
        >
          <h5 className="fw-bold mb-3">
            <i className="bi bi-wallet2 me-2"></i>
            Presupuesto ({nombreMes} de {año})
          </h5>
          <h4>Q. {presupuesto.toFixed(2)}</h4>

          {/* Barra de progreso */}
          <div className="progress my-2" style={{ height: '8px', backgroundColor: '#e9ecef' }}>
            <div
              className="progress-bar"
              role="progressbar"
              style={{
                width: `${Math.min(porcentaje, 100)}%`,
                backgroundColor: colorBarra,
                transition: 'width 0.6s ease'
              }}
              aria-valuenow={porcentaje}
              aria-valuemin="0"
              aria-valuemax="100"
            ></div>
          </div>

          {/* Texto restante o exceso */}
          {restante >= 0 ? (
            <>
              <p className={`fw-bold mt-2 ${colorTexto}`}>
                Restante: Q. {restante.toFixed(2)}
              </p>
              <small className="text-muted">
                ({porcentaje.toFixed(1)}% del presupuesto usado)
              </small>
            </>
          ) : (
            <>
              <p className="fw-bold mt-2 text-danger">
                Excedido por Q. {Math.abs(restante).toFixed(2)}
              </p>
              <small className="text-danger">
                ({porcentaje.toFixed(1)}% del presupuesto gastado)
              </small>
            </>
          )}
        </div>
      )}
    </>
  )
}
