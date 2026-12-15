// Presentación de los indicadores de contexto: valores con su unidad, series de
// lecturas comparables y numeración de fuentes por página.
import { fechaLegible } from './etiquetas.js'

const num = (v) => v.toLocaleString('es-ES', { maximumFractionDigits: 2 })

/** «360 MW IT», «105–110 €/kW/mes + energía», «3,11 %». */
export function valorIndicador(ind, { unidad = true } = {}) {
  const cifra = ind.valor != null ? num(ind.valor) : `${num(ind.valor_min)}–${num(ind.valor_max)}`
  return unidad ? `${cifra} ${ind.unidad}` : cifra
}

/** Fecha del dato en forma corta: «mar. 2026», «2025», «31 oct. 2026». */
export function fechaDato(f) {
  if (!f) return ''
  const p = String(f).split('-')
  const corto = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.']
  if (p.length === 1) return p[0]
  if (p.length === 2) return `${corto[Number(p[1]) - 1]} ${p[0]}`
  return `${Number(p[2])} ${corto[Number(p[1]) - 1]} ${p[0]}`
}

export const indice = (lista) => new Map(lista.map((x) => [x.id, x]))

export const serie = (indicadores, nombre) =>
  indicadores.filter((i) => i.serie === nombre).sort((a, b) => (a.valor ?? a.valor_min) - (b.valor ?? b.valor_min))

/** Mínimo y máximo de una serie de lecturas puntuales. */
export function rango(lecturas) {
  const v = lecturas.flatMap((i) => [i.valor, i.valor_min, i.valor_max]).filter((x) => x != null)
  return { min: Math.min(...v), max: Math.max(...v) }
}

/**
 * Numera las fuentes de una página en orden de aparición. `ref(x)` devuelve los
 * números de las fuentes de un indicador, hecho o litigio; `lista` es la
 * bibliografía final, sin repeticiones por URL.
 */
export function numerador() {
  const porUrl = new Map()
  const lista = []
  const ref = (item) => (item?.fuentes ?? []).map((f) => {
    if (!porUrl.has(f.url)) {
      lista.push({ ...f, id: `ctx-${lista.length + 1}` })
      porUrl.set(f.url, lista.length)
    }
    return porUrl.get(f.url)
  })
  return { ref, lista }
}

/** Fecha más reciente entre los datos de una lista de indicadores. */
export const ultimoDato = (lista) => lista.map((i) => String(i.fecha_dato)).sort().at(-1)

export const ESTADO_LITIGIO_ETIQUETA = {
  presentado: 'Presentado',
  admitido: 'Admitido a trámite',
  cautelares_en_estudio: 'Admitido; suspensión en estudio',
  cautelares_denegadas: 'Suspensión denegada',
  cautelares_concedidas: 'Suspensión concedida',
  sentencia_estimatoria: 'Sentencia estimatoria',
  sentencia_desestimatoria: 'Sentencia desestimatoria',
  archivado: 'Archivado',
}

export const ORGANO_ETIQUETA = {
  TS: 'Tribunal Supremo',
  TSJA: 'Tribunal Superior de Justicia de Aragón',
  TSJEx: 'Tribunal Superior de Justicia de Extremadura',
}

export const TEMA_ACONTECIMIENTO_ETIQUETA = {
  politica: 'Política',
  tribunales: 'Tribunales',
  sociedad: 'Sociedad',
  regulacion: 'Regulación',
  red: 'Red eléctrica',
  agua: 'Agua',
}

export { fechaLegible }
