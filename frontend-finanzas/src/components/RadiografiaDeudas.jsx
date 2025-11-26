import { useEffect, useMemo, useState } from 'react'
import {
  FaRobot,
  FaPlusCircle,
  FaTrashAlt,
  FaChartLine,
  FaBalanceScale,
  FaBullseye,
  FaBrain,
  FaFlagCheckered
} from 'react-icons/fa'
import './RadiografiaDeudas.css'

const SUGERENCIAS_CATEGORIA = {
  supermercado: [
    'Planifica menús semanales y compra con lista cerrada.',
    'Aprovecha mercados locales y ofertas de mayoreo para los básicos.'
  ],
  restaurantes: [
    'Reduce pedidos a domicilio a un día fijo por semana.',
    'Recrea tus platillos favoritos en casa y asigna un presupuesto “salidas”.'
  ],
  transporte: [
    'Comparte viajes o combina transporte público con caminatas cortas.',
    'Evalúa un plan de gasolina con precio fijo o carga en días de descuento.'
  ],
  'servicios básicos': [
    'Cambia a focos LED y desconecta equipos en modo standby.',
    'Negocia paquetes combinados de internet/telefonía para reducir tarifas.'
  ],
  entretenimiento: [
    'Alterna suscripciones de streaming mes a mes en lugar de mantener todas activas.',
    'Organiza actividades gratuitas al aire libre o en casa con amigos.'
  ],
  default: [
    'Asigna un tope semanal por categoría y monitorea desde el celular.',
    'Pregunta “¿lo necesito ahora o puedo programarlo después de pagar deudas?” antes de cada compra.'
  ]
}

const APPS_GRATIS = [
  { nombre: 'Fintonic', descripcion: 'Clasifica automáticamente tus gastos y envía alertas de movimientos inusuales.' },
  { nombre: 'Money Manager', descripcion: 'Registra gastos con plantillas rápidas y reportes visuales amigables.' },
  { nombre: 'Bluecoins', descripcion: 'Configura presupuestos por categoría y sincroniza con la nube sin costo.' },
  { nombre: 'Notion (plantillas financieras)', descripcion: 'Crea tableros personalizados para controlar objetivos y recordatorios.' }
]

const HACKS_MENTALES = {
  trampas: [
    'La ilusión del “merecido”: después de un día pesado, premiarte con compras impulsivas.',
    'El pago mínimo engañoso: pensar que estar al corriente es suficiente aunque la deuda crezca.',
    'El optimismo mágico: asumir que “el próximo mes gano más” y posponer ajustes.',
    'Compararte con otros: gastar para encajar, aunque tu presupuesto diga lo contrario.',
    'El efecto ancla: engancharse a precios inflados y no buscar alternativas.',
    'Compras por urgencia emocional: buscar alivio inmediato con gastos no planificados.',
    'El olvido digital: suscripciones y débitos automáticos que ya no usas.'
  ],
  tecnicas: [
    'Regla de las 48 horas: cualquier compra no esencial debe esperar dos días para validar si sigue siendo necesaria.',
    'Sobres digitales: crea cuentas o “buckets” separados para cada objetivo y gasta solo lo asignado.',
    'Listas gatillo: antes de entrar a una tienda física o virtual, escribe exactamente qué vas a comprar.',
    'Comparte tu meta con alguien de confianza para mantener rendición de cuentas.',
    'Cambia la narrativa: en lugar de “no puedo comprarlo”, di “estoy eligiendo mi libertad financiera”.'
  ],
  recompensas: [
    'Agenda un día libre de deudas: actividades gratuitas como caminatas, picnic o maratón de películas.',
    'Crea un termómetro visual y celebra cuando avances 10%: música a todo volumen, cocinar tu platillo favorito.',
    'Regálate tiempo: una tarde sin redes, lectura o journaling para reconocer tus logros.',
    'Intercambia recompensas con amigos o familia, por ejemplo, un masaje o ayuda con una tarea.'
  ]
}

const crearDeudaVacia = (index) => ({
  id: `${Date.now()}-${index}`,
  nombre: '',
  monto: '',
  tasa: '',
  cuota: ''
})

