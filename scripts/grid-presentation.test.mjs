import { test } from 'node:test'
import assert from 'node:assert/strict'
import {accessBand,accessStatus,capacityBand,fechaEs,isCoordinate,mwEs,points,safeSource} from '../src/lib/grid-presentation.js'
test('Capacidad de acceso no equivale a potencia IT; nulo y cero se distinguen', () => {
  assert.equal(mwEs(null), 'No publicado')
  assert.equal(mwEs(0), '0 MW')
  assert.equal(capacityBand(0), 'zero')
  assert.equal(capacityBand(-2), 'negative')
  assert.equal(capacityBand(null), 'unknown')
  assert.equal(accessBand([{disponible_criterio_general_demanda_mw:{cep_ch:null,cep_sh:0,no_cep:4}}]),'positive')
  assert.equal(accessBand([{disponible_criterio_general_demanda_mw:{cep_ch:null,cep_sh:0,no_cep:null}}]),'zero')
})
test('El histórico conserva su fecha y aviso de caducidad', () => {
  const {severity,text} = accessStatus({fecha_publicacion_dato:'2026-10-01',vigencia:{estado:'sin_vigencia',desde:'2026-11-26',reanudacion_prevista:'2027-01-27'}})
  assert.equal(severity,'historic'); assert.match(text,/Sin vigencia/); assert.match(text,/2027/); assert.match(text,/Reanudación del análisis prevista/)
  assert.match(fechaEs('2026-12-28T07:15:00Z'), /Madrid/)
})
test('Sin posiciones derivadas y sin URLs ejecutables', () => {
  assert(!isCoordinate(null,40)); assert(!isCoordinate(0,0)); assert(!isCoordinate('2',40))
  assert.equal(points([{id:'not-a-point',lat:null,lon:null},{id:'valid',lat:40,lon:-3}]).features.length,1)
  assert.equal(safeSource('javascript:alert(1)'),'#')
  assert.equal(safeSource('https://www.ree.es/'),'https://www.ree.es/')
})
import {liveSeriesStatus} from '../src/lib/grid-presentation.js'
test('Una respuesta nueva no actualiza la fecha de medida; los precios caducan por intervalo', () => {
  const now=Date.parse('2026-12-28T08:30:00Z')
  assert.equal(liveSeriesStatus({timestamp:'2026-12-28T08:00:00Z',status:'fresh'},now),'stale')
  assert.equal(liveSeriesStatus({timestamp:'2026-12-28T08:25:00Z',status:'fresh'},now),'fresh')
  assert.equal(liveSeriesStatus({timestamp:'2026-12-28T08:15:00Z',endTimestamp:'2026-12-28T08:30:00Z',status:'fresh'},now,true),'stale')
  assert.equal(liveSeriesStatus({timestamp:'2026-12-28T09:00:00Z',status:'fresh'},now),'unavailable')
})
import {groupCnmcBars} from '../src/lib/grid-presentation.js'
test('Barras CNMC coincidentes forman un punto, sin fusionar registros ni sumar MW', () => {
  const rows=[{id:'a',lon:-3.1,lat:40,capacityAvailableMw:5},{id:'b',lon:-3.1,lat:40,capacityAvailableMw:3},{id:'c',lon:-3.1,lat:40,capacityAvailableMw:null},{id:'d',lon:-3.100001,lat:40,capacityAvailableMw:0},{id:'e',lon:null,lat:null,capacityAvailableMw:9}]
  const result=groupCnmcBars(rows)
  assert.equal(result.length,2);assert.equal(result[0].records.length,3);assert.equal(result[0].maxAvailableMw,5);assert.equal(result[0].band,'mixed');assert.equal(result[1].band,'zero')
})
