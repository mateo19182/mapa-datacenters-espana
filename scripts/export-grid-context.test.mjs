import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { gzipSync } from 'node:zlib'
import { GRID_CONTEXT_FILES, cargarCapaGrid, exportarCapasGrid } from './export-grid-context.mjs'

function fixture(fn) {
  const root = mkdtempSync(join(tmpdir(), 'grid-export-'))
  try { return fn(root) } finally { rmSync(root, { force: true, recursive: true }) }
}
function snapshot(root, spec, raw) {
  const target = join(root, spec.source)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, spec.compressed ? gzipSync(raw) : raw)
}
test('exportación de capas conserva los bytes y no consulta la red', () => fixture(root => {
  const raw = Buffer.from('{"schemaVersion":1,"valor":null,"fecha":"2026-12-28"}\n')
  for (const spec of GRID_CONTEXT_FILES) snapshot(root, spec, raw)
  const output = join(root, 'public')
  exportarCapasGrid(root, output)
  for (const spec of GRID_CONTEXT_FILES) assert.deepEqual(readFileSync(join(output, spec.output)), raw)
}))
test('instantánea corrupta/version no permitida impide publicación parcial', () => fixture(root => {
  const raw = Buffer.from('{"schema_version":1}')
  for (const spec of GRID_CONTEXT_FILES) snapshot(root, spec, raw)
  const last = GRID_CONTEXT_FILES.at(-1)
  snapshot(root, last, Buffer.from('{"schemaVersion":2}'))
  assert.throws(() => exportarCapasGrid(root, join(root, 'public')), /Versión de esquema/)
  assert.equal(existsSync(join(root, 'public')), false)
  snapshot(root, last, Buffer.from('{bad JSON'))
  assert.throws(() => cargarCapaGrid(root, last), SyntaxError)
}))
test('Pages invoca el código solo en la ruta API, no en las páginas estáticas', () => {
  const rutas = JSON.parse(readFileSync(new URL('../public/_routes.json', import.meta.url), 'utf8'))
  assert.deepEqual(rutas, { version: 1, include: ['/api/grid-live-ree'], exclude: [] })
})
