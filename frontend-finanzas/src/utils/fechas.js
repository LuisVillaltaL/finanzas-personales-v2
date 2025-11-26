// src/utils/fechas.js

// Devuelve el periodo actual en formato YYYY-MM
export const getPeriodoActual = () => {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

// Devuelve el mes y año en texto largo (ej: "octubre de 2025")
export const formatoMesLargo = (periodoYYYYMM) => {
  if (!periodoYYYYMM) return ''
  const [y, m] = periodoYYYYMM.split('-').map(Number)
  const fecha = new Date(y, m - 1, 1)
  return fecha.toLocaleString('es-ES', { month: 'long', year: 'numeric' })
}

// Devuelve solo el nombre del mes (ej: "octubre")
export const formatoMesCorto = (periodoYYYYMM) => {
  if (!periodoYYYYMM) return ''
  const [y, m] = periodoYYYYMM.split('-').map(Number)
  const fecha = new Date(y, m - 1, 1)
  return fecha.toLocaleString('es-ES', { month: 'long' })
}
