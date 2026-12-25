// Clasificación editorial explícita por emplazamiento, independiente del
// inventario de hardware. Las nuevas fichas no revisadas quedan sin acreditar.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import YAML from 'yaml'

export const FICHERO_CLASIFICACION = 'data/clasificacion-instalaciones.yaml'
const mapa = (v) => v && typeof v === 'object' && !Array.isArray(v)
export function clasificarInstalaciones(sitios, datos) {
  const porId = new Map(sitios.map((s) => [s.id, s]))
  const clasificaciones = new Map()
  const incidencias = []
  const incidencia = (nivel, msg) => incidencias.push({ fichero: FICHERO_CLASIFICACION, nivel, msg })
  const asignar = (id, naturaleza_instalacion, detalle = null) => {
    if (!porId.has(id)) { incidencia('error', `emplazamiento inexistente: ${id}`); return }
    if (clasificaciones.has(id)) { incidencia('error', `clasificación repetida: ${id}`); return }
    const fuentes = detalle?.fuentes ?? []
    const refs = new Set((porId.get(id).fuentes ?? []).map((f) => f.id))
    if (naturaleza_instalacion !== 'cpd' && (!mapa(detalle) || typeof detalle.nota !== 'string' || !detalle.nota.trim() || !Array.isArray(detalle.fuentes) || fuentes.some((f) => typeof f !== 'string'))) {
      incidencia('error', `nota y fuentes de clasificación inválidas: ${id}`); return
    }
    if (naturaleza_instalacion === 'computo' && !fuentes.length) incidencia('error', `cómputo sin fuente referenciada: ${id}`)
    for (const f of fuentes) if (!refs.has(f)) incidencia('error', `fuente de clasificación inexistente: ${id}/${f}`)
    clasificaciones.set(id, {
      naturaleza_instalacion,
      naturaleza_nota: detalle?.nota ?? null,
      naturaleza_fuentes: fuentes,
    })
  }
  if (!mapa(datos)) incidencia('error', 'el documento debe ser un mapa YAML')
  else {
    for (const k of Object.keys(datos)) if (!['cpd', 'computo', 'no_acreditada'].includes(k)) incidencia('error', `categoría desconocida: ${k}`)
    if (Array.isArray(datos.cpd)) for (const id of datos.cpd) {
      if (typeof id !== 'string') incidencia('error', 'identificador de CPD inválido')
      else asignar(id, 'cpd')
    }
    else incidencia('error', 'cpd debe ser una lista de identificadores')
    for (const categoria of ['computo', 'no_acreditada']) {
      if (!mapa(datos[categoria])) { incidencia('error', `${categoria} debe ser un mapa de detalles`); continue }
      for (const [id, detalle] of Object.entries(datos[categoria])) asignar(id, categoria, detalle)
    }
  }
  for (const s of sitios) if (!clasificaciones.has(s.id)) {
    incidencia('aviso', `sin revisión de naturaleza física: ${s.id}`)
    clasificaciones.set(s.id, {
      naturaleza_instalacion: 'no_acreditada',
      naturaleza_nota: 'Clasificación de la naturaleza física pendiente de revisión.',
      naturaleza_fuentes: [],
    })
  }
  return { clasificaciones, incidencias }
}

export function cargarClasificacion(raiz, sitios) {
  try {
    return clasificarInstalaciones(sitios, YAML.parse(readFileSync(join(raiz, FICHERO_CLASIFICACION), 'utf8')))
  } catch (e) {
    return { clasificaciones: new Map(), incidencias: [{ fichero: FICHERO_CLASIFICACION, nivel: 'error', msg: `clasificación ilegible: ${e.message}` }] }
  }
}