const normalizarDeudaBase = (deuda, index) => ({
  id: `persist-${deuda.id ?? index}`,
  referenciaId: deuda.id,
  nombre: deuda.nombre || `Deuda ${index + 1}`,
  monto: deuda.monto != null ? deuda.monto.toString() : '',
  tasa: deuda.tasa_anual != null ? deuda.tasa_anual.toString() : '',
  cuota: deuda.cuota_mensual != null ? deuda.cuota_mensual.toString() : '',
  saldo: deuda.saldo_actual != null ? deuda.saldo_actual : deuda.monto
})

const formatearMoneda = (valor) =>
  Number.isFinite(valor)
    ? valor.toLocaleString('es-GT', {
        style: 'currency',
        currency: 'GTQ',
        minimumFractionDigits: 2
      })
    : '—'

const formatearPorcentaje = (valor) =>
  Number.isFinite(valor) ? `${valor.toFixed(2)}%` : '—'

const describirMeses = (meses) => {
  if (!Number.isFinite(meses) || meses <= 0) return 'Sin estimación'
  if (meses < 1) return 'Menos de un mes'
  const anios = Math.floor(meses / 12)
  const mesesRestantes = meses % 12
  const partes = []
  if (anios > 0) partes.push(`${anios} año${anios === 1 ? '' : 's'}`)
  if (mesesRestantes > 0) partes.push(`${mesesRestantes} mes${mesesRestantes === 1 ? '' : 'es'}`)
  return partes.length > 0 ? partes.join(' y ') : '1 mes'
}

const construirHistoria = ({ totalDeuda, tasaPromedio, cuotaTotal, tiempoEstimadoMeses, deudaMayorTasa }) => {
  if (!Number.isFinite(totalDeuda)) return ''

  const tiempoTexto = tiempoEstimadoMeses ? describirMeses(tiempoEstimadoMeses) : 'un tiempo no definido'
  const intro = `En total, tus compromisos suman ${formatearMoneda(totalDeuda)} con una tasa promedio cercana al ${formatearPorcentaje(
    tasaPromedio
  )}.`
  const cuerpo = cuotaTotal
    ? ` Si mantienes las cuotas actuales de ${formatearMoneda(cuotaTotal)} al mes, tardarías aproximadamente ${tiempoTexto} en liquidarlas.`
    : ' Aún no hay una cuota mensual definida, por lo que el tiempo de pago está abierto.'
  const foco = deudaMayorTasa
    ? ` La deuda que más presión genera ahora es ${deudaMayorTasa.nombre || 'tu tasa más alta'}, cercana al ${formatearPorcentaje(
        deudaMayorTasa.tasa
      )}; priorizarla liberará flujo más rápido.`
    : ''

  return `${intro}${cuerpo}${foco}`
}

const construirCalendario = (orden, cuotaFallback, enfoqueLabel) => {
  let inicio = 1
  return orden.map((deuda) => {
    const cuota = deuda.cuota > 0 ? deuda.cuota : cuotaFallback
    const meses = Math.max(1, Math.ceil((deuda.monto || cuotaFallback) / Math.max(cuota, 1)))
    const fin = inicio + meses - 1
    const rango = inicio === fin ? `Mes ${inicio}` : `Mes ${inicio} - ${fin}`
    const etiqueta = deuda.nombre || deuda.etiqueta
    const detalle = `Enfócate en ${etiqueta} (${enfoqueLabel}) destinando ${formatearMoneda(
      cuota
    )} cada mes hasta liberarla.`
    const resultado = { rango, detalle }
    inicio = fin + 1
    return resultado
  })
}

