# Contexto eléctrico en tiempo casi real

La web estática de Astro sigue siendo estática. Una única Cloudflare Pages
Function de solo lectura, `GET /api/grid-live-ree`, atiende el panel opcional y
no interviene en las rutas del resto de la web. No exige token, no admite una
URL de origen indicada por el visitante y no envía datos del visitante a REE u
OMIE. El código consulta exclusivamente tres URLs HTTPS fijas, sin seguir redirecciones (modo manual y rechazo de todo 3xx, compatible con las fechas de compatibilidad anteriores de Workers).

## Fuentes y alcance

- [REE, curvas de demanda y producción en tiempo real](https://www.ree.es/es/operacion/sistema-electrico/demanda-y-produccion-en-tiempo-real):
  serie de su visor público Visiona, ruta
  `https://demanda.ree.es/WSvisionaMovilesPeninsulaRest/resources/demandaGeneracionPeninsula?fecha=AAAA-MM-DD&curva=NACIONALAU`.
  El identificador **NACIONALAU** es España, no solo el sistema peninsular
  (DEMANDAAU). El visor actualiza su curva aproximadamente cada cinco minutos.
  Son datos de operación publicados por el operador, no liquidaciones
  definitivas; parte de la generación, especialmente fotovoltaica y
  autoconsumo, puede estimarse. Las categorías disgregadas se publican sin
  volver a sumar agregados solar, resto de régimen especial ni hidráulica neta.
  El bombeo y descarga/consumo de baterías se distinguen de la generación
  primaria. No se calcula una cuota renovable sobre datos incompletos.
- [REE, API REData](https://www.ree.es/es/datos/apidatos): consulta
  `/es/datos/demanda/demanda-tiempo-real` con fecha inicial/final del día y
  `time_trunc=hour`. Se verifica la identidad nacional dem15 y la serie
  Real 2037, que en la prueba devolvía puntos de cinco minutos. Se conserva
  la demanda Visiona cuando coincide su timestamp; REData puede aportar
  una lectura real posterior o reemplazar una indisponibilidad de Visiona.
  No se usan previsiones, programaciones, ni series de energía horaria como
  potencia instantánea. Los intercambios respetan totales de importación y
  exportación publicados por REE y los cuatro países vecinos; el signo neto
  positivo significa importación. Los enlaces internos no se suman.
- [OMIE, mercado diario](https://www.omie.es/es/market-results/daily/daily-market/day-ahead-price),
  [acceso a ficheros](https://www.omie.es/es/file-access-list) y
  [modelo oficial v1.37, pág. 13](https://www.omie.es/sites/default/files/2025-09/formato_ficheros_inf_pub_137_1.pdf#page=13):
  `https://www.omie.es/es/file-download?parents=marginalpdbc&filename=marginalpdbc_AAAAMMDD.1`.
  Es el fichero de versión 1 (no se presupone que recoja revisiones
  extraordinarias posteriores). Se valida cabecera, fecha, índice, cierre y
  todos los periodos esperados; la quinta columna es Portugal y la sexta
  España. Se selecciona el periodo vigente de 15 minutos, sin promediar.
  El precio es marginal de casación del mercado diario, no PVPC, tarifa
  contractual, precio final para un CPD ni precio medido físicamente.
  Se admiten precios negativos.
- [ESIOS API](https://www.esios.ree.es/es/pagina/api) requiere solicitar un
  token personal según su documentación; esta implementación no lo necesita.
  No se emplean tokens anónimos copiados del navegador ni secretos de usuario.

Los datos provienen de REE y OMIE, no del autor del mapa. El uso informativo se
atiene al [aviso legal de REE, §5.1](https://www.ree.es/es/aviso-legal):
atribuir, mantener la fecha de consulta y no alterar el sentido. No se
redistribuye el archivo bruto ni se implica respaldo de REE u OMIE. El
panel muestra solamente contexto agregado nacional / zonas de mercado.
No atribuye flujos, carga, disponibilidad, coste ni mix a una línea,
nudo, comunidad autónoma o CPD. Los permisos, capacidades y planes del mapa
son un conjunto documental separado.

## Fechas, disponibilidad, caché y actualización

El JSON v1 incluye `scope: "national"`, fecha de consulta `retrievedAt`,
y cuatro secciones independientes: `demand`, `generation`, `exchanges`,
`price`. Cada sección incluye la fecha real del dato (UTC ISO 8601), fuente,
alcance, última consulta y estado. En electricidad, el tiempo de consulta
no reemplaza el del dato. En OMIE se incluye el inicio y fin del periodo
vigente. Horas locales del visor se interpretan en Europe/Madrid; una hora
repetida de otoño sin offset se descarta, no se adivina. El fichero OMIE
usa índices correlativos y se prueba para días de 92, 96 y 100 periodos.

Estados: `fresh` (REE hasta 20 min desde el dato; OMIE durante su periodo),
`partial` (alguna serie no disponible o caducada), `stale` (última
información disponible, no actual), `unavailable` (sin lectura disponible).
`sourceHealth` indica el resultado de la última consulta mediante códigos públicos fijos: ok, redirect, http, timeout, network, oversized o invalid. No incluye excepciones, URLs dinámicas ni datos del visitante. Una ausencia nunca se sustituye por cero. Si el origen falla, se conserva
el último dato anterior, recalculando sus estados. No se presenta como
actual el dato antiguo ni el de una hora futura.

La Function reutiliza una caché por ubicación de borde: al menos 120 s
entre consultas ordinarias, con selección de nuevo cuarto horario si expira
OMIE; el fichero OMIE se reutiliza hasta 60 min. Limita la respuesta de cada
origen a 512 KiB y la espera a 8 s, no ejecuta JSONP y no reintenta en bucle.
Un fallo no provoca una petición por cada visitante. Se recomienda que
el cliente actualice cada 5 minutos solo si el panel es visible. La caché
de borde conserva el último resultado hasta 24 h para recuperación; la
fecha de cada medición sigue siendo la original.

El fichero `data/red/grid-live-ree.json` es un único respaldo normalizado,
volcado al export estático `/datos/grid-live-ree.json`, no una fuente
"en directo" ni una base histórica. Puede actualizarse explícitamente con:

```sh
node scripts/fetch-grid-live-ree.mjs
node --test scripts/grid-live-ree.test.mjs
```

La construcción normal no requiere red, no solicita credenciales ni lanza
actualizaciones/deploys periódicos. Si no se alcanza ninguna fuente con un
dato vigente, el actualizador devuelve error y conserva el último fichero.
La Function es compatible con el despliegue existente de Cloudflare Pages
desde la raíz y el resto de rutas queda fuera de su ámbito.

Prueba efectuada 28/12/2026: Visiona y REData públicos devolvieron demanda
nacional, OMIE respondió con los 96 periodos del día, y los ficheros oficiales
29/03/2026 y 25/10/2026 tuvieron 92 y 100 periodos. Se comprobó el handler
mediante Request/Response reales y caché en memoria; falta verificar el
runtime Cloudflare desplegado desde la URL de producción tras la revisión
del conjunto de cambios.
