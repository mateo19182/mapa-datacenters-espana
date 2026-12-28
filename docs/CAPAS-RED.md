# Capas de red eléctrica: alcance, actualización y límites

Las capas opcionales del mapa y la sección de Red eléctrica complementan el inventario de CPD. Los permisos, el margen publicado, la planificación de transporte y la operación del sistema son **magnitudes distintas**: no se agregan a los MW del inventario de CPD.

## CNMC: acceso de demanda

- Fuente: mapas públicos de acceso y conexión de demanda de la CNMC, capa de distribución y capa de transporte. La fecha corresponde al período publicado, no a una medición instantánea ni a cada fila. Conservamos la identificación de origen y los campos nulos; no inferimos valores, capacidad por CPD ni titularidad.
- El mapa muestra puntos con coordenadas acreditadas por la fuente. Las filas sin posición válida siguen accesibles en los datos publicados. Los nodos con mismo nombre/tensión/gestor no se deduplican por aproximación.
- Los MW de capacidad disponible de nudo **no son sumables**, ni garantizan acceso individual. El indicador de nudo cero es una condición técnica, no una capacidad adicional. El dato de transporte sin publicación se identifica como tal y no se sustituye por cero.
- El histórico de la REE de octubre de 2026 sigue disponible con su advertencia de pérdida de vigencia por recalculación H2030. Los datos CNMC de distribución y REE de transporte se presentan como perímetros distintos.

## H2030: planificación de transporte

- Fuente: anexo I definitivo de la planificación H2030 publicada por el MITECO. El catálogo conserva fichas, páginas y filas originales y distingue red de partida, nuevas actuaciones, puestas en servicio declaradas por el plan y actuaciones posteriores a 2030. La red de partida incluye activos en servicio y actuaciones en curso o planificación avanzada con alta probabilidad de realización; no es un inventario operativo. La puesta en servicio que declara el plan no equivale a una fecha exacta de recepción corroborada independientemente.
- Los puntos del mapa solo muestran coincidencias verificadas con ubicaciones ya documentadas. No se trazan recorridos probables de líneas ni se ubican activos sin coordenadas verificadas. La planificación no acredita ejecución, energización, puesta en servicio ni permiso de acceso de un centro de datos.

## Operación en vivo

- Las series de operación proceden de interfaces públicas de Red Eléctrica; la demanda y la generación se refieren al ámbito nacional, con sus respectivas marcas de medida. La demanda de REData puede ser posterior a la curva de generación; no se presupone sincronía ni se agregan series de distintas marcas. Los intercambios se muestran con el signo y alcance documentados, no como medidas de flujos de una línea concreta ni como mezcla energética de un CPD.
- El precio del mercado diario de OMIE es un precio del período de mercado publicado, no una tarifa de electricidad contratada, una medición de consumo ni el coste total de un CPD.
- La ruta de solo lectura `/api/grid-live-ree` consulta exclusivamente fuentes oficiales predefinidas, sin parámetros de usuario ni secretos. La caché corta limita consultas. El navegador puede recurrir a la instantánea estática y muestra su fecha y el estado de caducidad; no se presenta una consulta fallida como dato nuevo. Las demás rutas siguen siendo estáticas.

## Reproducibilidad

Las instantáneas oficiales se guardan bajo `data/red`; el build es determinista y no depende de la disponibilidad de las fuentes externas. `npm run build` publica copias de descarga bajo `/datos/`. Los importadores son explícitos y no sustituyen silenciosamente una instantánea válida por una descarga inválida. El despliegue normal de Cloudflare Pages conserva las comprobaciones de esquema, pruebas y seguridad del repositorio. La API solo se ejecuta en `/api/grid-live-ree`, no en las páginas ni en archivos estáticos. No se requiere despliegue frecuente para refrescar la operación en vivo.

Documentación y comandos específicos: [CNMC](../data/red/grid-access-cnmc.README.md), [plan H2030](../research/planificacion-h2030.md), [datos REE/OMIE en vivo](grid-live-ree.md).