const construirEstrategiasPsicologicas = (analisis) => {
  if (!analisis) return null
  const { deudas, cuotaTotal, ratioCuota } = analisis
  if (!deudas?.length) return null

  const ordenAvalancha = [...deudas].sort((a, b) => b.tasa - a.tasa)
  const ordenBolaNieve = [...deudas].sort((a, b) => a.monto - b.monto)
  const cuotaFallback = cuotaTotal / Math.max(deudas.length, 1)

  const pasosAvalancha = ordenAvalancha.map((deuda, index) => {
    const intensidad =
      index === 0
        ? 'Dirige tu pago extra a esta deuda hasta dejarla en cero.'
        : 'Mantén el mínimo y suma el excedente liberado.'
    const etiqueta = deuda.nombre || deuda.etiqueta
    return `${index + 1}. ${etiqueta}: ${formatearMoneda(deuda.cuota)} al mes (tasa ${formatearPorcentaje(
      deuda.tasa
    )}). ${intensidad}`
  })

  const pasosBolaNieve = ordenBolaNieve.map((deuda, index) => {
    const intensidad =
      index === 0
        ? 'Logra una victoria rápida para motivarte.'
        : 'Cuando termines la anterior, agrega su cuota a la siguiente.'
    const etiqueta = deuda.nombre || deuda.etiqueta
    return `${index + 1}. ${etiqueta}: ${formatearMoneda(deuda.cuota)} al mes (saldo ${formatearMoneda(
      deuda.monto
    )}). ${intensidad}`
  })

  const calendarioAvalancha = construirCalendario(ordenAvalancha, cuotaFallback, 'tasa más alta')
  const calendarioBolaNieve = construirCalendario(ordenBolaNieve, cuotaFallback, 'saldo más pequeño')

  const recomendacion =
    ratioCuota >= 0.07
      ? {
          tipo: 'Avalancha',
          personalidad: 'Estratega analítico',
          motivo:
            'Tu carga mensual es alta. Priorizar intereses te dará ahorro inmediato y sensación de control.'
        }
      : {
          tipo: 'Bola de nieve',
          personalidad: 'Motivador por logros',
          motivo:
            'Tu carga es manejable. Celebrar deudas saldadas rápido refuerza el hábito y mantiene el ritmo.'
        }

  return {
    avalancha: {
      resumen: 'Ataca primero las tasas más altas para reducir intereses.',
      pasos: pasosAvalancha,
      calendario: calendarioAvalancha
    },
    bolaNieve: {
      resumen: 'Elimina los saldos pequeños para acumular victorias psicológicas.',
      pasos: pasosBolaNieve,
      calendario: calendarioBolaNieve
    },
    recomendacion
  }
}

const construirPresupuestoAntifracasos = (analisis) => {
  if (!analisis) return null
  const { ratioCuota, deudas } = analisis

  let porcentajes
  let explicacion
  if (ratioCuota >= 0.08) {
    porcentajes = { esenciales: 60, variables: 25, prescindibles: 15 }
    explicacion =
      'Hoy el peso de las deudas es alto. Damos más espacio a lo esencial y protegemos 15% para gastos prescindibles sin culpa.'
  } else if (ratioCuota <= 0.04) {
    porcentajes = { esenciales: 50, variables: 32, prescindibles: 18 }
    explicacion =
      'Tu deuda está bajo control. Podemos ampliar variables y dejar un margen cómodo para experiencias y ahorro.'
  } else {
    porcentajes = { esenciales: 55, variables: 28, prescindibles: 17 }
    explicacion =
      'Balance flexible: mantén estructura, pero conserva espacio para disfrutar sin sabotear tu plan.'
  }

  const automatizacion = [
    'Programa transferencias automáticas el día después de recibir tu salario para cubrir deudas prioritarias.',
    'Separa una cuenta digital sin tarjeta para metas de ahorro y evita tocarla impulsivamente.',
    'Agenda un bloque semanal de 15 minutos (“viernes de presupuesto”) para ajustar variables antes de gastar.'
  ]

  const prioridadPagos = deudas
    .slice()
    .sort((a, b) => b.tasa - a.tasa)
    .map(
      (deuda, index) =>
        `${index + 1}. ${deuda.etiqueta}: ${formatearMoneda(deuda.cuota)} / mes (tasa ${formatearPorcentaje(
          deuda.tasa
        )}).`
    )

  return {
    porcentajes,
    explicacion,
    automatizacion,
    prioridadPagos
  }
}

