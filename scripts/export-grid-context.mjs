// Publica únicamente instantáneas oficiales locales; no consulta red durante el build.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'

export const GRID_CONTEXT_FILES = [
  { source: 'data/red/grid-access-cnmc.json.gz', output: 'grid-access-cnmc.json', compressed: true },
  { source: 'data/red/grid-live-ree.json', output: 'grid-live-ree.json' },
]
const MAX_BYTES = 16 * 1024 * 1024
export function cargarCapaGrid(root, spec) {
  const raw = readFileSync(join(root, spec.source))
  const bytes = spec.compressed ? gunzipSync(raw, { maxOutputLength: MAX_BYTES }) : raw
  assert(bytes.length <= MAX_BYTES, 'Instantánea de red demasiado grande')
  const data = JSON.parse(bytes.toString('utf8'))
  assert(data && typeof data === 'object' && !Array.isArray(data), 'Instantánea de red inválida')
  assert.equal(data.schemaVersion ?? data.schema_version, 1, 'Versión de esquema de red no reconocida')
  return { bytes, data }
}
export function exportarCapasGrid(root, output) {
  // Validar todas antes de escribir para no dejar un conjunto parcialmente actualizado.
  const layers = GRID_CONTEXT_FILES.map(spec => ({ spec, ...cargarCapaGrid(root, spec) }))
  mkdirSync(output, { recursive: true })
  for (const { spec, bytes } of layers) writeFileSync(join(output, spec.output), bytes)
}
