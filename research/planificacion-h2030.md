# Planificación del transporte Horizonte 2030: inventario documental

El catálogo procede del **Anexo I** (PDF oficial, páginas físicas 121–512) de la [Planificación de la Red de Transporte de Energía Eléctrica Horizonte 2030](https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/planificacion/Planificacionelectricidadygas/h2030/Planificacion_H2030.pdf), aprobada por el Consejo de Ministros el 20-11-2026 y publicada por [BOE-A-2026-24895](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24895) el 26-11-2026. Consultada el 28-12-2026. No se emplea la propuesta inicial de 2025.

## Inventario y alcance

- **104 fichas**, **3.196 filas** de las tablas de detalle. Se incluyen todas las categorías: líneas/cables, parques, posiciones, transformadores, reactancias, refuerzos, renovación, cambios de titularidad y otros equipos. No se confunden fichas, activos, posiciones, circuitos y kilómetros. El catálogo conserva filas; no dice que existan 3.196 proyectos físicos diferentes.
- **520** filas con PES (el plan las declara puestas en servicio en 2025–2026; no son una medida de operación actual); **983** restantes de red de partida; **1.668** restantes de nuevas actuaciones H2030; **25** de horizonte posterior a 2030. Los años en la columna Prev. son previsiones de puesta en servicio, no fechas garantizadas. La aprobación del plan vinculante no equivale a autorización administrativa de cada obra ni acceso concedido a un consumidor.
- [Resumen oficial de Red Eléctrica](https://www.planificacionelectrica.es/planificacion-horizonte-2030): 6.707 km de nuevas líneas, 8.164 km con mejora de capacidad, 193 parques de subestación, 791 ampliaciones y unos 47 GW de demanda adicional de todos los sectores. Estas cifras se presentan **separadamente**, no se recalculan a partir de filas heterogéneas; la tabla de unidades físicas del propio documento computa km de circuito, mientras que las filas de detalle documentan km de traza. La demanda de 47 GW tampoco es capacidad de CPD.
- MVA, MVAr, MW, kV, km, unidades y euros conservan su propio ámbito y unidad. Las celdas vacías se representan como null; los guiones y comas decimales se mantienen tal como figuran. No se convierten MVA a MW, ni se suma ninguna magnitud como capacidad de demanda.
- Algunas filas de renovación y transformadores tienen cifras adicionales bajo columnas sin encabezado explícito. Se conservan en `unlabelled_values`, sin asignarlas a MVA ni otra unidad. Las notas/números de nota están en el PDF enlazado, no se traducen en atributos no probados. Cinco fichas del original imprimen “4 de 3” al final; el rango se obtiene de las páginas físicas contiguas que llevan su código de ficha.
- Cada registro tiene ID reproducible, ficha, página física, categoría, nombre, unidades/campos de la tabla y previsión literal. La extracción comprueba de forma independiente que todas las líneas de detalle con previsión se han importado; 3.196 de 3.196. No se digitaliza la geometría esquemática de los mapas del documento.

## Relación con el registro y mapa

`data/red/actuaciones.yaml` contiene 43 fichas documentales seleccionadas históricamente por su relevancia para CPD, con los cotejos H2026/H2030; no se reemplaza ni suma a los 3.196 registros. Las coincidencias de cita literal (nombre, valores, grupo y horizonte) se enlazan mediante `curated_ids`. Una cita narrativa o divergente no se fuerza.

Los nodos se enlazan por nombre normalizado y tensión exacta con las subestaciones REE registradas; se excluye cualquier coincidencia ambigua. Una línea que nombra dos extremos se relaciona con ellos, pero **no se dibuja un trazado**. Los puntos de la capa son únicamente proxies de subestaciones existentes con coordenadas del registro y precisión conocida; las nuevas instalaciones sin ubicación inequívoca se conservan en la tabla, sin pin. La cobertura cartográfica de subestaciones del registro no es nacional completa.

Los vínculos de CPD se comprueban contra el nombre y tensión documentados en su ficha eléctrica, su fuente y su alcance particular (concesión, solicitud, conexión prevista, denegación, etc.). Compartir un nudo no indica que el refuerzo esté reservado a ese centro, que exista capacidad libre o que el CPD esté energizado. La relación puede ser contextual incluso si la solicitud fue cancelada/denegada. La planificación no nombra a los futuros titulares de las posiciones.

La salida incluye asimismo `substation_ids`, `substation_matches`, `site_ids`, `site_links` y una FeatureCollection únicamente de puntos proxy, con `geometry_precision=proxy_nudo_existente`. Estos datos se calculan sobre el registro actual y cambian si mejora su cobertura; no se incorporan al inventario operativo, a los totales de potencia CPD ni a los de acceso CNMC/REE.

## Reproducción y validación

Descargar el PDF oficial citado (560 páginas). El archivo consultado tiene SHA-256 `c4b7cc743016c9e45c8f5bd18c05e116d53c19109b6fe3b6826c16698a766096`. Requisitos: Python 3 y Poppler (`pdftotext`). El fichero fuente versionado es el JSON comprimido, no el PDF de 263 MB.

```sh
python3 scripts/import-h2030.py /ruta/Planificacion_H2030.pdf --output data/red/h2030-plan.json.gz
node --test scripts/h2030.test.mjs
npm run data
```

El importador no accede a Internet ni escribe nada sin `--output`; falla si encuentra una línea no interpretada, una discontinuidad de ficha o un recuento incoherente. El JSON público `/datos/grid-planning-h2030.json` se genera en la exportación normal mediante `buildH2030`. La prueba verifica cobertura, etapas, filas problemática del PDF, identidad y geometría de nodos, y no mezcla la planificación con el catálogo de CPD.

Una futura modificación del plan exige verificar una nueva fuente oficial y actualizar la revisión del importador y los recuentos esperados; no se sustituye automáticamente por un borrador ni se deduce el estado real de ejecución.