const construirFugasDeDinero = (transacciones = []) => {
  const ahora = new Date()
  const hace30Dias = new Date(ahora.getTime() - 30 * 24 * 60 * 60 * 1000)
  const gastosUltimoMes = transacciones.filter((t) => {
    if (t.tipo !== 'egreso') return false
    const fecha = new Date(t.fecha)
    return Number.isFinite(fecha.getTime()) && fecha >= hace30Dias
  })

  if (!gastosUltimoMes.length) {
    return {
      total: 0,
      fugas: [],
      apps: APPS_GRATIS
    }
  }

  const acumulado = {}
  gastosUltimoMes.forEach((t) => {
    const categoria = (t.categoria_nombre || 'Gasto general').toLowerCase()
    acumulado[categoria] = (acumulado[categoria] || 0) + Number(t.monto || 0)
  })

  const ordenadas = Object.entries(acumulado)
    .map(([categoria, monto]) => ({
      categoria,
      monto
    }))
    .sort((a, b) => b.monto - a.monto)

  const total = ordenadas.reduce((sum, item) => sum + item.monto, 0)

  const fugas = ordenadas.slice(0, 5).map(({ categoria, monto }) => {
    const clave = categoria.toLowerCase()
    const sugerencias = SUGERENCIAS_CATEGORIA[clave] || SUGERENCIAS_CATEGORIA.default
    return {
      categoria: categoria.replace(/^\w/, (c) => c.toUpperCase()),
      monto,
      porcentaje: total ? (monto / total) * 100 : 0,
      alternativas: sugerencias
    }
  })

  return {
    total,
    fugas,
    apps: APPS_GRATIS
  }
}

const construirEscenariosLibertad = (analisis) => {
  if (!analisis?.cuotaTotal || analisis.cuotaTotal <= 0) return null
  const { totalDeuda, cuotaTotal, interesMensualTotal, tiempoEstimadoMeses } = analisis
  const baseMeses = tiempoEstimadoMeses || Math.ceil(totalDeuda / cuotaTotal)

  const escenariosConfig = [
    {
      nombre: 'Escenario 1 · Pago mínimo',
      factor: 1,
      descripcion: 'Sigues con la cuota actual sin cambios.'
    },
    {
      nombre: 'Escenario 2 · +10% mensual',
      factor: 1.1,
      descripcion: 'Aumentas tus pagos un 10% usando ingresos variables o recortes suaves.'
    },
    {
      nombre: 'Escenario 3 · +25% mensual',
      factor: 1.25,
      descripcion: 'Priorizas la libertad: destinas 25% extra aprovechando fugas detectadas.'
    }
  ]

  const escenarios = escenariosConfig.map((escenario) => {
    const cuota = cuotaTotal * escenario.factor
    if (!Number.isFinite(cuota) || cuota <= 0) {
      return {
        ...escenario,
        cuota,
        meses: null,
        horizonte: 'Sin estimación',
        ahorroMeses: 0,
        ahorroIntereses: 0
      }
    }
    const meses = Math.ceil(totalDeuda / cuota)
    const ahorroMeses = Math.max(0, baseMeses - meses)
    const ahorroIntereses = Math.max(0, ahorroMeses * interesMensualTotal)

    return {
      ...escenario,
      cuota,
      meses,
      horizonte: describirMeses(meses),
      ahorroMeses,
      ahorroIntereses
    }
  })

  return {
    baseMeses,
    horizonteBase: describirMeses(baseMeses),
    escenarios
  }
}

