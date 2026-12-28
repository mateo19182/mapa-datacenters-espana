# Capacidad de acceso de demanda CNMC

La [página oficial CNMC](https://www.cnmc.es/sectores-que-regulamos/energia/supervision-del-mercado-electrico/informe-acceso-y-conexion-redes) y su [visor de demanda](https://experience.arcgis.com/experience/c7dc433cb2e44d53a908a8a467523f5a) consolidan la información mensual de los gestores de red (Circular informativa 6/2025). Los datos por barra **no son sumables**, por interacción entre nudos, ni constituyen permiso de conexión, potencia IT, consumo observado ni una reserva firme para un centro de datos concreto. El [formato regulatorio de distribución](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-9913) distingue los conceptos publicados. Se mantiene la edición descargada y la fecha de edición de cada capa.

**Fuente:** CNMC (Comisión Nacional de los Mercados y la Competencia). Los metadatos de los servicios ArcGIS públicos no declaran una licencia específica; no se presume la licencia CC BY-SA del portal separado CNMC|Data. Aquí se normalizan los valores factuales de los gestores publicados para consulta, con atribución y metadatos, sin reproducir el diseño del visor.

## Actualización

```sh
node scripts/import-cnmc-grid.mjs           # consulta y valida sin escribir
node scripts/import-cnmc-grid.mjs --aplicar # sustituye atómicamente la instantánea .json.gz
node --test scripts/import-cnmc-grid.test.mjs
```

Requiere acceso HTTPS a ArcGIS; no necesita token ni sesión. No es una llamada de cliente del mapa. En build se descomprime el fichero canónico a JSON público, sin nuevas consultas. Si falla la descarga, el recuento, los IDs, el CRS, el esquema, la coherencia de periodos/edición o retrocede la edición, se mantiene el fichero anterior. La descarga utiliza recuento y lista de OBJECTID públicos, lotes acotados de IDs, comprobación de cada lote y recuento final. La huella SHA256 verifica los registros normalizados.

- [Distribución /4](https://services9.arcgis.com/F9FmuOlj5xjEjPRZ/arcgis/rest/services/Demanda_en_Distribucion/FeatureServer/4): cada fila es una barra en un nivel de tensión; no es una subestación única ni un emplazamiento CPD. Los OBJECTID son locales a la edición; coincidir en nombre, gestor, municipio, nivel, o coordenadas no autoriza eliminar filas. No son códigos REE. Las coordenadas se devuelven directamente en EPSG:4326; los puntos fuera de límites amplios de España se conservan como fuente sin marcador.
- [Transporte /11](https://services9.arcgis.com/F9FmuOlj5xjEjPRZ/arcgis/rest/services/Demanda_en_Transporte_v2/FeatureServer/11): comprobación de metadatos/recuento. El visor deshabilita su exportación; no se descarga su contenido. Si no existen filas, el estado es no disponible, no 0 MW. Si reaparecen filas, se conserva no disponible hasta aclarar exportación/reutilización. La capa REE propia del proyecto, con fecha, categorías y vigencia explícitas, se consulta separadamente.
- [Periodo /10](https://services9.arcgis.com/F9FmuOlj5xjEjPRZ/arcgis/rest/services/Capacidad_Periodo/FeatureServer/10): periodo mensual publicado, no inferido de la fecha de descarga.

## Esquema y semántica

`schemaVersion=1`; `source` contiene fecha de descarga, periodo, literal de origen, URL de tabla del periodo, atribución y estado de licencia; `layers` distingue distribución/transporte con recuento fuente, recuento geográfico, estado, URLs y fechas de última edición. `records` contiene barras de la edición; `sourceObjectId` y `id` local no son un código de conexión. Los campos `capacityAvailableMw`, `capacityOccupiedMw`, `capacityPendingMw` conservan respectivamente CAP_DISPONIBLE, CAP_OCUPADA, CAP_ADMITIDA_NO_EVALUADA (admitida y aún no evaluada, no todas las solicitudes en curso). `reserved` y `zeroNode` reflejan exactamente los indicadores 0/1/null originales. NUDO_0 indica posibilidad condicionada a refuerzos conforme al formato regulator, no capacidad garantizada. Las variantes de transporte CEP CAD1/CAD2, no CEP y almacenamiento son independientes y no sumables. No se asignan por defecto a demanda genérica. Los campos inaplicables son null; null no equivale a cero. No se imputan capacidades ni se vinculan centros de datos mediante un supuesto nudo cercano.