export default function RadiografiaDeudas({ deudasBase = [], transacciones = [] }) {
  const [deudas, setDeudas] = useState([crearDeudaVacia(1)])
  const [analisis, setAnalisis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const totalFilas = deudas.length

  useEffect(() => {
    if (deudasBase.length > 0) {
      setDeudas(deudasBase.map((deuda, index) => normalizarDeudaBase(deuda, index)))
    } else {
      setDeudas([crearDeudaVacia(1)])
    }
  }, [deudasBase])

  const actualizarDeuda = (id, campo, valor) => {
    setDeudas((prev) =>
      prev.map((deuda) =>
        deuda.id === id
          ? {
              ...deuda,
              [campo]: valor
            }
          : deuda
      )
    )
  }

  const agregarDeuda = () => {
    setDeudas((prev) => [...prev, crearDeudaVacia(prev.length + 1)])
  }

  const eliminarDeuda = (id) => {
    if (deudas.length === 1) return
    setDeudas((prev) => prev.filter((deuda) => deuda.id !== id))
  }

  const deudasPreparadas = useMemo(
    () =>
      deudas
        .map((deuda, index) => {
          const monto = parseFloat(deuda.monto) || 0
          const tasa = parseFloat(deuda.tasa) || 0
          const cuota = parseFloat(deuda.cuota) || 0
          const interesMensual = (monto * (tasa / 100)) / 12
          const nombre = deuda.nombre?.trim() || `Deuda ${index + 1}`
          const saldo = parseFloat(deuda.saldo ?? deuda.saldo_actual ?? deuda.monto) || monto
          return {
            ...deuda,
            etiqueta: `Deuda ${index + 1}`,
            nombre,
            monto,
            tasa,
            cuota,
            interesMensual,
            saldo
          }
        })
        .filter((deuda) => deuda.monto > 0 || deuda.cuota > 0 || deuda.tasa > 0),
    [deudas]
  )

  const ejecutarAnalisis = () => {
    setMensaje('')

    if (deudasPreparadas.length === 0) {
      setMensaje('Ingresa al menos una deuda con monto, tasa y cuota para comenzar.')
      setAnalisis(null)
      return
    }

    const deudasValidas = deudasPreparadas.filter((deuda) => deuda.monto > 0 && deuda.cuota > 0)
    if (deudasValidas.length === 0) {
      setMensaje('Cada deuda necesita monto y cuota mayor que cero para proyectar el análisis.')
      setAnalisis(null)
      return
    }

    setLoading(true)

    window.setTimeout(() => {
      const totalDeuda = deudasValidas.reduce((sum, deuda) => sum + deuda.monto, 0)
      const cuotaTotal = deudasValidas.reduce((sum, deuda) => sum + deuda.cuota, 0)
      const interesMensualTotal = deudasValidas.reduce((sum, deuda) => sum + deuda.interesMensual, 0)
      const tasaPromedio =
        deudasValidas.reduce((sum, deuda) => sum + deuda.tasa, 0) / deudasValidas.length
      const tiempoEstimadoMeses = cuotaTotal > 0 ? Math.ceil(totalDeuda / cuotaTotal) : null
      const deudaMayorTasa = deudasValidas.reduce(
        (max, deuda) => (deuda.tasa > max.tasa ? deuda : max),
        deudasValidas[0]
      )
      const historia = construirHistoria({
        totalDeuda,
        tasaPromedio,
        cuotaTotal,
        tiempoEstimadoMeses,
        deudaMayorTasa
      })
      const ratioCuota = totalDeuda > 0 ? cuotaTotal / totalDeuda : 0
      const nivelRiesgo =
        ratioCuota >= 0.08 ? 'alto' : ratioCuota >= 0.05 ? 'moderado' : 'controlado'

      setAnalisis({
        deudas: deudasValidas,
        totalDeuda,
        cuotaTotal,
        interesMensualTotal,
        tasaPromedio,
        tiempoEstimadoMeses,
        ratioCuota,
        nivelRiesgo,
        historia
      })
      setLoading(false)
    }, 500)
  }

  const estrategiasPsicologicas = useMemo(
    () => construirEstrategiasPsicologicas(analisis),
    [analisis]
  )
  const presupuestoAntifracasos = useMemo(
    () => construirPresupuestoAntifracasos(analisis),
    [analisis]
  )
  const fugasDeDinero = useMemo(() => construirFugasDeDinero(transacciones), [transacciones])
  const escenariosLibertad = useMemo(
    () => construirEscenariosLibertad(analisis),
    [analisis]
  )

  return (
    <section className="radiografia-deudas card shadow-sm">
      <div className="card-body">
        <div className="radiografia-header">
          <div>
            <h3>Radiografía de mis Deudas</h3>
            <p className="text-muted mb-0">
              Organiza tus compromisos, simula su peso mensual y activa planes accionables sin perder motivación.
            </p>
          </div>
          <span className="badge bg-primary-subtle text-primary d-inline-flex align-items-center gap-2 px-3 py-2 fw-semibold">
            <FaRobot /> Asistente inteligente
          </span>
        </div>

        <div className="deudas-formulario mt-4">
          {deudas.map((deuda, index) => (
            <div className="deuda-row" key={deuda.id}>
              <header className="deuda-row-header">
                <span className="deuda-etiqueta">Deuda {index + 1}</span>
                {totalFilas > 1 && (
                  <button
                    type="button"
                    className="btn btn-link text-danger p-0"
                    onClick={() => eliminarDeuda(deuda.id)}
                  >
                    <FaTrashAlt /> Quitar
                  </button>
                )}
              </header>
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="form-label">Nombre o institución</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ej. Tarjeta Banco Azul"
                    value={deuda.nombre}
                    onChange={(e) => actualizarDeuda(deuda.id, 'nombre', e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Monto pendiente (Q)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="form-control"
                    placeholder="Ej. 15000"
                    value={deuda.monto}
                    onChange={(e) => actualizarDeuda(deuda.id, 'monto', e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Tasa anual (%)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="form-control"
                    placeholder="Ej. 24"
                    value={deuda.tasa}
                    onChange={(e) => actualizarDeuda(deuda.id, 'tasa', e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Cuota mensual (Q)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="form-control"
                    placeholder="Ej. 1200"
                    value={deuda.cuota}
                    onChange={(e) => actualizarDeuda(deuda.id, 'cuota', e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}

          <button type="button" className="btn btn-outline-primary mt-3" onClick={agregarDeuda}>
            <FaPlusCircle className="me-2" /> Agregar otra deuda
          </button>
        </div>

        {mensaje && <div className="alert alert-warning mt-4">{mensaje}</div>}

        <div className="d-flex flex-wrap gap-3 mt-4">
          <button
            type="button"
            className="btn btn-success d-inline-flex align-items-center gap-2"
            onClick={ejecutarAnalisis}
            disabled={loading}
          >
            <FaRobot />
            {loading ? 'Analizando...' : 'Analizar mis deudas'}
          </button>
        </div>

        {analisis && (
          <div className="resultado-analisis mt-5">
            <div className="row g-4">
              <div className="col-lg-7">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body">
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <h5 className="mb-0">Detalle de deudas</h5>
                      <span className="badge bg-info-subtle text-info d-inline-flex align-items-center gap-2 fw-semibold">
                        <FaChartLine /> Riesgo {analisis.nivelRiesgo}
                      </span>
                    </div>
                    <div className="table-responsive">
                      <table className="table table-sm align-middle mb-0">
                        <thead>
                          <tr>
                            <th>Deuda</th>
                            <th className="text-end">Monto</th>
                            <th className="text-end">Tasa anual</th>
                            <th className="text-end">Cuota</th>
                            <th className="text-end">Interés mensual</th>
                          </tr>
                        </thead>
                        <tbody>
                          {analisis.deudas.map((deuda) => (
                            <tr key={deuda.id}>
                              <td>{deuda.nombre || deuda.etiqueta}</td>
                              <td className="text-end">{formatearMoneda(deuda.monto)}</td>
                              <td className="text-end">{formatearPorcentaje(deuda.tasa)}</td>
                              <td className="text-end">{formatearMoneda(deuda.cuota)}</td>
                              <td className="text-end">{formatearMoneda(deuda.interesMensual)}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr>
                            <th>Total</th>
                            <th className="text-end">{formatearMoneda(analisis.totalDeuda)}</th>
                            <th className="text-end">{formatearPorcentaje(analisis.tasaPromedio)}</th>
                            <th className="text-end">{formatearMoneda(analisis.cuotaTotal)}</th>
                            <th className="text-end">{formatearMoneda(analisis.interesMensualTotal)}</th>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-5">
                <div className="card border-0 shadow-sm h-100 historia-card">
                  <div className="card-body">
                    <h5>Tu historia financiera</h5>
                    <p className="story-text">{analisis.historia}</p>
                    {analisis.tiempoEstimadoMeses && (
                      <div className="metrics-pill">
                        Tiempo estimado: {analisis.tiempoEstimadoMeses} mes
                        {analisis.tiempoEstimadoMeses === 1 ? '' : 'es'}
                      </div>
                    )}
                    <div className="metrics-pill secondary">
                      Carga mensual vs deuda: {(analisis.ratioCuota * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {estrategiasPsicologicas && (
              <div className="prompt-grid two-columns mt-4">
                <div className="prompt-card">
                  <div className="prompt-card-header">
                    <FaBalanceScale className="prompt-icon" />
                    <div>
                      <p className="prompt-title">Estrategia psicológica</p>
                      <span className="prompt-subtitle">Avalancha vs Bola de nieve</span>
                    </div>
                  </div>
                  <div className="prompt-card-body">
                    <p className="prompt-lead">
                      Recomendación: <strong>{estrategiasPsicologicas.recomendacion.tipo}</strong> ·{' '}
                      {estrategiasPsicologicas.recomendacion.personalidad}
                    </p>
                    <p className="text-muted mb-3">{estrategiasPsicologicas.recomendacion.motivo}</p>
                    <div className="prompt-split">
                      <div>
                        <h6>Plan Avalancha</h6>
                        <p className="text-muted small">{estrategiasPsicologicas.avalancha.resumen}</p>
                        <ul className="prompt-list">
                          {estrategiasPsicologicas.avalancha.pasos.map((paso, index) => (
                            <li key={index}>{paso}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h6>Plan Bola de Nieve</h6>
                        <p className="text-muted small">{estrategiasPsicologicas.bolaNieve.resumen}</p>
                        <ul className="prompt-list">
                          {estrategiasPsicologicas.bolaNieve.pasos.map((paso, index) => (
                            <li key={index}>{paso}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="prompt-calendar mt-3">
                      <h6 className="mb-2">Calendario sugerido</h6>
                      <div className="calendar-grid">
                        {estrategiasPsicologicas.recomendacion.tipo === 'Avalancha'
                          ? estrategiasPsicologicas.avalancha.calendario.map((etapa, index) => (
                              <div className="calendar-chip" key={index}>
                                <span className="calendar-range">{etapa.rango}</span>
                                <p className="mb-0">{etapa.detalle}</p>
                              </div>
                            ))
                          : estrategiasPsicologicas.bolaNieve.calendario.map((etapa, index) => (
                              <div className="calendar-chip" key={index}>
                                <span className="calendar-range">{etapa.rango}</span>
                                <p className="mb-0">{etapa.detalle}</p>
                              </div>
                            ))}
                      </div>
                    </div>
                  </div>
                </div>

                {presupuestoAntifracasos && (
                  <div className="prompt-card">
                    <div className="prompt-card-header">
                      <FaBullseye className="prompt-icon" />
                      <div>
                        <p className="prompt-title">Presupuesto anti-fracaso</p>
                        <span className="prompt-subtitle">Divide tu mes sin sentir sacrificio</span>
                      </div>
                    </div>
                    <div className="prompt-card-body">
                      <p className="prompt-lead mb-3">{presupuestoAntifracasos.explicacion}</p>
                      <div className="budget-grid">
                        <div className="budget-chip esenciales">
                          <span>Esenciales</span>
                          <strong>{presupuestoAntifracasos.porcentajes.esenciales}%</strong>
                          <small>Renta, servicios, deuda prioritaria.</small>
                        </div>
                        <div className="budget-chip variables">
                          <span>Variables</span>
                          <strong>{presupuestoAntifracasos.porcentajes.variables}%</strong>
                          <small>Alimentos, transporte, experiencias controladas.</small>
                        </div>
                        <div className="budget-chip prescindibles">
                          <span>Prescindibles</span>
                          <strong>{presupuestoAntifracasos.porcentajes.prescindibles}%</strong>
                          <small>Caprichos y gustos conscientes.</small>
                        </div>
                      </div>
                      <h6 className="mt-3">Automatiza así:</h6>
                      <ul className="prompt-list">
                        {presupuestoAntifracasos.automatizacion.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                      <h6 className="mt-3">Orden de pagos recomendados:</h6>
                      <ul className="prompt-list">
                        {presupuestoAntifracasos.prioridadPagos.map((paso, index) => (
                          <li key={index}>{paso}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="prompt-grid two-columns mt-4">
              <div className="prompt-card">
                <div className="prompt-card-header">
                  <FaBrain className="prompt-icon" />
                  <div>
                    <p className="prompt-title">Detective de fugas</p>
                    <span className="prompt-subtitle">Top 5 gastos que puedes domar</span>
                  </div>
                </div>
                <div className="prompt-card-body">
                  {fugasDeDinero.fugas.length > 0 ? (
                    <>
                      <p className="prompt-lead">
                        Analizamos tus egresos de los últimos 30 días y esto es lo que pesa más.
                      </p>
                      <div className="fugas-list">
                        {fugasDeDinero.fugas.map((fuga, index) => (
                          <div className="fuga-item" key={index}>
                            <div className="fuga-header">
                              <span className="fuga-rank">#{index + 1}</span>
                              <div>
                                <strong>{fuga.categoria}</strong>
                                <small>
                                  {formatearMoneda(fuga.monto)} · {fuga.porcentaje.toFixed(1)}% del gasto
                                </small>
                              </div>
                            </div>
                            <ul className="prompt-list mb-2">
                              {fuga.alternativas.map((alternativa, idx) => (
                                <li key={idx}>{alternativa}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="prompt-lead">Aún no hay gastos registrados en el último mes para analizar.</p>
                  )}
                  <h6 className="mt-3">Apps gratuitas recomendadas:</h6>
                  <ul className="prompt-list">
                    {fugasDeDinero.apps.map((app, index) => (
                      <li key={index}>
                        <strong>{app.nombre}:</strong> {app.descripcion}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="prompt-card">
                <div className="prompt-card-header">
                  <FaBrain className="prompt-icon" />
                  <div>
                    <p className="prompt-title">Hackeo mental anti-recaída</p>
                    <span className="prompt-subtitle">Protege tu progreso psicológico</span>
                  </div>
                </div>
                <div className="prompt-card-body">
                  <h6>7 trampas mentales comunes</h6>
                  <ul className="prompt-list">
                    {HACKS_MENTALES.trampas.map((trampa, index) => (
                      <li key={index}>{trampa}</li>
                    ))}
                  </ul>
                  <h6 className="mt-3">Técnicas para usar desde hoy</h6>
                  <ul className="prompt-list">
                    {HACKS_MENTALES.tecnicas.map((tecnica, index) => (
                      <li key={index}>{tecnica}</li>
                    ))}
                  </ul>
                  <h6 className="mt-3">Sistema de recompensas sin gastar</h6>
                  <ul className="prompt-list">
                    {HACKS_MENTALES.recompensas.map((idea, index) => (
                      <li key={index}>{idea}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {escenariosLibertad && (
              <div className="prompt-card mt-4">
                <div className="prompt-card-header">
                  <FaFlagCheckered className="prompt-icon" />
                  <div>
                    <p className="prompt-title">Fecha de libertad</p>
                    <span className="prompt-subtitle">Tres caminos para salir 100% de deudas</span>
                  </div>
                </div>
                <div className="prompt-card-body">
                  <p className="prompt-lead">
                    Manteniendo la cuota actual tardarías {escenariosLibertad.horizonteBase}. Mira cómo cambian los tiempos y los intereses al acelerar.
                  </p>
                  <div className="table-responsive">
                    <table className="table table-sm align-middle">
                      <thead>
                        <tr>
                          <th>Escenario</th>
                          <th className="text-end">Cuota mensual</th>
                          <th className="text-end">Tiempo estimado</th>
                          <th className="text-end">Meses ahorrados</th>
                          <th className="text-end">Intereses ahorrados</th>
                        </tr>
                      </thead>
                      <tbody>
                        {escenariosLibertad.escenarios.map((escenario, index) => (
                          <tr key={index}>
                            <td>
                              <strong>{escenario.nombre}</strong>
                              <div className="text-muted small">{escenario.descripcion}</div>
                            </td>
                            <td className="text-end">{formatearMoneda(escenario.cuota)}</td>
                            <td className="text-end">{escenario.horizonte}</td>
                            <td className="text-end">
                              {escenario.ahorroMeses > 0 ? `${escenario.ahorroMeses} meses` : '—'}
                            </td>
                            <td className="text-end">
                              {escenario.ahorroIntereses > 0
                                ? formatearMoneda(escenario.ahorroIntereses)
                                : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

    </section>
  )
}

