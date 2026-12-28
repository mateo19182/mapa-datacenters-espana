# Revisión semanal — 28 de diciembre de 2026

Periodo: **21–27 de diciembre de 2026**, ambos inclusive, Europe/Madrid. Se excluyen las publicaciones del día 28. Ámbito: España, incluidas islas, Ceuta y Melilla. Es solo semanal: el trabajo mensual de diciembre se hizo el 14 y el de enero toca en la próxima ejecución satisfactoria. Se comprueban las fechas prometidas que vencían en la semana, como la inauguración del CESGA «antes de Navidad» y la apertura de NxN Madrid en 2026.

**Resultado: 25 asuntos relevantes, 11 candidatas nuevas y 4 propuestas parciales de ficha.** Es una semana de festivos, con poca actividad oficial: el 25 no hubo BOE, BOCM, DOE ni DOCM, y el 27 era domingo. El coordinador comprobó en la fuente primaria siete hechos publicados en el periodo:

- **Microsoft Alcalá:** el BOCM de 23 de diciembre hace público el informe ambiental estratégico del plan especial de Las Matillas (SIA 25/139).
- **Gigafactoría de IA:** el BORME de 23 de diciembre publica cinco filiales de la sociedad promotora, todas domiciliadas en El Molló (DC1, DC2, GPU1, GPU3 e Integrated Solutions).
- **IREN Badajoz:** Casa 47 adjudica el 22 de diciembre a Data Riocaya seis parcelas más, con 113.019 m², sin mención al centro de datos.
- **SCAYLE:** el Consejo de Gobierno de Castilla y León aprueba el 23 de diciembre más de 1,7 M€ para el CPD y el traslado a la nueva sede.
- **CNMC:** el BOE de 24 de diciembre publica el intercambio mensual entre distribuidoras y REE de los permisos de demanda de más de 5 MW. El primer envío vence el 15 de febrero de 2027.
- **REE en Alcobendas:** actas previas para ampliar la ST Arroyo de la Vega 220 kV, convocadas para el 22 de febrero de 2027.
- **CESGA:** el contrato de FinisTerrae IV registra el 23 de diciembre una nueva modificación de la ejecución, sin recepción. No hubo inauguración antes de Navidad.

Además se leyó por primera vez el acuerdo CNS/DE/1175/26 de la CNMC sobre la caducidad de los permisos de demanda; antes solo se tenía su ficha.

No hay aperturas confirmadas. Ningún pendiente vencido de prioridad alta se cierra. No hay normas estatales nuevas sobre centros de datos. Lo ya incorporado entre el 19 y el 27 de diciembre en `data/actualizaciones.yaml` no se repite: el estado de las solicitudes de REE, A Sionlla, los anexos de ACS, Kumo, la AAI de La Cartuja, Ecologistas y Black AI.

## Método y límites

- **Antecedentes:** se leyeron `docs/INVESTIGACION-PROGRAMADA.md`, `docs/ESQUEMA.md`, `data/revision.yaml`, `research/hallazgos.yaml`, el informe del 21 de diciembre (PR #89, presente en esta copia) y las entradas de `data/actualizaciones.yaml` hasta el 27 de diciembre.
- **Exploración:** nueve subagentes, uno por ámbito, con un máximo de cinco a la vez. Cada uno recibió el periodo, su ámbito, sus pendientes y lo ya incorporado, con la orden de no repetir búsquedas fallidas sin un motivo nuevo.
  - El coordinador releyó en la fuente primaria los hechos de la primera tabla. La segunda recoge lo que solo leyeron los exploradores.
- **Límite de Exa:** devolvió **HTTP 429** persistente en la segunda mitad de la ejecución.
  - Afectó a cuatro exploradores: Valencia-Murcia-Baleares; Castilla-La Mancha, Castilla y León, La Rioja y Navarra; la cornisa norte; y operadores y cómputo. También al coordinador, que comprobó SCAYLE y el CESGA por lectura directa.
  - Las búsquedas que no se ejecutaron figuran como fallo técnico en la tabla final, no como búsquedas sin resultado.
- **Boletines leídos día a día por los exploradores:**
  - BOE del 21 al 26, secciones I, III y V-B (el 27 no hubo número). La V-A del 24 y el 26 no se leyó.
  - BOCM del 21 al 26 (el 25 no hubo número).
  - DOE del 21 al 24 (números 243 a 246; no hubo número hasta el 28).
  - DOCM del 21 al 24 (números 243 a 246).
  - BOCyL del 21 al 24.
  - BON del 21 al 24, solo la sección autonómica.
  - Índices del BOJA 244 a 247.
  - BOA, BOPZ, BOPH y BOPT, por búsqueda de títulos y de texto completo.
- **No leídos o leídos solo por búsqueda:** DOGC, BOP de Barcelona, Girona y Lleida, DOGV, BORM, BOIB, BOR (el parámetro de fecha falla), BOP de Toledo (sin sumario), BOPA, DOG, BOC Cantabria, BOPV, BOB, BOG, BOTHA, BOC Canarias, BOCCE y BOME. La ausencia de hallazgos en ellos no certifica que no haya anuncios.
- **Validación:** el agente no tiene shell. Las propuestas solo añaden `incertidumbres` y `fuentes`, con la misma forma que las del 21 de diciembre.

## Pendientes vencidos de alto impacto

| Seguimiento | Motivo concreto de la comprobación | Resultado y decisión pendiente |
|---|---|---|
| `colliers-20261008-fases` | Revisión hasta el 14 de diciembre. La apertura de NxN Madrid en 2026 está a punto de vencer. | La web de NxN, consultada el 28, sigue en «Próxima inauguración en 2026». Digital Realty solo publicó en LinkedIn la conectividad de BCN1 (Colt), sin MW. No hay recepción por edificio de DATA4 ni tipo para los 4 MW de MD5; un post de Colt de noviembre dice «4.1 MW» sin tipo (resultado 23). No se cierra nada. |
| `navalmoral-licencia-202611` | Revisión hasta el 14 de diciembre; DOE de la semana. | DOE 243 a 246 (y el 247, del 28) sin DIA ni AAI del AAI25/032 ni licencia. Sigue abierto. |
| `mentrida-venero-con09` | Revisión hasta el 14 de diciembre; DOCM de la semana. | DOCM 243 a 246 sin actos del CPD ni de Con-09. El BOP de Toledo no se pudo leer. NEVIA no se intentó (exige POST). Sigue abierto. |
| `etiquetado-ue-control-publicacion` | Revisión hasta el 14 de diciembre. | JSON del acto 2983 sin cambios: `SCRUTINY_FINISHED` y `PUBLISHED` siguen con `phasePending: true` y fecha nula. OEIL 2026/2895(DEA) en «Awaiting committee decision», sin objeción presentada. Inferencia del explorador: el control terminaría hacia el 21 de enero de 2027. |
| `upm-iqm-spark-ubicacion-20261023` | La fecha prometida vence el 31 de diciembre. Solo se buscó una nota de instalación en el periodo. | Sin nota. El blog de IQM del 23 de diciembre no menciona la UPM. Comprobar en enero. |
| `cesga-ubicacion-recepcion` (en `data/revision.yaml`) | Promesa de inauguración «antes de Navidad», vencida el 25. | Sin inauguración; la última noticia del CESGA es del 5 de noviembre. El 23 de diciembre se añadieron modificaciones de ejecución a CTS-2025-0021 (FinisTerrae IV) y CTS-2025-0057 (dirección de obra) (hallazgo 7). Contenido sin leer. |
| `coreweave-alava-gpu-ubicacion` | Entrega de Arasur 02 prometida en diciembre. | Sin nota de MERLIN, Edged ni CoreWeave. La documentación de regiones de CoreWeave no ha cambiado. Hay un perfil de LinkedIn con un «Roll Out IA Datacenter Arasur - Coreweave», que no basta. |
| `arquimea-…`, `arsys-…`, `idoven-…`, `csa-recuento-a40`, `adif-cpd-interconexion-20261016`, `masorange-inventario-centros`, `cloud-gpu-instalaciones-espana` | Vencidos en octubre y noviembre. | No se repitieron: no hay publicación nueva del operador. La condición del 21 de diciembre lo prohíbe, y ADIF espera al 19 de enero. Arsys solo aparece en la UTE del contrato TIC de La Rioja (descartes). El 429 impidió además comprobar MasOrange y la nube. |

El vencimiento de `revisar_antes` es una prioridad de trabajo. No acredita cambios y no se ha renovado ninguna fecha.

## Hallazgos con fuente primaria

### Comprobados por el coordinador en la fuente primaria

| Nº | Fecha del hecho / publicación | URL primaria | Identificador | Campo afectado | Dato anterior | Dato propuesto para revisión | Fragmento de evidencia | Decisión pendiente |
|---|---|---|---|---|---|---|---|---|
| 1 | Resolución 2026-11-27; BOCM 2026-12-23 | [BOCM-20261223-42](https://www.bocm.es/boletin/CM_Orden_BOCM/2026/12/23/BOCM-20261223-42.PDF) | `microsoft-alcala-de-henares-campus`; candidata `microsoft-alcala-iae-20261223` | `estado_detalle`, `fuentes` | «SIA 25/139, en fase de consulta a las administraciones afectadas». | La evaluación ambiental estratégica concluye con un informe ambiental estratégico. Sigue en `en_tramitacion` porque falta la aprobación definitiva municipal. | «se acuerda hacer público el Informe Ambiental Estratégico del Plan Especial del solar situado en el Sector 26 "Polígono Industrial Las Matillas" […] promovido por Microsoft 7724 Spain, S. L.». | Propuesta parcial. El texto del informe (RLMA) no se ha leído; no se conoce su sentido. |
| 2 | Inscripción 2026-12-15; BORME 2026-12-23 | [BORME-A-2026-244-43](https://www.boe.es/borme/dias/2026/12/23/pdfs/BORME-A-2026-244-43.pdf), anuncios 581077, 581082, 581092, 581097 y 581101 | `gigafactoria-ia-mora-la-nova-tivissa`; candidata `gigafactoria-filiales-borme-20261223` | `incertidumbres` (operador y estructura) | Solo la S.L. promotora. | Cinco filiales con socio y administrador único Gigafactoría Española de Inteligencia Artificial, S.L., domiciliadas en C/ Emprenedors 6, El Molló: DC1 y DC2 (infraestructura de CPD), GPU1 y GPU3 (GPU y servidores) e Integrated Solutions. | «GIGAFACTORIA DC1, SOCIEDAD LIMITADA. Constitución. […] INFRAESTRUCTURAS TECNICAS NECESARIAS PARA EL FUNCIONAMIENTO DE CENTROS DE DATOS […] Domicilio: C/ EMPRENEDORS.-, 6 ALTELL POLIGONO EL MOLLO.- LAB (MORA LA NOVA)». | Propuesta parcial. No inferir número de edificios ni GPU. No consta GPU2. |
| 3 | 2026-12-22 | [Casa 47](https://www.casa47.es/w/casa-47-adjudica-seis-parcelas-para-reforzar-el-desarrollo-empresarial-de-badajoz) | `ingenostrum-badajoz-nostrum-evergreen`; candidata `casa47-data-riocaya-parcelas-20261222` | `incertidumbres` (`superficie_parcela_m2`) | Cuatro parcelas de 198.605 m² compradas el 6 de noviembre; ficha con 222.734 m². | Adjudicación a Data Riocaya de las parcelas L.I.-4B, 6B, 8, 8A, 9 y 9A: 113.019 m² por 16.975.453,80 € sin impuestos. | «ha aprobado hoy la adjudicación de seis parcelas de uso logístico industrial […] a la empresa Data Riocaya S.L.U., por un importe de 16.975.453,80 euros». | Propuesta parcial. La nota no menciona el CPD; no sumar superficie. Las sumas de prensa (311.624 y 413.019 m²) no coinciden. |
| 4 | 2026-12-23 | [Dosier del Consejo de Gobierno de Castilla y León](https://comunicacion.jcyl.es/web/jcyl/Comunicacion/es/Plantilla100Detalle/1284663638052/_/1285709697190/Comunicacion) | `scayle-leon-gaspar-morocho`; candidata `scayle-cg-equipamiento-20261223` | `incertidumbres` (`inversion_anunciada_eur`) | Nota del 11 de diciembre: 1,8 M€ de la Junta y 5 M€ en obra de los CPD. | «Más de 1,7 millones» (1.769.797 € según Europa Press) para el CPD y parte del traslado; financiación total de «más de 3,3 millones». | «La aportación permitirá dotar a las nuevas instalaciones de León de un centro de proceso de datos adaptado a las necesidades del supercomputador y financiar parte de su traslado». | Propuesta parcial. Perímetros distintos, así que no se suman. El calendario (abril a final de 2027) no cambia. |
| 5 | Resolución 2026-12-14; BOE 2026-12-24 | [BOE-A-2026-27148](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-27148) | Candidata `cnmc-intercambio-permisos-demanda-20261224`; `/red-electrica` | Contexto de la capa de red | No consta. | Las distribuidoras remitirán a REE cada día 15 los permisos de demanda de más de 5 MW peninsulares (1 MW no peninsulares) sin informe de aceptabilidad. El primer envío vence el 15 de febrero de 2027. Finalidad solo informativa. | «El primer envío conforme al mecanismo aprobado deberá realizarse no más tarde del 15 de febrero de 2027». | No prevé publicar los datos. No atribuir permisos a fichas. El mismo BOE trae los criterios de acceso entre distribuidores (hallazgo 9). |
| 6 | Anuncio 2026-12-17; BOE 2026-12-24; actas el 2027-02-22 | [BOE-B-2026-42366](https://www.boe.es/diario_boe/txt.php?id=BOE-B-2026-42366) | `se-arroyo-de-la-vega` (`data/red/subestaciones.yaml`); candidata `ree-arroyo-de-la-vega-ampliacion-20261224` | Actuaciones de red | Sin ampliación registrada. | Ampliación de la ST Arroyo de la Vega 220 kV autorizada a REE, con utilidad pública, el 11 de junio de 2026 (BOCM de 2 de julio). Actas previas el 22 de febrero de 2027 en Alcobendas. | «se otorgó a "Red Eléctrica de España, Sociedad Anónima Unipersonal", la autorización administrativa del proyecto y se declara la utilidad pública para la ampliación de la subestación ST Arroyo de la Vega 220 kV». | No dice finalidad ni potencia. No vincular con Ignis Data Beta I (250 MW de demanda en el nudo) sin documento. |
| 7 | 2026-12-23 | [RSS del expediente CTS-2025-0021](https://www.contratosdegalicia.gal/rss/concurso-826006.rss) | `cesga-santiago-a-sionlla`; seguimiento `cesga-ubicacion-recepcion` | `motivo` del seguimiento | Única modificación conocida: 23 de junio. Sin recepción. | Segunda «modificación da execución» con dos archivos el 23 de diciembre. Sigue «Formalizado». El explorador ve otra modificación el mismo día en la dirección de obra (CTS-2025-0057). | «miércoles, 23 de diciembre de 2026, 10:28:08 — Engadida modificación da execución»; «Estado: Formalizado». | Leer los PDF de ejecución. Inferencia, sin comprobar: prórroga de plazos y apertura en 2027. No es recepción. |
| 8 | Acuerdo 2026-11-26 (leído ahora; fecha de subida desconocida) | [CNMC, CNS/DE/1175/26](https://www.cnmc.es/sites/default/files/6982545.pdf) | Candidata existente `cnmc-caducidad-permisos-demanda-20261126`, sin duplicar | Contexto de la capa de red | Solo se había leído la ficha. | El art. 26.7 del RD 1183/2020 (vigencia de 5 años tras la rescisión en alta tensión) se aplica también a permisos y rescisiones anteriores al 7 de noviembre de 2025. El plazo cuenta desde la rescisión efectiva y no se reinicia. | «el plazo de cinco años se cuenta desde la rescisión efectiva del contrato, aunque sea anterior al 7 de noviembre de 2025. La entrada en vigor del artículo 26.7 no reinicia el plazo». | Completa el siguiente paso de la candidata. No atribuir capacidad liberada a ningún CPD. |

### Fuente primaria localizada por los exploradores, no releída por el coordinador

| Nº | Fecha | URL primaria | Identificador | Dato | Fragmento según el explorador | Decisión pendiente |
|---|---|---|---|---|---|---|
| 9 | Resolución 2026-12-14; BOE 2026-12-24 | [BOE-A-2026-27149](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-27149) | Incluida como fuente en `cnmc-intercambio-permisos-demanda-20261224` | Criterios de acceso entre una distribuidora y la de aguas arriba. Tres meses para acordar la capacidad de cada frontera. | «El DAR no podrá conceder un nuevo acceso y conexión […] si ello puede implicar una reducción de la capacidad de acceso entre el DAR y DAB». | Contexto regulatorio; no cambia fichas. |
| 10 | 2026-12-22 | [IDEPA](https://www.idepa.es/detalle-noticia/-/asset_publisher/ffsyxGQomDym/content/la-agencia-sekuens-aprueba-4-53-millones-de-euros-en-ayudas-para-40-proyectos-empresariales-en-asturias); [La Nueva España](https://www.lne.es/asturias/2026/12/22/principado-aporta-314-000-euros-137754229.html) | Candidata `asac-llanera-ampliacion-sekuens-20261222` | Ayuda de 314.000 € para ampliar «un centro de procesamiento de datos». La prensa la atribuye a ASAC: 2,04 M€ de inversión, ejecución hasta septiembre de 2027. | IDEPA: «la ampliación de la capacidad de un centro de procesamiento de datos para la prestación de servicios digitales avanzados». | La nota oficial no nombra a ASAC. Leer la resolución del BOPA; ASAC tiene dos centros en Llanera. |
| 11 | Contrato 2026-12-18; DOUE 2026-12-21 | [TED 886632-2026](https://ted.europa.eu/en/notice/-/detail/886632-2026) | Candidata `scs-escriba-gpu-20261218` | Servicio Canario de la Salud: plataforma HPC con servidores GPU para el proyecto Escriba, adjudicada a Laberit por 4.027.291,49 €. | «plataforma de hardware de cómputo de alto rendimiento (HPC) basada en servidores de alta computación con GPUs». | Sin modelo, número ni CPD. No añadir cómputo. |
| 12 | Inscripción 2026-12-15; BORME 2026-12-22 | [BORME-A-2026-243-14](https://www.boe.es/diario_borme/txt.php?id=BORME-A-2026-243-14), acto 577275 | Sin candidata | Rolwind Iberia 16 SL (Córdoba) cambia su objeto social a la promoción de centros de datos. | «proyectos de centros de procesamiento de datos (Data Centers) e infraestructuras digitales, incluyendo la obtención de derechos sobre terrenos». | Una sociedad no es un proyecto. Retomar si aparece emplazamiento o solicitud de acceso. |

## Resultados sin fuente primaria suficiente

| Nº | Fecha | Fuente | Identificador | Dato | Límite y decisión pendiente |
|---|---|---|---|---|---|
| 13 | 2026-12-21 | [elEconomista](https://www.eleconomista.es/energia/noticias/14038124/12/26/el-promotor-del-cable-submarino-barracuda-gana-el-pulso-para-conectar-su-data-center-a-la-red-electrica-en-sagunto.html) | Candidata `vdpc-sagunto-permisos-ide-20261221`; `vdpc-sagunto-barracuda` | VDPC dice que i-DE le ha comunicado los permisos de acceso y conexión en media tensión para su CPD de 10 MW, con conexión redundante a dos subestaciones. | Sin nota de VDPC ni de i-DE. No rellenar `mw_concedidos`. Los 10 MW no son IT. |
| 14 | 2026-12-21; ficha de la ingeniería sin fecha | [Cadena SER](https://cadenaser.com/castillayleon/2026/12/21/el-psoe-de-paredes-de-nava-muestra-su-rechazo-a-la-instalacion-de-un-centro-de-datos-en-el-municipio-radio-palencia/); [IDP](https://www.idp.es/en/proyectos/data-center-for-ibereolica-in-paredes-de-navas-palencia/) | Candidata `ibereolica-paredes-de-nava-20261221` | Centro de datos de Ibereólica en Paredes de Nava (Palencia). IDP: «150MW power data center», 91.890 m² construidos, «Power 172 MW». | Posición política y ficha comercial de una ingeniería. Sin expediente. No tipificar los MW. |
| 15 | Reunión 2026-12-10; nota 2026-12-22 | [El Periódico de Aragón](https://www.elperiodicodearagon.com/aragon/campo-de-borja/2026/12/22/encuentro-centro-datos-magallon-137739722.html) | `forestalia-magallon-dcm-data`; seguimiento `merlin-magallon-diga` | La presentación vecinal de MERLIN en Magallón se celebró el 10 de diciembre, con unos 60 vecinos y el Gobierno de Aragón. | Resuelve la parte vecinal del seguimiento; la DIGA sigue sin aparecer en el BOA. Sin potencia ni calendario. |
| 16 | 2026-12-22 a 27 | [Cinco Días](https://cincodias.elpais.com/companias/2026-12-22/recta-final-para-la-candidatura-espanola-de-la-gigafactoria-de-ia-con-la-incorporacion-de-un-centro-de-merlin.html); ARA; El Confidencial | `gigafactoria-ia-mora-la-nova-tivissa`, `merlin-edged-tres-cantos`, `gigafactoria-sede-madrid` | Móra la Nova, «alrededor de 40 MW de capacidad IT» para finales de 2028. San Fernando descartada; MERLIN Tres Cantos aportaría 20 MW IT de alquiler para finales de 2028. ARA mantiene la sede compartida con San Fernando. El Confidencial cifra Móra en 1.500 M€. | Prensa contradictoria. La ficha tiene 55/125 MW sin tipo. Esperar a la presentación del 30 de diciembre. |
| 17 | Anuncio BOPT 2026-12-28 (fuera de periodo); aprobación 2026-12-17 | [BOPT, anuncio 368058](https://aplicacions.dipta.cat/bopt/web/anunci/descarrega-pdf/368058) | `gigafactoria-ia-mora-la-nova-tivissa` | La Junta de Govern Local de Móra la Nova aprueba inicialmente el proyecto de urbanización de El Molló (promotor: Incasòl), con un mes de información pública. | Publicado el 28: se revisará en la próxima ejecución. No es licencia de obras. |
| 18 | 2026-12-21 a 26 | Ofertas de Talentophia (talent.com y otras) | `quetta-molins-de-rei` | «puesta en servicio prevista en junio de 2028» de una obra de CPD en Molins de Rei, sin nombrar a la propiedad. | Oferta de empleo; no sirve como fuente de fecha. |
| 19 | 2026-12-21 | DCD, que cita al Ayuntamiento | `barcelona-suspension-licencias-cpd-2026`; cobertura | Tras la suspensión, siguen tramitándose dos CPD en Barcelona: Zona Franca, con licencia ambiental, y Bon Pastor, por fases. También la ampliación de MERLIN en la Zona Franca. | El hecho es del 18. Bon Pastor no tiene ficha ni promotor identificado: pista de cobertura. |
| 20 | 2026-03-10 (fuera de periodo) | [MERLIN, CMD 2026](https://ir.merlinproperties.com/wp-content/uploads/2026/03/CMD-2026-CNMV-1.pdf), leído solo por el explorador | Candidata `merlin-cyl-x-150mw-20260310` | «Castilla León | CYL X | 150» en la columna de MW IT. | Sin municipio. Releer el PDF. No es novedad semanal. |
| 21 | Prensa de 2026-04-23 y 24 (fuera de periodo) | [elEconomista](https://www.eleconomista.es/tecnologia/noticias/13885930/04/26/nxn-del-fondo-infrared-compra-el-data-center-de-la-antigua-sede-de-banco-popular-en-madrid-con-20-millones-de-inversion.html); DCD | `nxn-madrid-juan-carlos-i` | NxN Madrid ocupa el Edificio Abelias, antigua sede de Banco Popular (Hortaleza), propiedad de Santander según la prensa. | Corrección posible de `ubicacion.direccion`; la ficha tiene `no_derivar: true`. NxN no aclara si compra o alquila. |
| 22 | 2026-12-22 (presupuesto 2027) | [Noticias de Almería](https://www.noticiasdealmeria.com/almeria-eje-de-la-apuesta-digital-de-la-junta-por-mas-de-480-millones) | `junta-andalucia-sevilla-cpd-el-palenque` | Una diputada dice que el presupuesto de 2027 incluye 20 M€ para «culminar el centro de datos de la Cartuja». | Coincide con el resultado 25 del 7 de diciembre. Falta el proyecto de presupuestos; no sustituye los 34,1 M€ de obra. |
| 23 | Post de 16 a 20 de noviembre (fuera de periodo) | LinkedIn de Colt | `equinix-alcobendas-campus`; `colliers-20261008-fases` | MD5 «has reached Ready for Service, with its first phase delivering 4.1 MW of capacity». | Sin tipo y de un tercero; no resuelve el tipo de los 4 MW. Desfase con la inauguración del 22 de mayo. |
| 24 | 2026-12-27 | [laSexta](https://www.lasexta.com/noticias/sociedad/coste-medioambiental-macrocentros-datos-que-disparan-consumo-agua-luz-llenan-ruido-barrios_202612276b316b51182d56027dba5977.html) | Posiblemente `global-switch-madrid-yecora` | Vecinos de San Blas-Canillejas denuncian ruido (60 dB) y humo nocturno de un CPD de 24.000 m² y 70 MW, «a 30 metros» de sus casas. | No nombra al operador; la identificación es una inferencia. Quejas, no un acto administrativo. |
| 25 | 2026-12-23 | [Granada Económica](https://granadaeconomica.es/la-alcaldesa-marifran-carazo-visita-trevenque-group-para-impulsar-el-sector-tecnologico-en-granada/) | `trevenque-granada-cloud-center-andalucia` | Trevenque pide apoyo de la Administración para su data center. | Sin cifras ni ampliación concreta. |

## Hallazgos descartados como novedades de ficha

| Pista | Fuente / fecha | Motivo |
|---|---|---|
| ACS La Puebla, Orden VFL/1800/2026 e información pública (BOA de 22 de diciembre) | BOA y prensa, 22–23 de diciembre | Ya incorporado el 27 de diciembre (`acs-puebla-anexos-revisados-20261227`). |
| Black AI en Córdoba, Torrecampo y Cáceres | Economía Digital, 26 de diciembre | Ya incorporado desde el BORME del 22 de diciembre. |
| Pure DC Meco, CNMC CFT/DE/246/26; CPD Los Molinos, CFT/DE/309/26 | Listado y RSS de la CNMC, 17–23 de diciembre | Ya en las fichas `pure-dc-meco` y `sdi-chinchilla-cpd-los-molinos`. |
| Ecologistas en Acción (nota extremeña) y prensa sobre la vigencia del RD 1032 | 23–27 de diciembre | Repite lo incorporado el 26 de diciembre; no hay auto del Supremo. |
| Agua de AWS del Canal Imperial (totales anuales de iAgua) | Xataka, 24 de diciembre | Cálculo de prensa sobre volúmenes mensuales ya registrados en BDE y CAR. |
| Cese del director general del INAGA | Aragón Hoy, 23 de diciembre | Contexto institucional, sin efecto en fichas. |
| Consejo de Ministros del 21 de diciembre (RDL 47, 48 y 49/2026) | Referencia de Moncloa | Sin medidas sobre CPD, calor residual, RD 731 ni acceso. |
| Encargo a Nasertic de los CPD del Gobierno de Navarra; contrato TIC de La Rioja (UTE con Arsys); Santurtzi, mantenimiento del CPD municipal; Cogersa | TED y euskadi.eus, 21–23 de diciembre | Servicios de CPD administrativos sin cambio de capacidad. La UTE no vincula GPU de Arsys a ningún edificio. |
| DOCM: centro logístico de Tórtola de Henares, SET Pinilla-Olivares, plan parcial de Yeles, BESS; BOCyL: estudio de detalle en Segovia | 22–24 de diciembre | Sin relación con CPD. |
| ECX Sant Boi Barcelona SL (cambio de objeto); Fulgrim Data SL (pierde la unipersonalidad) | BORME de 21 y 24 de diciembre | No cambian titular, operador ni emplazamiento. Que ECX sea EdgeConneX es una inferencia. |
| Telefónica, nodo edge en València | Levante-EMV, 24 de diciembre (contenido cedido) | Sin emplazamiento. Sigue pendiente decidir si los nodos edge entran en el mapa. |
| Docks de la Marina de València | Levante-EMV, 27 de diciembre | La ficha ya está cancelada; solo confirma el destino municipal. |
| Proyecto de ley catalán de simplificación urbanística; Albert Tort (300–500 MW entre 2030 y 2035); Krolmap «103 MW IT»; Nostrum en AK&M; B200 en la región de Barcelona de CoreWeave | 22–27 de diciembre | No menciona los CPD, declaraciones agregadas, cifras de prensa sin fuente, noticias recicladas o documentación sin fecha. |
| Bechtle b-HAIS (Tenerife), jefe de obra en Cáceres, Benbros en Talayuela, Montaner en la subestación de AWS en Huesca, EOSOL en Cerdanyola, Rubix en Flix | Ofertas de empleo y agregadores, 21–27 de diciembre | Sin primaria ni emplazamiento acreditado. Talayuela es una pista de cobertura (Benbros, 10 MW sin tipo). |

## Candidatas a Últimos cambios

La fecha del hecho figura en cada fila; la de incorporación al mapa la fija la revisión.

| Título breve | Fecha del hecho | Identificador afectado | Fuente primaria |
|---|---|---|---|
| Publicado el informe ambiental estratégico del plan especial de Microsoft en Alcalá | 2026-12-23 (resolución del 27 de noviembre) | `microsoft-alcala-de-henares-campus` | [BOCM-20261223-42](https://www.bocm.es/boletin/CM_Orden_BOCM/2026/12/23/BOCM-20261223-42.PDF) |
| La Junta aprueba 1,7 millones para el CPD y el traslado de SCAYLE | 2026-12-23 | `scayle-leon-gaspar-morocho` | [Consejo de Gobierno de Castilla y León](https://comunicacion.jcyl.es/web/jcyl/Comunicacion/es/Plantilla100Detalle/1284663638052/_/1285709697190/Comunicacion) |
| La sociedad de la gigafactoría constituye cinco filiales en El Molló | 2026-12-23 (inscripción del 15) | `gigafactoria-ia-mora-la-nova-tivissa` | [BORME-A-2026-244-43](https://www.boe.es/borme/dias/2026/12/23/pdfs/BORME-A-2026-244-43.pdf) |
| La CNMC fija el intercambio mensual de permisos de demanda entre distribuidoras y REE | 2026-12-24 (resolución del 14) | `/red-electrica` | [BOE-A-2026-27148](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-27148) |

La adjudicación de Casa 47 no se propone como novedad mientras ninguna fuente vincule las parcelas al campus. Las modificaciones de los contratos del CESGA tampoco, porque no se ha leído su contenido.

## Fechas próximas para la siguiente ejecución

- **28 de diciembre:** BOPT con el proyecto de urbanización de El Molló (resultado 17).
- **30 de diciembre:** cierre del lote 2 de EuroHPC y presentación de la candidatura de la gigafactoría.
- **31 de diciembre:** vence la previsión de IQM Spark en la UPM y la apertura de NxN Madrid «en 2026».
- **4 de enero:** entrada en vigor de la Ley 10/2026 de Madrid (falta el número de la transitoria: la descarga de RLMA dio `CRAWL_LIVECRAWL_TIMEOUT`).
- **Hacia el 11–12 de enero:** fin de la información pública del PIGA de AWS.
- **13–14 de enero:** actas de Meta Talavera.
- **15 de enero:** vigor de la Ley 6/2026 valenciana; comprobar la orden del RD 731.
- **19 de enero:** apertura económica de la licitación de ADIF.
- **Hacia el 21 de enero:** posible fin del control del etiquetado.
- **26 de enero:** ofertas del CETEDEX.
- **27 de enero:** REE reanuda el análisis con H2030.
- La próxima ejecución satisfactoria debe incluir el **trabajo mensual de enero**.

## Búsquedas sin resultado suficiente, fallos y condiciones para retomarlas

Todas las comprobaciones son del **2026-12-28** y cubren publicaciones del 21 al 27 de diciembre, salvo que se indique.

| Identificador / ámbito | Fecha | Consulta o URL | Resultado y límite | Condición para retomarla |
|---|---|---|---|---|
| `exa-429-20261228` | 2026-12-28 | Exa en Valencia-Murcia-Baleares, CLM-CyL-Rioja-Navarra, cornisa norte, operadores y cómputo, y crawl del coordinador | **HTTP 429** persistente tras esperar. Fallo técnico, no ausencia de resultados. Sin ejecutar: RHPC Alicante, Black AI e Infotelecom en Palma, Cartagena Data Green, Guadalajara/Azuqueca, Alcázar de San Juan, Puertollano, Iberdrola Toledo, prensa de León, Burgos, Valladolid y Segovia, Pamplona, Torrelavega/RIC, Vigo (GPU municipal), Altamira, Iberia DC, ITG, Gradiant, Sarenet, ADI Garaia, Arakaldo, Ugarriza, BORME por operador, concentraciones de la CNMC y de la Comisión Europea, TED/PLACSP de GPU, BSC/MN5 y Fundación BSC, MasOrange y nube. | Con cuota o clave propia de Exa, en la próxima ejecución. |
| `nxn-madrid-20261228` | 2026-12-28 | nxndata.com | «Próxima inauguración en 2026». | Después del 31 de diciembre, o con una nota de apertura. |
| `navalmoral-doe-20261228` | 2026-12-28 | DOE 243 a 247 | Sin DIA, AAI ni licencia. | DOE de la semana siguiente. |
| `mentrida-docm-20261228` | 2026-12-28 | DOCM 243 a 246; BOP de Toledo | DOCM sin actos. El BOP de Toledo carga sin sumario, Dateas da 403 y Exa, 429. NEVIA no se intentó (POST). | DOCM de la semana siguiente; BOP con otra ruta; NEVIA con un cliente que haga POST. |
| `etiquetado-20261228` | 2026-12-28 | JSON del acto 2983; OEIL 2026/2895(DEA) | Sin cambios. | Evento fechado con `phasePending=false`; volver a mirar después del 21 de enero. |
| `rd1032-cautelares-20261228` | 2026-12-28 | Exa: «Tribunal Supremo medidas cautelares Real Decreto 1032/2026 auto», desde el 20 de diciembre | Solo prensa y la nota de Ecologistas. | Un auto o una nota del CGPJ; decisión esperada antes del 22 de febrero de 2027. |
| `calor-rd731-flexible-20261228` | 2026-12-28 | Consejo de Ministros del 21; BOE de la semana; avisos de REE, i-DE, UFD y e-distribución | Sin publicaciones. | Un Consejo que lo apruebe, una orden en el BOE o un aviso del gestor. RD 731, el 15 de enero. |
| `microsoft-iae-rlma` | 2026-12-28 | gestiona.comunidad.madrid/rlma_web; SIA 25/139 en transparencia | El informe no aparece en RLMA; la página SIA da 404 por GET. | Con navegador, o cuando la Comunidad enlace el informe. |
| `cesga-ejecucion-20261228` | 2026-12-28 | Pestaña «Ejecución» de CTS-2025-0021 y CTS-2025-0057 | La salida se corta antes de los archivos; la copia de Exa es anterior al 23. | Con navegador, o ante una nota del CESGA o la Xunta. |
| `bopa-asac-20261228` | 2026-12-28 | Sumario del BOPA de 22 de diciembre | El portal no devuelve el sumario por GET; Exa, 429. | Con cuota de Exa o con la URL directa de la resolución. |
| `bor-bon-20261228` | 2026-12-28 | BOR (`bor-portada?fecha=`) y BON 255 a 258 | El parámetro de fecha del BOR no funciona; del BON solo se leyeron las primeras 2.000 líneas, sin la administración local. | Otra ruta para el BOR; lectura por secciones del BON. |
| `cnmc-406-20261228` | 2026-12-28 | Fichas de expediente de la CNMC en texto y listado de concentraciones | 406 y 403. Títulos leídos por el RSS `/feed/all`. | Con Exa o navegador. |
| `borme-indice-20261228` | 2026-12-28 | Índice alfabético del BORME del 21; XML de Madrid del 23 | El archivo guardado no es legible por permisos; del XML se leyeron 335 de 1.440 líneas. | Lectura por provincia en la próxima pasada. |
| `upm-iqm-20261228` | 2026-12-28 | Nota de instalación en el periodo; blog de IQM | Sin nota. | Enero de 2027 (fecha vencida) o una nota de recepción. |
| `boa-titulos-20261228` | 2026-12-28 | BOA, BOPZ, BOPH y BOPT por títulos y por texto completo («centro de datos», Merlin, Magallón, Krolmap, Belchite, Escatrón, Copiapo, Amazon y otros) | Nada nuevo salvo ACS. La búsqueda funciona sin `&TITU=` vacío y con `+`; para frases, `TEXT-C` con `%22`. | DIGA de MAGA, licencia de Escatrón o resolución del INAGA. |
| `autonomicos-busqueda-20261228` | 2026-12-28 | DOGC, BOPB, BOPT, DOGV, BORM, BOIB, DOG, BOPV, BOC y BOCCE, por búsqueda | Sin actos de CPD salvo los citados. No leídos día a día. | Nueva semana o expediente concreto. No inferir ausencia. |
| `arquimea-idoven-arsys`, `csa-a40`, `adif`, `bsc-anubis` | 2026-12-28 | No repetidas | Sin publicación nueva que lo justifique (condiciones del 21 de diciembre). | Las mismas del 21 de diciembre. |

## Propuestas y validación

Se crean cuatro propuestas parciales en `research/propuestas-revision/`. Todas solo añaden `incertidumbres` y `fuentes`:

- [`microsoft-alcala-de-henares-campus.yaml`](propuestas-revision/microsoft-alcala-de-henares-campus.yaml): informe ambiental estratégico del SIA 25/139.
- [`gigafactoria-ia-mora-la-nova-tivissa.yaml`](propuestas-revision/gigafactoria-ia-mora-la-nova-tivissa.yaml): cinco filiales en El Molló.
- [`ingenostrum-badajoz-nostrum-evergreen.yaml`](propuestas-revision/ingenostrum-badajoz-nostrum-evergreen.yaml): adjudicación de seis parcelas a Data Riocaya.
- [`scayle-leon-gaspar-morocho.yaml`](propuestas-revision/scayle-leon-gaspar-morocho.yaml): aportación del Consejo de Gobierno del 23 de diciembre.

No proponen `estado`, `estado_detalle`, `superficie_parcela_m2`, `operador` ni `inversion_anunciada_eur`: cambiarlos sería un conflicto que debe decidir una persona. No incluyen `ultima_verificacion`. Las tres propuestas del 21 de diciembre se conservan sin cambios.

Se añaden once candidatas a `research/hallazgos.yaml`:

- `proposed`: `microsoft-alcala-iae-20261223`, `casa47-data-riocaya-parcelas-20261222`, `gigafactoria-filiales-borme-20261223` y `scayle-cg-equipamiento-20261223`.
- `awaiting_primary`: `ibereolica-paredes-de-nava-20261221`, `vdpc-sagunto-permisos-ide-20261221` y `asac-llanera-ampliacion-sekuens-20261222`.
- `detected`: `cnmc-intercambio-permisos-demanda-20261224`, `ree-arroyo-de-la-vega-ampliacion-20261224`, `merlin-cyl-x-150mw-20260310` y `scs-escriba-gpu-20261218`.

La evidencia nueva sobre CNS/DE/1175/26, Magallón, el CESGA, CoreWeave, NxN y la gigafactoría se enlaza a candidatas o seguimientos existentes, sin duplicarlos. Las entradas anteriores se conservan sin cambios.

No se ha ejecutado el validador. No se han modificado datos publicados, fechas factuales ni huellas. No se ha contactado con nadie ni se han hecho commits.

---

> Informe del 21 de diciembre de 2026, conservado como antecedente.

# Revisión semanal — 21 de diciembre de 2026

Periodo: **14–20 de diciembre de 2026**, ambos inclusive, Europe/Madrid. Se excluyen las publicaciones del día 21. Ámbito: España, incluidas islas, Ceuta y Melilla. El trabajo mensual de diciembre ya se hizo en la ejecución satisfactoria del 14, así que esta es solo semanal. Aun así se comprueban las fechas prometidas que vencían en la semana.

**Resultado: 22 asuntos relevantes, 7 candidatas nuevas y 3 propuestas parciales de ficha.** Hay cinco hechos con fuente primaria publicada en el periodo, comprobados por el coordinador:

- **CoreWeave en Arasur:** el BORME de 15 de diciembre domicilia CoreWeave AVQ01 SL en el campus MERLIN Edged de Ribera Baja.
- **Atenea:** el Gobierno Vasco sitúa el futuro superordenador del DIPC en Ibaeta, junto al ordenador cuántico, con instalación desde 2027. El DOUE de 16 de diciembre publica además un contrato del DIPC por un servidor con 8 GPU B200.
- **CETEDEX (Jaén):** Defensa declara el 16 de diciembre la capacidad operativa inicial del campus y ubica el futuro CPD en el edificio de IA. El pliego, licitado el 13, lo leyó el explorador.
- **Pozo San Jorge (Aller):** Sekuens aplaza a 2027 la licitación de las obras del CPD.
- **SWI Compute:** construye en Madrid un clúster GB300 NVL72 para abril de 2027, sin centro identificado.

No hay aperturas confirmadas. Templus CEU01 (15 de diciembre) y CoreWeave en Arasur (20 de diciembre) tenían fecha prometida en la semana y ninguna fuente primaria acredita la puesta en servicio. No hay normas estatales nuevas sobre centros de datos ni datos nuevos de REE. La suspensión de licencias de Barcelona del 18 de diciembre, la transitoria de la Ley 10/2026 de Madrid y las altas de Data Delta I y Cignus ya están en `data/actualizaciones.yaml` (19 de diciembre) y no se repiten.

## Método y límites

- **Antecedentes:** se leyeron las instrucciones del repositorio, `data/revision.yaml`, `research/hallazgos.yaml`, el informe del día 7 que conserva este archivo, el contexto de la ejecución del 14 y `data/actualizaciones.yaml`.
  - El informe y las candidatas de la ejecución del 14 (PR #51) no están en esta copia. Su memoria se usa solo como contexto: CETEDEX, la candidata del BSC y los fallos técnicos. Las decisiones del 15 de diciembre de `data/revision.yaml` sí están.
- **Exploración:** nueve subagentes, uno por ámbito, con un máximo de cinco a la vez. Cada uno recibió el periodo, su ámbito, sus pendientes y lo ya incorporado.
  - El coordinador releyó en la fuente primaria los hechos de la primera tabla.
  - La segunda tabla recoge lo que solo leyeron los exploradores.
  - Exa no devolvió 429 persistentes esta semana; solo uno aislado en Aragón, que se resolvió al repetir la búsqueda.
- **Boletines leídos día a día por los exploradores:**
  - BOE del 14 al 19, secciones I, III y V-B.
  - DOE del 14 al 18 (números 238 a 242).
  - DOCM del 14 al 17.
  - BOA, por búsqueda de títulos.
  - Los demás boletines autonómicos y los BOP solo se cubrieron por búsqueda; la ausencia de resultados en ellos no certifica que no haya anuncios.
- **Validación:** el agente no tiene shell. Las propuestas solo añaden `incertidumbres` y `fuentes`, según `scripts/apply-proposals.mjs` y `scripts/schema.mjs`.

## Pendientes vencidos de alto impacto

| Seguimiento | Motivo concreto de la comprobación | Resultado y decisión pendiente |
|---|---|---|
| `arquimea-inventario-ubicacion`, `arsys-gpu-ubicacion`, `idoven-telefonica-ubicacion` | Vencidos el 29 de octubre. Las búsquedas de ARQUIMEA e Idoven fallaron por 429 los días 7 y 14, y eso justifica una sola búsqueda con cuota. | Sin publicación nueva de los operadores. Idoven solo aparece en LinkedIn («owned NVIDIA DGX H100», sin edificio). Arsys, solo por un nombramiento. Siguen abiertos; no repetir sin una publicación del operador. |
| `upm-iqm-spark-ubicacion-20261023` | La fecha prometida («antes de que finalice 2026») está a punto de vencer. | Solo un LinkedIn del 11 de diciembre que repite la previsión. No hay nota de instalación ni de edificio. Comprobar en enero de 2027. |
| `colliers-20261008-fases` | Revisión hasta el 14 de diciembre; la apertura de NxN Madrid prometida para septiembre ha vencido. | La web de NxN sigue en «Próxima inauguración en 2026» (consultada el 21). Corrección del explorador de Cataluña: DC03 de DATA4 está en Alcobendas (`data4-alcobendas-mad01`) y los 14 MW de BCN1 son de `digital-realty-sant-adria-bcn1`, no de hscale. Colliers, citado por Cadena de Suministro el 15 de diciembre, repite «BCN1 14 MW IT», «MD5 4 MW IT» y «NxN 5 MW IT» sin informe primario. No se cierra nada. |
| `etiquetado-ue-control-publicacion` | Revisión hasta el 14 de diciembre. | JSON del acto 2983 sin cambios: `SCRUTINY_FINISHED` y `PUBLISHED` siguen con `phasePending: true`. OEIL 2026/2895(DEA) en «Awaiting committee decision». La objeción anunciada por Jutta Paulus en ENVI el 10 de diciembre no consta presentada. Sin DOUE. |
| `mentrida-venero-con09` | Revisión hasta el 14 de diciembre. | DOCM del 14 al 17 sin actos. La Gaceta (16 de diciembre) repite lo ya registrado. NEVIA sigue sin consultarse: hace falta un POST. Sigue abierto. |
| `navalmoral-licencia-202611` | Revisión hasta el 14 de diciembre; licencia prevista a finales de noviembre. | DOE del 14 al 18 sin DIA ni AAI del expediente AAI25/032. Cadena de Suministro (15 de diciembre) dice que «Merlin Edged ha iniciado la construcción», sin fuente; no se registra. Sigue abierto. |
| `adif-cpd-interconexion-20261016`, `csa-recuento-a40`, `masorange-inventario-centros`, `cloud-gpu-instalaciones-espana` | Vencidos en noviembre. | Sin novedades. ADIF, apertura económica el 19 de enero de 2027. La página del CSA sigue dando 503 en descarga directa; la copia de Exa no trae recuentos. |
| `templus-ceuta-apertura-202612` | Fecha prometida, 15 de diciembre, ya alcanzada. | La web de Templus (21 de diciembre) no anuncia la apertura: «Tier III Ready», 0,7 MW, 800 m². Ceuta Negocios (14 y 17 de diciembre) atribuye al presidente de la Cámara una puesta en marcha el 15 de febrero. No cambiar estado ni fecha sin el operador. |
| `coreweave-alava-gpu-ubicacion` | Fecha prometida, 20 de diciembre, alcanzada. | Hallazgo 1: primer vínculo oficial entre CoreWeave y el campus. No acredita toma de posesión ni entrega de Arasur 02. |

El vencimiento de `revisar_antes` es una prioridad de trabajo. No acredita cambios y no se ha renovado ninguna fecha.

## Hallazgos con fuente primaria

### Comprobados por el coordinador en la fuente primaria

| Nº | Fecha del hecho / publicación | URL primaria | Identificador | Campo afectado | Dato anterior | Dato propuesto para revisión | Fragmento de evidencia | Decisión pendiente |
|---|---|---|---|---|---|---|---|---|
| 1 | Inscripción 2026-12-04; BORME 2026-12-15 | [BORME-A-2026-238-01](https://www.boe.es/borme/dias/2026/12/15/pdfs/BORME-A-2026-238-01.pdf), acto 562198 | `merlin-edged-ribera-baja-arasur`; seguimiento `coreweave-alava-gpu-ubicacion` | `incertidumbres` (vínculo con el cliente) | La ficha no menciona a CoreWeave. | CoreWeave AVQ01 SL traslada su domicilio social al campus MERLIN Edged de Ribera Baja. | «COREWEAVE AVQ01 SOCIEDAD LIMITADA. […] Cambio de domicilio social. C/ MERLIN EDGED, AVENIDA RIBERA BAJA S/N 01213». | Propuesta parcial. Un domicilio no prueba edificio, equipo ni entrega. No rellenar `cliente_ancla` sin nota del operador. |
| 2 | 2026-12-14 | [Irekia, nota 115025](https://www.irekia.euskadi.eus/eu/news/115025) | `dipc-donostia-centro-supercomputacion`; relacionado con `ibm-euskadi-donostia-computacion-cuantica` | Ubicación de Atenea | «Atenea no consta instalado», sin lugar ni fecha. | Atenea irá en Ibaeta, junto al ordenador cuántico; instalación desde 2027; diez veces la capacidad de Hyperion. | «ATENEA dago, Ibaetan, ordenagailu kuantikoaren ondoan, kokatuko den etorkizuneko superordenagailua. Haren instalazioa 2027an hasiko da». | Propuesta parcial. Decidir en qué ficha va Atenea; las coordenadas de Lardizabal 4 no le corresponden. |
| 3 | Contrato 2026-12-11; DOUE 2026-12-16 | [TED 874819-2026](https://ted.europa.eu/en/notice/-/detail/874819-2026) | `dipc-donostia-centro-supercomputacion` | `computo` (contratado) | Sin entrada. | Servidor con 8 GPU NVIDIA B200, CC2026/08, Nemix, 447.413 € sin IVA, 4 meses. | «Suministro de un servidor con 8 GPUs NVIDIA B200 […] Date of the conclusion of the contract: 11/12/2026». | En la misma propuesta, como incertidumbre. Sin edificio ni vínculo con Atenea. |
| 4 | 2026-12-16 | [Defensa](https://www.defensa.gob.es/gabinete/notasPrensa/2026/12/DGC-261216-CETEDEX-JAEN.html) | Candidata `inta-cetedex-jaen-cpd-20261216` | Cobertura | Sin ficha. | Capacidad operativa inicial del CETEDEX. El CPD irá en el edificio de IA. Dos contratos de más de 120 M€ en conjunto, autorizados el 9 de diciembre. | «un centro de procesamiento de datos, que se ubicará en el edificio dedicado a la inteligencia artificial». | El detalle del pliego, en el hallazgo 9. Alta tras adjudicación o localización del edificio. |
| 5 | 2026-12-18 | [IDEPA](https://www.idepa.es/detalle-noticia/-/asset_publisher/ffsyxGQomDym/content/sekuens-impulsa-ocho-polos-tecnologicos-con-72-millones-de-euros-para-extender-la-innovacion-y-generar-nuevas-oportunidades) | `sekuens-aller-pozo-san-jorge` | `estado_detalle` | Intención de iniciar obras en 2026. | Proyecto integral en redacción y licitación de las obras prevista en 2027. Sigue en `en_tramitacion`. | «Actualmente se trabaja en el proyecto integral y está previsto licitar las obras en 2027.» | Propuesta parcial. Reescribir el `estado_detalle` en la revisión. |
| 6 | 2026-12-15 | [SWI Compute, PR Newswire](https://en.prnasia.com/releases/apac/swi-compute-selects-gigabyte-as-primary-oem-for-its-nvidia-accelerated-ai-cloud-in-europe-560600.shtml) | Seguimiento existente `swi-templus-alcala-ubicacion`; sin duplicar | Hardware y calendario | Chips de NVIDIA sin modelo; abril de 2027 solo en prensa. | Clúster GB300 NVL72 en construcción en Madrid, con lanzamiento previsto en abril de 2027, y Vera Rubin NVL72. | «In Madrid, SWI Compute is building an NVIDIA GB300 NVL72 cluster, scheduled to launch in April 2027». | No nombra Templus, Alcalá ni potencia. No crear fila de cómputo ni asignar centro. |
| 7 | 2026-12-18 | [Subgen AI / Nasdaq](https://view.news.eu.nasdaq.com/view?id=b7204635c9125205450a41e601c93e19e&lang=en&src=listed) | Candidata `substrate-nextbit-gpu-20261218` | Cómputo previsto sin centro | Sin registro. | 20 servidores GPU en un centro de España: 10 RTX PRO 6000 en el primer trimestre de 2027 y 10 B300 condicionados a financiación. | «20 dedicated GPU servers, hosted in a data centre in Spain». | No asignar a Torrehierro (la prensa dice que el centro es de un tercero). No inferir GPU por servidor. |
| 8 | Anuncio 2026-01-26; BOE 2026-02-06 (fuera de periodo, citado otra vez en la semana) | [BOE-B-2026-3291](https://www.boe.es/diario_boe/txt.php?id=BOE-B-2026-3291) | Candidata `ignis-villalbilla-data-beta-ii` | Cobertura y `conexion_electrica` | Sin ficha. | SET Beta II 220/20 kV (4 × 100 MVA) y línea a la Atanzón–Ardoz 220 kV, en Villalbilla, de Ignis Data Alfa, para un CPD de 181,62 MW sin tipo en autoconsumo con 7 fotovoltaicas. | «conectar las instalaciones de un Centro de Procesamiento de Datos (CPD) IGNIS DATA BETA II de potencia 181,62 MW con la red de transporte». | Hueco de cobertura, no novedad. Recuperar el plan especial SIA-26/037 antes del alta. No convertir MVA ni tipificar los 181,62 MW. |
| 9 | Documento de abril de 2026 (fuera de periodo; primaria de Economía Digital del 19 de diciembre) | [Resumen ejecutivo del PEI Henares Digital Campus fase 2](https://www.comunidad.madrid/transparencia/sites/default/files/regulation/documents/4_resumen_ejecutivo_6.pdf) | Candidata existente `madrid-cpd-expedientes-sin-ficha-20261207`; sin duplicar | Emplazamiento y conexión | Municipios sin parcelas; los 112 MW por edificio solo en prensa. | La fase 2 está en Loeches: DC1 (Data Tessera I) y DC2 (Data Tria I), de 112 MW «de potencia total» cada uno, recinto de 25,89 ha, SET Loeches I y II 220/30 kV. Promueve Ignis Data Tria. La fase 1 está en Torres de la Alameda. 484 MW de demanda ya otorgada en Loeches 400 y San Fernando 400, en autoconsumo con TotalEnergies. | «dos edificios de Centros de Procesamiento de Datos (CPDs), uno asociado al proyecto DATA TESSERA I de 112 MW de potencia total, denominado "DC1 Loeches"». | Completa el siguiente paso de la candidata. Los 112 MW no son IT. No consta si los 484 MW cubren una fase o las dos. Es un borrador de carácter estimativo. |
| 10 | Ley de 2026-12-10; DOGV 2026-12-15; vigor 2027-01-15 | [DOGV, Ley 6/2026](https://dogv.gva.es/es/eli/es-vc/l/2026/12/10/6/dof/spa/html); [ficha BOE](https://www.boe.es/buscar/doc.php?id=DOGV-r-2026-90306) | Candidata `cv-ley-6-2026-suelo-20261215` | Marco de los PIA | Sin registro. | Deroga el TRLOTUP. Los PIA con solicitud registrada antes del 15 de enero pueden acabar con la ley anterior (transitoria primera.2). | «proyectos de interés autonómico cuya solicitud de inicio se hubiera registrado […] antes de la entrada en vigor de esta ley podrán concluir su tramitación conforme […] a la legislación anterior». | Corrige la inferencia del explorador, que solo vio la transitoria primera.3: El Lobo, admitido a trámite, encaja en la primera.2. No menciona los CPD en lo leído. |

### Fuente primaria localizada por los exploradores, no releída por el coordinador

| Nº | Fecha | URL primaria | Identificador | Dato | Fragmento según el explorador | Decisión pendiente |
|---|---|---|---|---|---|---|
| 11 | Licitación 2026-12-13; ofertas hasta 2027-01-26 | [PPT del expediente 582026061200](https://contrataciondelestado.es/FileSystem/servlet/GetDocumentByIdServlet?cifrado=QUC1GjXXSiLkydRHJBmbpw%3D%3D&DocumentIdParam=%2BHxs5yieCug43RqbKkhmJrh4M9iRQne5C%2BbQkUREdtTFbxQ9bONyAFSF7Yv5JhaV%2BfNMbD04iOuWwLkSK%2Bv1cHQT3yae8VdO6Z43qNqgEVV7QB3HKyQaFUExmUVQCerk) | `inta-cetedex-jaen-cpd-20261216` | 24 servidores HPC de 8 GPU, ampliables a 32. CPD Tier IV con refrigeración líquida directa y 500 kW térmicos por isla. Valor estimado de 50 M€. | «veinticuatro (24) servidores HPC basados en GPU». «El CPD […] con Tier IV». | Releer el pliego. El valor estimado procede de un agregador. |
| 12 | Resolución 2026-11-05 (fuera de periodo) | [CNMC CFT/DE/160/26](https://www.cnmc.es/sites/default/files/6952981.pdf) | Candidata existente `cnmc-conflictos-demanda-cpd-sin-registrar-20261207`; sin duplicar | Lurra Generación: CPD de 10 MW en Villena. La CNMC estima parcialmente: desestima el acceso a 20 kV en la ST Villena 132/20 kV y ordena a i-DE comunicar la alternativa a 66 kV. | «procede desestimar la pretensión principal de reconocimiento del acceso por 10 MW en el nivel de 20 kV». | El coordinador releyó el título y los antecedentes; el sentido del resuelve lo leyó el explorador. Cruzar con L14 REIS Casa del Padre, en el mismo nudo. Son MW de acceso solicitados. |
| 13 | Acuerdo 2026-11-26 | [CNMC CNS/DE/1175/26](https://www.cnmc.es/expedientes/cnsde117526) | Candidata `cnmc-caducidad-permisos-demanda-20261126` | Contestación a la consulta de REE sobre la caducidad de los permisos de acceso de demanda. | Título del expediente. | Solo se leyó la ficha. El contenido (5 años, Retamar y Carrió) viene de elEconomista. |
| 14 | 2026-12-14 | [Comisión Europea, API de la iniciativa 19293](https://ec.europa.eu/info/law/better-regulation/brpapi/groupInitiatives/19293) | `consulta-estandares-minimos-centros-datos-2026`; candidata `estandares-minimos-consulta-cerrada-20261214` | Consulta cerrada con 10.103 respuestas; solicitud de datos con 344. | `"receivingFeedbackStatus":"CLOSED"`. | Actualizar el hito previsto. La página de MITECO sigue en futuro. |
| 15 | 2026-12-17 | [Ecologistas en Acción](https://www.ecologistasenaccion.org/382088/ecologistas-en-accion-lleva-al-supremo-la-defensa-de-los-limites-a-la-expansion-de-los-centros-de-datos/) | `rd-1032-2026` | La asociación se persona como codemandada en defensa del RD 1032/2026. | «se ha personado como codemandada ante el Tribunal Supremo». | Nota de parte, sin diligencia del Supremo. Puede añadirse a `actores`. No se crea candidata. |
| 16 | 2026-12-15 | [Cámara de España](https://www.camara.es/camara-de-comercio-de-ceuta-impulsa-junto-la-camara-de-espana-el-programa-nacional-camaras-ia-para) | Candidata `camara-ceuta-ia-gpu-20261215` | Centro de Computación de IA Generativa en Ceuta, con la Universidad de Granada. | «el Centro de Computación de Inteligencia Artificial Generativa, desarrollado junto a la Universidad de Granada». | La nota no da ubicación ni GPU. Templus y las 16 GPU salen solo de la prensa. |
| 17 | DOUE 2026-12-18 | [TED 884690-2026](https://ted.europa.eu/es/notice/-/detail/884690-2026) | Sin candidata | Cogersa (Serín, Gijón) licita equipamiento para las salas de su CPD corporativo: 380.862 €, 5 años. | «Suministros de infraestructura y equipamiento para las salas del centro de procesamiento de datos de Cogersa». | CPD corporativo de escala menor, sin potencia. No se propone alta. |

## Resultados sin fuente primaria suficiente

| Nº | Fecha | Fuente | Identificador | Dato | Límite y decisión pendiente |
|---|---|---|---|---|---|
| 18 | 2026-12-16 y 17 | [ABC](https://www.abc.es/economia/merlin-negocia-gobierno-ibex-entrar-gigafactoria-ia-20261216011817-nt.html); [elEconomista](https://www.eleconomista.es/vivienda-inmobiliario/noticias/14037226/12/26/merlin-alojara-en-su-centro-de-tres-cantos-la-sede-madrilena-de-la-gigafactoria-de-ia.html); DCD | `gigafactoria-sede-madrid`, `gigafactoria-candidatura-sedes`, `merlin-edged-tres-cantos` | La sede madrileña de la gigafactoría pasaría de San Fernando a MERLIN Tres Cantos, con 20 MW reservados. ABC dice que MERLIN negocia entrar en el accionariado; elEconomista, que solo alquilaría. | Versiones contradictorias, sin nota de la SETT ni de MERLIN. El plazo de EuroHPC vence el 30 de diciembre. |
| 19 | 2026-12-15 | [Economía Digital](https://www.economiadigital.es/empresas/telefonica-acs-santander-gobierno-compran-24-millones-terrenos-gigafactoria-europea-ia.html); EbreDigital | `gigafactoria-ia-mora-la-nova-tivissa` | Compra de dos fincas de El Molló por 23,77 M€ (23,47 según EbreDigital), con derechos de acceso de 54 MW (20 de Cetenis, 20 cedidos por FRV y 14 «identificados»). GETE-Ecologistes alega contra una consulta ambiental de las líneas de media tensión del «centre de dades El Molló». | Cifras discordantes; la ficha registra 34 + 20 MW. Falta acuerdo del Govern o del Incasòl y el expediente ambiental. |
| 20 | 2026-12-19 y 20 | Hoy, vía resumen de beloud.com; ofertas de empleo | `ingenostrum-badajoz-nostrum-evergreen` | IREN prevé iniciar las obras de la primera fase en el primer trimestre de 2027. | La ficha recoge octubre de 2026 como previsión de la empresa. Falta la URL original o una nota de IREN. |
| 21 | 2026-12-14 a 18 | Zamora3punto0; La Opinión de Zamora | `frv-edison-monfarracinos-zamora` | El consejero dice que el proyecto sigue en tramitación y pendiente de informes, entre ellos el de la CHD. | Declaración sin acto administrativo. |
| 22 | 2026-12-15 | [Cadena de Suministro](https://www.cadenadesuministro.es/monograficos/mercado-centros-datos-trata-adaptarse-creciente-demanda_1520067_102.html), que resume a Colliers | `colliers-20261008-fases`, Kumo, Sarenet | Madrid con 212 MW IT operativos. Kumo, 2,4 MW IT; Nunsys, 1 MW IT; NxN, 5 MW IT; Sarenet Derio, 2 MW; «Iberia DC» en Cantabria, 2 MW. | Informe no localizado. Contradice la tipificación de Kumo registrada. No cambiar fichas con un resumen de prensa. |

## Hallazgos descartados como novedades de ficha

| Pista | Fuente / fecha | Motivo |
|---|---|---|
| Barcelona suspende licencias de CPD | Ajuntament y BOPB, 18 de diciembre | Ya incorporada el 19 de diciembre (`barcelona-suspension-licencias-cpd-2026`). |
| Orden VFL/1777/2026, red de 15 kV de Microsoft en Puerto Venecia | BOA, 17 de diciembre | Ya está en la ficha de Microsoft Zaragoza. |
| Fin de la información pública del PIGA de AWS | BOA de 3 de diciembre | No ha vencido: el cálculo del explorador da el 11 o 12 de enero de 2027, sin comprobar el calendario de festivos. |
| ACS La Puebla (fibrocemento), Forestalia (petición de paralización), alegaciones al PIGA, agua autorizada a AWS (iAgua) | 16–18 de diciembre | Posiciones de parte o datos ya publicados en autorizaciones de mayo a julio. Lo de iAgua puede cotejarse con las fichas como corrección. |
| Enagás: 29 solicitudes de CPD para conectarse a gas | 19 de diciembre | Agregado sin proyectos identificados. |
| Mociones de Talavera y críticas de Castilla y León al RD 1032; recursos anunciados por Madrid y Andalucía | 14–16 de diciembre | Posiciones políticas o anuncios sin admisión. |
| Global Switch Madrid 2, Data Delta I, Nabiax (DCD reindexado), AAI de Atazar Agua | 14–17 de diciembre | Ya registrados, reindexados o sin relación con CPD. |
| CPD del CICA en Sevilla (prórroga de arrendamiento), licencias Oracle de la Junta, contratos menores de CPD públicos en Canarias, Unizar, MAZ, Navarra (Nasertic) y Baleares (ParcBIT) | 14–18 de diciembre | Renovaciones y equipamiento de CPD administrativos sin cambio de capacidad. El CPD del ParcBIT puede revisarse como cobertura. |
| AK&M sobre Nostrum, Zegona y MasOrange; Templus–Grupo Aire; Quetta (apoderados); Flex, renombrada Axiom; Eiffage–Suris | 14–21 de diciembre | Noticias recicladas o cambios que no afectan a operadores ni emplazamientos. |
| Occentus renombrada NxN Data Center Services Iberia | BORME 16 de diciembre, vía Empresia | Confirma la compra ya conocida; no ubica GPU (`occentus-nixval-gpu-instalacion` sigue abierto). |
| Eiffage trabaja en NxN Valencia (Nx01) | Nota de Eiffage, 16 de diciembre | Solo confirma que la obra continúa; la apertura sigue en 2027 sin mes. |
| Ley 6/2026 de Madrid (fianzas), Orden TED/1358/2026, Orden PJC/1371/2026, autorizaciones de REE en Beariz y Castejón | BOE, 15–19 de diciembre | Sin relación con centros de datos. |
| Infrastructure Colo Spagna (Aegis Bidco), Bechtle b-HAIS en Tenerife, RHPC en Alicante, Altamira (Cantabria), RIC Energy en Torrelavega | 14–19 de diciembre | Sin emplazamiento o sin fuente primaria. Pistas de cobertura para otra pasada. |

## Candidatas a Últimos cambios

La fecha del hecho figura en cada fila; la de incorporación al mapa la fija la revisión.

| Título breve | Fecha del hecho | Identificador afectado | Fuente primaria |
|---|---|---|---|
| Una sociedad de CoreWeave se domicilia en el campus de MERLIN en Arasur | 2026-12-15 (inscripción del 4) | `merlin-edged-ribera-baja-arasur` | [BORME-A-2026-238-01](https://www.boe.es/borme/dias/2026/12/15/pdfs/BORME-A-2026-238-01.pdf) |
| El superordenador Atenea irá en Ibaeta y se instalará desde 2027 | 2026-12-14 | `dipc-donostia-centro-supercomputacion` | [Irekia](https://www.irekia.euskadi.eus/eu/news/115025) |
| Asturias aplaza a 2027 la licitación de las obras del CPD del pozo San Jorge | 2026-12-18 | `sekuens-aller-pozo-san-jorge` | [IDEPA](https://www.idepa.es/detalle-noticia/-/asset_publisher/ffsyxGQomDym/content/sekuens-impulsa-ocho-polos-tecnologicos-con-72-millones-de-euros-para-extender-la-innovacion-y-generar-nuevas-oportunidades) |

El CETEDEX, Villalbilla, Substrate y la consulta europea no se proponen como novedades hasta que tengan ficha o se actualice la existente.

## Búsquedas sin resultado suficiente, fallos y condiciones para retomarlas

Todas las comprobaciones son del **2026-12-21** y cubren publicaciones del 14 al 20 de diciembre, salvo que se indique.

| Identificador / ámbito | Fecha | Consulta o URL | Resultado y límite | Condición para retomarla |
|---|---|---|---|---|
| `arquimea-idoven-arsys-20261221` | 2026-12-21 | Exa: «ARQUIMEA Research Center GPU cluster Tenerife La Laguna», «Idoven DGX H100 Telefónica data center», «Arsys GPU Blackwell centro de datos Logroño» | Sin publicación del operador. Se repitieron porque el 429 de las semanas anteriores impidió buscarlas. | Solo con una publicación nueva del operador o un caso de cliente. No repetir semanalmente. |
| `upm-iqm-20261221` | 2026-12-21 | Exa: «IQM Spark Universidad Politécnica de Madrid ordenador cuántico instalado», desde el 20 de noviembre | Solo LinkedIn del 11 de diciembre con la previsión. | Enero de 2027 (fecha vencida) o una nota de recepción. |
| `nevia-mentrida-20261221` | 2026-12-21 | NEVIA (neva.jccm.es) | No consultada: el formulario exige POST y las herramientas solo hacen GET. Fallo técnico repetido. | Cliente que haga POST o anuncio en el DOCM. No repetir por GET. |
| `navalmoral-doe-20261221` | 2026-12-21 | Sumarios del DOE del 14 al 18 (números 238 a 242) | Sin DIA ni AAI del AAI25/032. | DOE de la semana siguiente. |
| `adif-placsp-20261221` | 2026-12-21 | «4.26/27520.0047» y «ADIF interconexión CPD Delicias Atocha Villaverde DWDM adjudicación», desde el 1 de noviembre | Solo la corrección de fechas de noviembre. | Después del 19 de enero de 2027 (apertura económica). |
| `colliers-informe-diciembre` | 2026-12-21 | Informe de Colliers de diciembre de 2026 en colliers.com | No localizado; solo resúmenes de prensa. | Si Colliers lo publica, contrastar las tipificaciones con el operador antes de usarlas. |
| `bopb-4029939` | 2026-12-21 | PDF del anuncio 4029939 del BOPB | `CRAWL_TIMEOUT` en dos intentos. | Innecesario mientras la ficha de Barcelona no lo pida. |
| `boa-titulos-20261221` | 2026-12-21 | BOA por títulos: «centro de datos», «Merlin», «Magall%F3n», «Krolmap», «Belchite», «Escatr%F3n», «Amazon», «Kaysa» | Nada posterior al 11 de diciembre salvo Microsoft. Los términos con tilde deben codificarse (`%F3`). | DIGA de MAGA, licencia de Escatrón o resolución del INAGA. |
| `merlin-magallon-vecinos` | 2026-12-21 | Exa: «Merlin Magallón centro de datos vecinos presentación» (10–21 de diciembre) | Sin rastro de la presentación anunciada para mediados de diciembre. | Con un BOA o una nota municipal. |
| `cesga-sionlla-20261221` | 2026-12-21 | Exa: «Cesga nueva sede A Sionlla inauguración Finisterrae IV» y noticias de cesga.es | Sin inauguración. La ficha CTS-2025-0021 sigue sin recepción en la copia de Exa. | Enero de 2027; la promesa «antes de Navidad» vence el 25. |
| `coreweave-merlin-nota` | 2026-12-21 | Exa: notas de MERLIN, CoreWeave, Edged y la CNMV | Solo el BORME del hallazgo 1. | Nota de entrega de Arasur 02 o resultados anuales de MERLIN. |
| `csa-a40-20261221` | 2026-12-21 | cidadedastic.gal, servicios del CSA | 503 en descarga directa; la copia de Exa no tiene recuentos. | Catálogo o inventario fechado. |
| `bsc-anubis-20261221` | 2026-12-21 | bsc.es, página técnica de MareNostrum 5 | Bloqueo anti-bots (Anubis). | Con navegador o una nota de EuroHPC. |
| `idoven-linkedin` | 2026-12-21 | Perfiles de LinkedIn de Idoven | «owned NVIDIA DGX H100», sin edificio. | No es fuente suficiente; esperar al operador o a Telefónica. |
| `gigafactoria-primaria-20261221` | 2026-12-21 | govern.cat, gencat, digital.gob.es, eurohpc y SETT | Sin nota sobre la candidatura ni sobre la sede de Madrid. | Después del 30 de diciembre (cierre del lote 2). |
| `rd1032-cautelares-20261221` | 2026-12-21 | «Tribunal Supremo medidas cautelares real decreto centros de datos 1032/2026» | Solo prensa y la nota de Ecologistas. | Un auto o una nota del CGPJ; decisión esperada antes del 22 de febrero de 2027. |
| `calor-rd731-flexible-20261221` | 2026-12-21 | Decreto de calor residual, apertura del RD 731, avisos de REE, i-DE y UFD | Sin publicaciones. Consejo de Ministros del 15 de diciembre sin asuntos de red ni de CPD. | Un Consejo que lo apruebe, una orden en el BOE o un aviso del gestor. |
| `autonomicos-busqueda-20261221` | 2026-12-21 | DOGC, BOJA, DOG, BOPV, BOCyL, BORM, BOIB, DOGV, BOC, BOPA y BOP, por búsqueda | Sin actos de CPD salvo los ya citados. No leídos día a día. | Nueva semana o expediente concreto. No inferir ausencia. |

## Propuestas y validación

Se crean tres propuestas parciales en `research/propuestas-revision/`. Todas solo añaden `incertidumbres` y `fuentes`:

- [`merlin-edged-ribera-baja-arasur.yaml`](propuestas-revision/merlin-edged-ribera-baja-arasur.yaml): vínculo registral con CoreWeave AVQ01.
- [`dipc-donostia-centro-supercomputacion.yaml`](propuestas-revision/dipc-donostia-centro-supercomputacion.yaml): ubicación de Atenea en Ibaeta y el contrato de 8 B200.
- [`sekuens-aller-pozo-san-jorge.yaml`](propuestas-revision/sekuens-aller-pozo-san-jorge.yaml): licitación de las obras en 2027.

No proponen `estado`, `estado_detalle`, `cliente_ancla` ni filas de `computo`. Cambiarlos sería un conflicto o queda fuera del integrador, así que se dejan para la revisión. No incluyen `ultima_verificacion`.

Se añaden siete candidatas a `research/hallazgos.yaml`:

- `awaiting_primary`: `inta-cetedex-jaen-cpd-20261216` y `camara-ceuta-ia-gpu-20261215`.
- `detected`: `ignis-villalbilla-data-beta-ii`, `substrate-nextbit-gpu-20261218`, `cv-ley-6-2026-suelo-20261215`, `cnmc-caducidad-permisos-demanda-20261126` y `estandares-minimos-consulta-cerrada-20261214`.

La evidencia nueva de Henares, Lurra, SWI, Templus y CoreWeave se enlaza a candidatas o seguimientos existentes, sin duplicarlos. Las entradas anteriores se conservan sin cambios. Algunas ya resueltas en `data/revision.yaml`, como `madrid-ley-10-2026-cpd-20261204`, siguen en el archivo por la regla de no borrar.

No se ha ejecutado el validador. No se han modificado datos publicados, fechas factuales ni huellas. No se ha contactado con nadie ni se han hecho commits.

---

> Informe del 7 de diciembre de 2026, conservado como antecedente. El del 14 de diciembre está en el PR #51 y no figura en esta copia.

# Revisión semanal y mensual — 7 de diciembre de 2026

Periodo semanal: **30 de noviembre – 6 de diciembre de 2026**, ambos inclusive, Europe/Madrid. Se excluyen las publicaciones del día 7. Ámbito: España, incluidas islas, Ceuta y Melilla. Es la primera ejecución de diciembre, así que incluye también el trabajo mensual.

**Resultado: 25 asuntos relevantes, 12 candidatas nuevas y 4 propuestas parciales de ficha.** Hay seis hechos con fuente primaria publicada en la semana, todos comprobados por el coordinador:

- **AWS en Aragón:** aprobación inicial del PIGA de los tres campus de consolidación (BOA de 3 de diciembre).
- **Reserva de capacidad:** 560,15 MW de acceso de demanda reservados en 21 nudos por renuncias del RDL 7/2026 (BOE de 3 de diciembre).
- **Meta Talavera:** se fijan las actas previas a la ocupación (DOCM de 4 de diciembre).
- **CIEMAT en Trujillo:** contrato para proyectar un CPD nuevo en el CETA (BOE de 1 de diciembre).
- **Exoscale:** abre su zona de nube en Adam Alcalá (2 de diciembre).
- **SpainDC:** nota primaria de su recurso ante el Supremo.

No hay aperturas confirmadas ni normas estatales nuevas sobre centros de datos.

## Método y límites

- **Exploración:** nueve subagentes, uno por ámbito de `docs/INVESTIGACION-PROGRAMADA.md`, con un máximo de cinco simultáneos. Cada uno recibió el periodo, su ámbito, sus pendientes y la lista de asuntos ya incorporados. El coordinador releyó en la fuente primaria los hechos que se registran como tales y separa los que solo pudo citar a partir del explorador.
- **Límite de Exa:** devolvió **HTTP 429** desde la mitad de la ejecución.
  - Afectó con fuerza a cuatro ámbitos: Andalucía, Extremadura, Canarias, Ceuta y Melilla; Valencia, Murcia y Baleares; Castilla-La Mancha, Castilla y León, La Rioja y Navarra; y Galicia, Asturias, Cantabria y País Vasco.
  - También impidió al coordinador releer tres PDF: el BOCM de 4 de diciembre y dos informes de MERLIN.
  - Esos ámbitos se cubrieron leyendo directamente BOE, DOE, DOCM, BOCyL, la búsqueda de títulos del BOA y webs de operadores.
  - **No se han revisado día a día** BOJA, BOC Canarias, BOCCE, BOME, DOG, BOPA, BOC Cantabria, BOPV, BOB, BOG, BOTHA, BOR, BON, BORM, BOIB, DOGV ni los BOP. La ausencia de hallazgos en ellos no certifica ausencia de anuncios.
- **BOE:** la API de sumarios sigue devolviendo HTTP 400 (la herramienta no envía la cabecera `Accept`) y el buscador rechaza los parámetros. Se leyeron por sumario las secciones I y III del 30 de noviembre al 5 de diciembre y parte de la V; el sábado 6 no se revisó.
- **Validación:** el agente no tiene shell y no ha ejecutado el validador; las propuestas se ajustaron leyendo `scripts/apply-proposals.mjs` y `scripts/schema.mjs`.

## Pendientes vencidos de alto impacto

| Seguimiento | Motivo concreto de la comprobación | Resultado y decisión pendiente |
|---|---|---|
| `arquimea-inventario-ubicacion`, `arsys-gpu-ubicacion`, `idoven-telefonica-ubicacion` | Vencidos el 29 de octubre y sin buscar desde el 26 de octubre por el fallo 402 de noviembre. Se reabren porque el buscador volvió a funcionar; no hay publicación nueva que lo justifique. | Sin publicación nueva desde finales de octubre. Arsys solo aparece por la certificación Tier III Facility de Logroño (12 de noviembre), que no vincula GPU. La búsqueda de ARQUIMEA en Tenerife falló por 429. Siguen abiertos; retomar solo con una publicación del operador. |
| `upm-iqm-spark-ubicacion-20261023` | Vencido el 25 de noviembre; la fecha prometida, fin de 2026, se acerca. | Solo notas del 24 de noviembre que repiten «antes de que termine 2026», sin edificio ni recepción. Comprobar en enero de 2027. |
| `adif-cpd-interconexion-20261016` | Vencido el 2 de noviembre. | BOE-B-2026-36698 (10 de noviembre) amplió el plazo: ofertas hasta el 20 de noviembre y apertura económica el 19 de enero de 2027. Pliegos antiguos sitúan el CPD de Villaverde Bajo en la calle del Zafiro, pero no se ha leído el pliego técnico de esta licitación. Sigue abierto. |
| `csa-recuento-a40`, `ctic-recepcion-gpu`, `itg-celia-gpu-ubicacion` | Vencidos el 13 y 14 de noviembre. | La página de servicios del CSA devolvió 503. ARQADE (CT004/2026) sigue «Finalizado», sin acta de recepción. Para ITG no hay publicación nueva. Siguen abiertos. |
| `masorange-inventario-centros`, `cloud-gpu-instalaciones-espana`, `stackscale-aire-gpu-reparto`, `paivotal-b300-despliegue` | Vencidos a mediados de noviembre. | Sin publicaciones nuevas. Un anuncio de LinkedIn de «B300 in Madrid» (16 de noviembre) no tiene vínculo demostrado con Paivotal. |
| `towinia-zamora-gpu-traslado` | Vencido el 14 de noviembre. La inauguración prometida para septiembre y la activación en el cuarto trimestre de 2026 están vencidas o a punto de vencer. | La web sigue invitando a reservar «antes de la inauguración». La única dirección es la de contacto de TYBSI SL. Sin apertura acreditada. |
| `mentrida-venero-con09`, `navalmoral-licencia-202611`, `dayone-escatron-licencia-20261130`, `merlin-magallon-diga`, `gigafactoria-sede-madrid`, `edgemode-black-ai-titularidad`, `etiquetado-ue-control-publicacion`, `acceso-flexible-apertura-gestores` | Revisión antes del 14 de diciembre. | Ninguno se resuelve:<br>• DOCM y DOE de la semana, sin actos.<br>• NEVIA no respondió a la consulta por GET.<br>• BOA, sin DIGA de MAGA.<br>• EdgeMode no ha presentado documentos nuevos a la SEC.<br>• DC Estate Malpica y Vianos, sin asientos nuevos según un agregador del BORME.<br>• Etiquetado y acceso flexible, en el trabajo mensual.<br>Para DayOne hay prensa nueva (resultado 17). |

El vencimiento de `revisar_antes` es una prioridad de trabajo. No acredita cambios y no se ha renovado ninguna fecha.

## Hallazgos con fuente primaria

### Comprobados por el coordinador en la fuente primaria

| Nº | Fecha del hecho / publicación | URL primaria | Identificador | Campo afectado | Dato anterior | Dato propuesto para revisión | Fragmento de evidencia | Decisión pendiente |
|---|---|---|---|---|---|---|---|---|
| 1 | Orden de 2026-11-30; BOA nº 234 de 2026-12-03 | [Orden VFL/1731/2026](https://www.boa.aragon.es/cgi-bin/EBOA/BRSCGI?BASE=BOLE&CMD=VERDOC&DOCN=007962943&SEC=BUSQUEDA_AVANZADA); [documentación](https://www.aragon.es/-/aws-consolidacion) | `aws-san-mateo-de-gallego-el-boyal`, `aws-la-puebla-de-hijar-la-llanada`, `aws-huesca-plhus-sur`; candidata `aws-piga-consolidacion-aprobacion-inicial-20261203` | `estado`, `estado_detalle`, `inversion_anunciada_eur`, `fases`, `agua`, `incertidumbres` | Tres fichas en `anunciado`. La DIGA de 25 de marzo y el estado_detalle de San Mateo dicen que el PIGA no está aprobado inicialmente. Sin inversión por campus. | Aprobación inicial del PIGA e información pública de 23 días hábiles. 30 edificios de centros de datos por fases: San Mateo 5/4/5, La Puebla 4/4/4, Huesca 2/1/«uno (2)». Inversión sin IVA: 2.656,5, 2.275,4 y 843,7 M€ (total 5.775,6 M€). 15.533,22 GWh/año para los tres campus juntos; 0,08 L/kWh; subestaciones de cada campus. Huesca a unos 5 km del centro, frente a los 7,8 km de marzo. | «Aprobar inicialmente el Plan de Interés General de Aragón denominado "Plan de Consolidación de la Región AWS en Aragón"». | Revisar las tres propuestas y decidir si las fichas pasan a `en_tramitacion` (sería un conflicto de estado, no incluido en las propuestas). No hay potencia de acceso ni MW IT. La fibra entre campus queda fuera del PIGA. No autoriza obras. |
| 2 | Resolución 2026-11-26; anuncio firmado 2026-11-30; BOE 2026-12-03 | [BOE-B-2026-39979](https://www.boe.es/diario_boe/txt.php?id=BOE-B-2026-39979); [resolución en MITECO](https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/electricidad/Documents/Res%20reserva%20capacidad_DT3_RDL7_2026_Firmado.pdf) | `rdl-7-2026`, capa de red; candidata `reserva-capacidad-dt3-rdl7-20261203` | Hitos de la DT 3.ª y capacidad reservada | La ficha recoge el mecanismo de renuncias, sin la relación de nudos. | 21 nudos con capacidad reservada. Suma del anexo, calculada en esta revisión: 560,15 MW de acceso. Totana 400 (159 MW, REE), Alcázar I (80 MW, UFD), La Serna 66 kV (50 MW, i-DE), Mungia (30 MW), Arroyadas (25 MW), Balsicas 220 (23 MW), Tabernas 220 (22,5 MW) y otros. Se abren cuatro meses para solicitudes. | «A partir de dicha publicación se abrirá un plazo de cuatro meses para la presentación y evaluación de solicitudes». | No es potencia IT ni está atribuida a ningún CPD. No está claro si el plazo cuenta desde la web de MITECO (27 de noviembre, según el explorador) o desde el BOE. Leer el artículo 13 antes de decir que los CPD tienen prioridad. |
| 3 | Resolución 2026-11-25; DOCM nº 233 de 2026-12-04; aprobación del proyecto de expropiación 2026-07-30 | [DOCM 2026/8581](https://docm.jccm.es/docm/verArchivoHtml.do?ruta=2026/12/04/html/2026_8581.html&tipo=rutaDocm) | `meta-talavera-de-la-reina-torrehierro`; candidata `meta-talavera-expropiacion-20261204` | `fases` (hitos administrativos) | Última fase de expropiación registrada: información pública del DOCM de 23 de diciembre de 2025. | Nueva fase: aprobación definitiva del proyecto de expropiación el 30 de julio de 2026, con urgente ocupación. Actas previas el 13 y 14 de enero de 2027 en Gamonal, para el suministro de energía y el acceso a la TO-1287. | «la Comisión Provincial de Ordenación del Territorio y Urbanismo aprueba definitivamente el proyecto de expropiación». | Revisar la propuesta. No es inicio de obras. Comprobar las actas después del 14 de enero. |
| 4 | Adjudicación 2026-10-29; BOE 2026-12-01 | [BOE-B-2026-39744](https://www.boe.es/diario_boe/txt.php?id=BOE-B-2026-39744) | Candidata `ciemat-ceta-trujillo-cpd-20261201` | Cobertura | Sin ficha CETA ni CIEMAT en Trujillo. | Contrato de 68.777,77 € para el proyecto básico y de ejecución y la licencia de obra de un nuevo CPD en el CETA del CIEMAT en Trujillo. | «nuevo centro de proceso de datos (CPD) en el Centro Extremeño de Tecnologías Avanzadas (CETA)». | Esperar el proyecto o la licitación de obra. No es Data Development 2 (`data-development-trujillo-20261008` sigue abierta). |
| 5 | 2026-12-02 | [Exoscale changelog](https://changelog.exoscale.com/exoscale-arrives-in-madrid/) | `adam-alcala-de-henares`; candidata `exoscale-adam-alcala-20261202` | Inquilino o servicio | Sin inquilinos registrados. | Zona ES-MAD-1 de Exoscale alojada en Adam Madrid TecnoAlcalá: cómputo, Kubernetes, bases de datos y almacenamiento. Sin GPU anunciadas en la zona. | «The Madrid zone is hosted at Adam Madrid TecnoAlcalá in Alcalá de Henares». | Según el explorador, la [nota de Adam](https://adam.es/nube-soberana-espana-exoscale/) habla de servicios desde el primer trimestre de 2027; discrepancia sin resolver. No añadir cómputo. |
| 6 | Recurso 2026-11-24; nota 2026-11-25 | [SpainDC](https://spaindc.com/spaindc-recurre-ante-el-tribunal-supremo-el-real-decreto-y-solicita-su-suspension-cautelar/) | Candidata existente `spaindc-recurso-rd-1032-20261126`, sin duplicar | `actores`, `incertidumbres` de `rd-1032-2026` | La candidata solo tenía DCD como fuente. | Fuente primaria de la asociación: recurso presentado y suspensión cautelar solicitada. | «ha presentado este martes, 24 de noviembre, su recurso ante el Tribunal Supremo […] y ha solicitado su suspensión cautelar». | Es anterior al periodo, pero no se había localizado. El recurso no suspende la norma. Falta el auto de cautelares (resultado 14). |
| 7 | Resolución 2026-10-29; listado CNMC observado en la semana | [CNMC CFT/DE/083/26](https://www.cnmc.es/sites/default/files/6951232.pdf) | Candidata `nervion-capital-ugarriza-llodio-20261029`; `cpd4-arakaldo-ugarriza` como posible duplicado | Cobertura y `conexion_electrica` | La ficha de Arakaldo (CPD 4 Arakaldo, Bizkaia) no tiene potencia ni vínculo con la CNMC. | Nervión Capital pidió 50 MW de acceso de demanda para el «CPD Isla de Ugarriza» en Llodio 132 kV. Según los dos exploradores, la CNMC estima parcialmente y ordena a i-DE una nueva propuesta previa. | «"CPD ISLA DE UGARRIZA", con una capacidad de 50 MW en la subestación "LLODIO 132 kV" en la provincia de Araba/Álava». | Comprobar en el BORME el socio de Nervión Capital (la prensa dice InfraRed) y la parcela. No fusionar con Arakaldo por el topónimo. El coordinador leyó los antecedentes; el sentido del resuelve procede de los exploradores. |

### Fuente primaria localizada por los exploradores, no releída por el coordinador

| Nº | Fecha | URL primaria | Identificador | Dato | Fragmento según el explorador | Decisión pendiente |
|---|---|---|---|---|---|---|
| 8 | Ley de 2026-11-30; BOCM 2026-12-04 | [BOCM-20261204-1](https://www.bocm.es/boletin/CM_Orden_BOCM/2026/12/04/BOCM-20261204-1.PDF) | Candidata `madrid-ley-10-2026-cpd-20261204` | Ley 10/2026 de Madrid. Los artículos 43 y 45 tratan los CPD en suelo rural: autorización excepcional o plan ejecutivo, y nada de tramitarlos sin la potencia autorizada para todo el proyecto. | Art. 45.4: «No podrán concederse autorizaciones excepcionales ni admitirse a trámite planes ejecutivos para los centros de procesamientos de datos cuando no cuenten con la autorización de la potencia energética necesaria». | Leer el texto íntegro, con entrada en vigor y transitorias. Sin ficha normativa todavía. |
| 9 | Informe 3M26 de 2026-05-13 (fuera de periodo) | [MERLIN 3M26](https://ir.merlinproperties.com/wp-content/uploads/2026/05/IR-3M26-CNMV-ESP.pdf) | Candidata `merlin-tres-cantos-30mw-it`; `merlin-edged-tres-cantos` | `potencia: []`. La ficha dice que no consta cifra. Sería 30 MW IT de fase anunciada. | «en Madrid Tres Cantos (30 MW) se ha obtenido permiso de urbanización». | Corrección de ficha, no novedad semanal. Leer el PDF y la presentación de marzo. |
| 10 | Anuncios de 2026-11-18; BOA 2026-12-04 | [BOA DOCN 007962971](https://www.boa.aragon.es/cgi-bin/EBOA/BRSCGI?BASE=BOLE&CMD=VERDOC&DOCN=007962971&SEC=BUSQUEDA_AVANZADA) y otros tres | Candidata `telefonica-interconexion-cpd-aragon-20261204` | Cuatro expedientes de INAGA de Telefónica de España para la «interconexión de centros de datos en Aragón», con un mes de información pública. | «proyecto de interconexión de centros de datos en Aragón […] promovido por Telefónica de España, SAU». | No nombran al cliente. Que sea la fibra de AWS que el PIGA deja fuera es una inferencia. |
| 11 | Anuncio de 2026-11-06; BOA nº 228 de 2026-11-25 (fuera de periodo) | Búsqueda de títulos del BOA, «Escatrón» | `dayone-escatron-peaker`, seguimiento `dayone-escatron-licencia-20261130` | INAGA 500201/01/2026/08260: evaluación ambiental simplificada de la urbanización de la fase II del Sector 5.2, promovida por la Junta de compensación del polígono 5. | «proyecto de urbanización de la fase II de Sector 5.2». | No es la licencia de movimiento de tierras. Que sea el suelo de DayOne lo dice la prensa. Obtener el DOCN. |
| 12 | Resoluciones de 2026-07-10 a 2026-11-05 (fuera de periodo) | [Listado CNMC](https://www.cnmc.es/sectores-que-regulamos/energia/resoluciones-cft) | Candidata `cnmc-conflictos-demanda-cpd-sin-registrar-20261207` | CFT/DE/073/26: Data Development 2, Santiponce 220 kV, 150 MW.<br>CFT/DE/160/26: Lurra Generación, Villena 132/20 kV, 10 MW.<br>CFT/DE/075/26: Ignis Data Pente, Fuenlabrada 220, 0,5 MW. | Títulos del listado. | Leer el sentido de cada resolución. Son potencias de acceso solicitadas. |
| 13 | Inscripción 2026-11-24; BORME 2026-12-01 | [BORME-A-2026-230-06](https://www.boe.es/diario_borme/txt.php?id=BORME-A-2026-230-06), leída por el explorador en un agregador | Sin candidata | Constitución de PAKO AI Technology & Infrastructures SL (Fuente del Maestre, Badajoz). Su objeto incluye la promoción y explotación de centros de procesamiento de datos; socio único FEM Agrupación Solar SL. | «centros de procesamiento de datos, campus tecnológicos e infraestructuras digitales». | Una sociedad no es un proyecto. Retomar si aparece emplazamiento o una solicitud de acceso. |

## Resultados sin fuente primaria suficiente

| Nº | Fecha | Fuente | Identificador | Dato | Límite y decisión pendiente |
|---|---|---|---|---|---|
| 14 | 2026-12-02 | Europa Press y EFE; DCD | `spaindc-recurso-rd-1032-20261126`, `rd-1032-2026` | El Supremo admite los recursos de MERLIN, Aragón y SpainDC y abre piezas de medidas cautelares. Un auto de 24 de noviembre rechaza las cautelarísimas de MERLIN; la decisión se espera antes del 22 de febrero de 2027. Las Cortes de Aragón aprobaron el 3 de diciembre una proposición no de ley para derogar el decreto. | Falta el auto o una nota del CGPJ. Una PNL y un recurso no cambian la vigencia. |
| 15 | 2026-12-04 | [Europa Press](https://www.europapress.es/economia/noticia-bruselas-da-luz-verde-alianza-acciona-ignis-instalar-centro-datos-segovia-20261204131541.html) | Candidata `acciona-ignis-m12588-20261204` | La Comisión autoriza el caso M.12588 (Ignis Data Epta y Estribo Solar). | La página del caso se carga con JavaScript y no pudo leerse. |
| 16 | 2026-12-03 a 2026-12-06 | El Periódico de Aragón, elDiario.es, Xataka | Candidata `aws-piga-consolidacion-aprobacion-inicial-20261203` | La prensa atribuye a la memoria del PIGA 1,8 GW de conexión, 312 MW asegurados (200 en La Puebla y 112 trasladados desde Walqa 2) y 300 MW desde Peñaflor para la fase 1 de San Mateo. Habla de licencia de demolición en El Saboyal, «solicitada» o «concedida» según la nota. | Verificar en el Tomo I.1. No mezclar conexión con MW IT. Las dos notas sobre la licencia se contradicen. |
| 17 | 2026-12-02 | [El Periódico de Aragón](https://www.elperiodicodearagon.com/aragon/2026/12/02/ignis-multinacional-singapur-lanzan-escatron-137066633.html) | `dayone-escatron-licencia-20261130` | Licencia de la primera fase del movimiento de tierras concedida el 27 de agosto a Ignis Hidrógeno Alfa. La urbanización del Sector 5.2 cuesta 26,77 M€. | Falta el decreto municipal o el BOPZ. No registrar inicio de obras. |
| 18 | 2026-12-03 | [Levante-EMV](https://www.levante-emv.com/valencia/2026/12/03/primer-superalmacen-datos-informaticos-valencia-137106279.html) | `nxn-valencia-vara-de-quart-nx01` | Apertura prevista en abril de 2027, un mes después de lo calculado. La estructura ya es visible. | La web de NxN mantiene «Próxima inauguración en 2027», sin mes. No cambiar la fecha prevista sin el operador. |
| 19 | 2026-12-02 | [Material Eléctrico](https://material-electrico.cdecomunicacion.es/noticias/213051/raquel-figueruelo-alto-infrastructure-sp01) | `alto-infrastructure-escuzar-sp01` | Entrevista: tres edificios de 25, 25 y 20 MW IT (70 MW IT) y PUE de diseño de 1,24. | La ficha usa 1,25 de la web del operador. Conservar las dos lecturas si se integra. |
| 20 | 2026-12-01 | El Pueblo de Ceuta | Sin ficha | Centro de IA generativa de la Cámara y la Ciudad de Ceuta, con 16 GPU NVIDIA y más de 2,8 M€, previsto para finales de diciembre. | Falta ubicación y fuente primaria. No asignarlo a Templus CEU01. |
| 21 | 2026-12-04; actos de 2025-2026 | [El Confidencial](https://www.elconfidencial.com/empresas/2026-12-04/florentino-sanchez-galan-microsoft-centros-datos_4477639/); [acuerdo de Tres Cantos](https://web.trescantos.es/contenido/urbanismo/icUE5_Acuerdo_Definitivo.pdf) | `merlin-edged-tres-cantos` | Arakal Business impulsa la UE-5 de Tres Cantos: «data center campus», primera fase de 45 MW sin tipo; urbanización aprobada en el BOCM de 1 de abril. | Que sea MAD-TCS 01 de MERLIN es una inferencia. No unir 20, 30 y 45 MW. |
| 22 | Prensa de 2026-11-29 a 2026-12-01; expedientes anteriores | [aqui.madrid](https://aqui.madrid/vivienda-centros-de-datos-madrid-plan-electrico/) | Candidata `madrid-cpd-expedientes-sin-ficha-20261207` | DATA DELTA I (Torrejón de Velasco), Henares Digital Campus de Ignis (Torres de la Alameda y Loeches), Cignus P2DC (Daganzo). | Sin ficha con esos nombres. Leer los expedientes antes de proponer altas. |
| 23 | 2026-12-02 y 2026-12-06 | [Cadena SER](https://cadenaser.com/cataluna/2026/12/02/liman-de-la-gigafactoria-ser-tarragona/); Ara | `gigafactoria-ia-mora-la-nova-tivissa`, `gigafactoria-candidatura-sedes` | La Generalitat sitúa una primera fase operativa en 2029 si gana la candidatura, que se presentará el 30 de diciembre. Francesc Fajula dirigiría el consorcio. San Fernando sería «subsede técnica», según fuentes anónimas. | EuroHPC mantiene el plazo del lote 2 el 30 de diciembre a las 17:00 (comprobado por el explorador). Nada que integrar hasta la presentación. |
| 24 | 2026-12-07 (fuera de periodo) | La Voz de Galicia | Sin ficha | El Concello de Vigo adjudica a Telefónica un servidor con dos GPU NVIDIA por unos 104.000 €. | Retomar la semana próxima con el expediente de la Plataforma de Contratación. El CPD municipal no tiene ubicación pública. |
| 25 | 2026-12-05 | Europa Press, que cita a la Junta | `junta-andalucia-sevilla-cpd-el-palenque` | Los fondos europeos pagaron el diseño; la construcción se pagará con más de 20 M€ en los presupuestos de 2027. | Puede chocar con el avance de obra del 33 % registrado. Falta la nota de la Junta. |

## Hallazgos descartados como novedades de ficha

| Pista | Fuente / fecha | Motivo |
|---|---|---|
| Adam Parc de l'Alba «operativo» | CdeComunicación, 2 de diciembre | La [web de Adam](https://adam.es/data-centers/) dice que estará lista en 2027. |
| Obra de CPD en Cerdanyola (EOSOL, Dopec, sectores C1 y C2 del Parc de l'Alba) | Ofertas de empleo, 1 y 2 de diciembre; web de Dopec sin fecha | No identifica operador ni parcela. Pista de cobertura para una revisión de Parc de l'Alba, no un hecho. |
| Kumo Paterna «tres megavatios»; Nunsys Paterna 3,5 MW | Levante-EMV, 3 de diciembre; nota de Nunsys de julio de 2024 | Kumo: cifra sin tipo en prensa, frente a lecturas primarias registradas. Nunsys: dato antiguo, no novedad; puede revisarse como corrección. |
| Telefónica, nodos edge en Murcia, Las Palmas y Santa Cruz de Tenerife | Next Spain, 1 de diciembre; nota de Telefónica de julio | Sin municipio, emplazamiento ni potencia. Falta decidir si los nodos edge entran en el mapa. |
| Iron Mountain San Fernando, visita del consejero | El Telescopio, fechado el 30 de noviembre | Parece una republicación de la visita de marzo de 2026. |
| BSC-CNS pasa a fundación pública | RDL 40/2026, BOE de 21 de noviembre | Anterior al periodo. El cambio de titular no es efectivo hasta los estatutos y el patronato. Seguir cuando se publiquen. |
| Ley 7/2026 de Castilla-La Mancha | BOE-A-2026-25580, 5 de diciembre | Urbanística. En la parte leída (hasta el artículo 19.4 del TRLOTAU) no menciona centros de datos; el resto queda sin leer. |
| Real Decreto 1084/2026 de cese del Presidente | BOE de 1 de diciembre, según el explorador | Contexto de Gobierno en funciones para normas pendientes, no un acto sobre centros de datos. |
| SERMAS, Nunsys en Defensa, Indra–Qilimanjaro, Gigas, piezas de AKM.ru, Black AI «DC Palma AI», investigación sobre Blackberry AIF y EdgeMode | 1–7 de diciembre | Renovaciones de CPD administrativos, contratos sin emplazamiento en el ámbito, inversión ya conocida, nombramientos, noticias recicladas o fuentes sin localizar. |
| Substrate AI en Torrehierro; IREN Badajoz con licencia de acondicionamiento; Saltburn PTA urbanización | 29 de noviembre – 7 de diciembre | Ya registrados o repetición de la licencia de octubre. La entrevista del PTA es del 7 de diciembre, fuera de periodo. |

## Trabajo mensual: REE, normas en tramitación y fechas prometidas

| Asunto y seguimiento | Evidencia y comprobación del 7 de diciembre | Resultado y siguiente condición |
|---|---|---|
| Capacidad REE (`data/red/capacidad.yaml`, `research/informe-ree.md`) | Página oficial consultada por el explorador de normativa. | Sin CSV nuevo. Sigue el aviso H2030: «el día 27 de enero de 2027 se reanudará el análisis de los procedimientos suspendidos». Solo añade un webinar del 25 de noviembre. No hay reconciliación posible ni se cambia la fecha del YAML. Retomar con la primera edición calculada sobre H2030. |
| Reserva DT 3.ª RDL 7/2026 | Hallazgo 2. | Nueva. Cuatro meses para solicitudes en 21 nudos. |
| RD 1032/2026 | Hallazgos 6 y 14. | Vigente. Recursos admitidos y cautelares pendientes, con decisión esperada antes del 22 de febrero de 2027. Las secciones I y III del BOE del 30 de noviembre al 5 de diciembre no publican desarrollo ni corrección. |
| Etiquetado UE (`etiquetado-ue-control-publicacion`) | JSON del acto 2983. | Sin cambios: control ampliado dos meses el 6 de octubre; `PUBLICATION` y `PUBLISHED` pendientes. Inferencia: el control no terminaría antes del 21 de enero de 2027. |
| CADA (`propuesta-cada-2026`) | OEIL. | Sin documentos nuevos del Parlamento. Solo una contribución del Bundesrat (3 de diciembre). «Awaiting committee decision». |
| Estándares mínimos UE (`consulta-estandares-minimos-centros-datos-2026`) | Página de MITECO. | Abierta hasta el 14 de diciembre. Comprobar el cierre en la próxima ejecución. |
| Calor residual (`prd-calor-residual-2026`) | Sumarios del BOE de la semana. | No aprobado. El RD 1066/2026 es de gases fluorados, no este. Con el Gobierno en funciones, retomar ante un Consejo de Ministros que lo apruebe. |
| Acceso flexible (`acceso-flexible-apertura-gestores`) | Búsqueda de avisos de REE, i-DE, e-distribución y UFD. | Sin avisos fechados. Revisar antes del 14 de diciembre. |
| RD 731 (`rd731-apertura-solicitudes`) | BOE de la semana. | Sin orden de apertura. Retomar el 15 de enero de 2027. |
| Normas autonómicas | BOCM, BOE y DOCM. | Ley 10/2026 de Madrid (hallazgo 8, pendiente de lectura). Ley 7/2026 de Castilla-La Mancha, descartada en lo leído. Ninguna otra localizada; boletines no revisados uno a uno (véanse los límites). |
| NxN Madrid, apertura prometida para septiembre de 2026 | Prensa del 27 de noviembre; la web de NxN no se pudo leer. | Sigue sin apertura confirmada. |
| NxN Valencia, marzo de 2027 | Levante-EMV (resultado 18). | La prensa la retrasa a abril de 2027. Pendiente de confirmación del operador. |
| TOWINIA Zamora, inauguración en septiembre de 2026 | Web del operador. | Vencida y sin apertura acreditada. |
| Templus CEU01, 15 de diciembre de 2026 | Web del operador el 7 de diciembre. | No ha vencido. Comprobar después del 15 de diciembre. |
| CESGA A Sionlla, «antes de Navidad»; FinisTerrae IV | Noticias del CESGA y ficha del contrato CTS-2025-0021. | Sin noticia de apertura. El contrato sigue «Formalizado»; la pestaña de ejecución no cargó. Comprobar en enero. |
| CoreWeave en Arasur, 20 de diciembre; entrega de Arasur 02 en diciembre | Documentación de CoreWeave y «Día a día» de MERLIN. | Sin cambios ni nota primaria. Comprobar después del 20 de diciembre. |
| IQM Spark en la UPM, fin de 2026 | Pendientes vencidos. | Comprobar en enero de 2027. |
| Gigafactoría, lote 2 el 30 de diciembre | EuroHPC (resultado 23). | Plazo vigente. |

## Candidatas a Últimos cambios

La fecha del hecho figura en cada fila; la de incorporación al mapa la fija la revisión.

| Título breve | Fecha del hecho | Identificador afectado | Fuente primaria |
|---|---|---|---|
| Aprobado inicialmente el plan de los tres nuevos campus de AWS en Aragón | 2026-12-03 (Orden de 30 de noviembre) | `aws-san-mateo-de-gallego-el-boyal`, `aws-la-puebla-de-hijar-la-llanada`, `aws-huesca-plhus-sur` | [BOA, Orden VFL/1731/2026](https://www.boa.aragon.es/cgi-bin/EBOA/BRSCGI?BASE=BOLE&CMD=VERDOC&DOCN=007962943&SEC=BUSQUEDA_AVANZADA) |
| Energía publica 560 MW de acceso de demanda reservados en 21 nudos | 2026-12-03 (Resolución de 26 de noviembre) | `rdl-7-2026`, `/red-electrica` | [BOE-B-2026-39979](https://www.boe.es/diario_boe/txt.php?id=BOE-B-2026-39979) |
| Meta Talavera convoca las actas previas a la ocupación para enero | 2026-12-04 | `meta-talavera-de-la-reina-torrehierro` | [DOCM 2026/8581](https://docm.jccm.es/docm/verArchivoHtml.do?ruta=2026/12/04/html/2026_8581.html&tipo=rutaDocm) |
| Exoscale abre su nube en Adam Alcalá | 2026-12-02 | `adam-alcala-de-henares` | [Exoscale](https://changelog.exoscale.com/exoscale-arrives-in-madrid/) |

La nota de SpainDC y el contrato del CIEMAT no se proponen como novedades: la primera es anterior al periodo y el segundo no tiene ficha.

## Búsquedas sin resultado suficiente, fallos y condiciones para retomarlas

Todas las comprobaciones son del **2026-12-07**.

| Identificador / ámbito | Fecha | Consulta o URL | Resultado y límite | Condición para retomarla |
|---|---|---|---|---|
| `exa-429-20261207` | 2026-12-07 | Búsquedas Exa de los ámbitos 4, 5, 6 y 7 en la segunda mitad de la ejecución; lectura de PDF por el coordinador | **HTTP 429**, también tras esperar. Fallo técnico, no ausencia de resultados. | Repetir con cuota o clave propia de Exa: prensa de Navalmoral, ARQUIMEA en Tenerife, Alicante, Elche, Monforte, Sagunto, Asturias, Euskadi, CESGA, Curtis, Arsys, Nasertic, Kumo, DC Mudarra, Iberdrola Toledo, Logroño, Pamplona, León, Segovia y Méntrida en prensa local. |
| `boe-semana-20261207` | 2026-12-07 | `/datosabiertos/api/boe/sumario/20261201` (HTTP 400); `/buscar/boe.php` (parámetros rechazados); sumarios por sección del 30/11 al 5/12 | Secciones I y III leídas; sección V-B leída el 1 y el 4 y localizada por Exa en el resto. Sábado 6 sin revisar. | Próxima semana, con una herramienta que envíe `Accept: application/json` o leyendo la sección V día a día. |
| `boletines-autonomicos-20261207` | 2026-12-07 | Leídos completos: DOE del 30/11 al 4/12, DOCM del 30/11 al 4/12, BOCyL del 30/11 al 4/12, búsqueda de títulos del BOA y BOCM del 3 y 4 (vía Exa) | Sin otros actos de CPD. No leídos: BOJA, BOC, BOCCE, BOME, DOG, BOPA, BOC Cantabria, BOPV, BOB, BOG, BOTHA, BOR, BON (404), BORM, BOIB, DOGV y BOP. | Nueva semana o expediente concreto. No inferir ausencia. |
| `boa-busqueda-titulos` | 2026-12-07 | `BRSCGI?CMD=VERLST&BASE=BOLE&SEC=BUSQUEDA_AVANZADA&SORT=-PUBL&TITU-C=<término>` | Funciona sin JavaScript, pero solo busca en títulos y no aplica el filtro de fecha `PUBL-GE`. | Usar en próximas semanas para Aragón. |
| `nevia-mentrida-20261207` | 2026-12-07 | Formulario NEVIA por GET | Sin respuesta: el formulario solo admite POST. | Repetir con un cliente que haga POST antes del 14 de diciembre (`mentrida-venero-con09`). |
| `merlin-magallon-diga` | 2026-12-07 | BOA por títulos «MAGA» y «Merlin» | Solo la DIGA de Zaragoza-WIND (14 de agosto). | Tras la presentación a los vecinos de mediados de diciembre o con un BOA nuevo. |
| `krolmap-belchite-identidad-20261019` | 2026-12-07 | BOA por título «Belchite»; Exa «Krolmap» | Solo la fibra de Telefónica, eólica y biometano. | DIGA o consulta de INAGA que nombre a Krolmap. |
| `aws-iae-municipios-20261008` | 2026-12-07 | Exa sobre acuerdos municipales de Huesca, El Burgo y Villanueva | Nada nuevo; el PIGA solo estima el IAE de los campus nuevos. | Actas de pleno o BOP. |
| `ce-m12588` | 2026-12-07 | competition-cases.ec.europa.eu, caso M.12588 | Se carga con JavaScript; la versión en caché decía «Last decision date: none». | Decisión en EUR-Lex o en el DOUE C. |
| `vigo-gpu-placsp` | 2026-12-07 | Plataforma de Contratación y agregadores | Expediente no localizado. | Publicación de la adjudicación o perfil del órgano. |
| `csa-recuento-a40` | 2026-12-07 | Página de servicios del CSA | HTTP 503. | Reintentar la próxima semana. |
| `cesga-ftiv-ejecucion` | 2026-12-07 | Ficha CTS-2025-0021 en contratosdegalicia.gal | La pestaña de ejecución no cargó. | Reintentar o buscar el acta de recepción. |
| `nxn-web-20261207` | 2026-12-07 | nxndata.com, desde el explorador de Madrid | Fallo de lectura (el de Valencia sí la leyó). | Próxima semana. |
| `ciemat-trujillo-data-development` | 2026-12-07 | BOE y Exa sobre Trujillo | Dos asuntos distintos; sin nada nuevo de Data Development 2. | Proyecto en el DOE o en el Ayuntamiento de Trujillo. |

## Propuestas y validación

Se crean cuatro propuestas parciales en `research/propuestas-revision/`, todas con solo adiciones según `scripts/apply-proposals.mjs`:

- [`aws-san-mateo-de-gallego-el-boyal.yaml`](propuestas-revision/aws-san-mateo-de-gallego-el-boyal.yaml): inversión, fase 3, `agua.wue_l_kwh`, incertidumbres y fuente del BOA.
- [`aws-la-puebla-de-hijar-la-llanada.yaml`](propuestas-revision/aws-la-puebla-de-hijar-la-llanada.yaml): lo mismo para La Puebla de Híjar.
- [`aws-huesca-plhus-sur.yaml`](propuestas-revision/aws-huesca-plhus-sur.yaml): inversión, fases 1 a 3 (la ficha no tenía ninguna), `agua.wue_l_kwh`, incertidumbres y fuente.
- [`meta-talavera-de-la-reina-torrehierro.yaml`](propuestas-revision/meta-talavera-de-la-reina-torrehierro.yaml): fase-hito de aprobación del proyecto de expropiación y fuente del DOCM.

No proponen `estado`, `estado_detalle`, superficies ni ubicación: cambiar esos campos sería un conflicto que debe decidir una persona, y las propuestas lo señalan en `incertidumbres`. No incluyen `ultima_verificacion`. Las incertidumbres nuevas dejan constancia de que las notas antiguas sobre agua e inversión quedan desfasadas, pero no las borran; la revisión debe decidir si se eliminan.

Se añaden doce candidatas a `research/hallazgos.yaml`: cuatro `proposed`, tres `awaiting_primary` y cinco `detected`. Las entradas anteriores se conservan, incluidas las que `data/revision.yaml` ya resolvió. No se ha ejecutado el validador porque el agente no tiene shell. No se han modificado datos publicados, fechas factuales ni huellas. No se ha contactado con nadie ni se han hecho commits.

---

> Informe del 30 de noviembre de 2026, conservado como antecedente.

# Revisión semanal y mensual — 30 de noviembre de 2026

Periodo semanal: **23–29 de noviembre de 2026**, ambos inclusive, Europe/Madrid. Se excluyen las publicaciones del día 30. Ámbito: España, incluidas islas, Ceuta y Melilla.

Las cuatro ejecuciones del 2, 9, 16 y 23 de noviembre fallaron en la fase de investigación, sin resultados. Por eso se revisan también los **seguimientos vencidos de alto impacto** con hechos publicados después de la última ejecución satisfactoria, del 26 de octubre. Así entran el Consejo de Ministros del 20 de noviembre y el BOE del 21, aunque sean anteriores a la ventana semanal. Esta es la primera ejecución del mes, así que incluye también el trabajo mensual.

**Resultado: diez asuntos relevantes, seis candidatas nuevas y ninguna propuesta de ficha.**

- **Decreto de centros de datos:** publicado como Real Decreto 1032/2026, vigente desde el 22 de noviembre. Resuelve el seguimiento `prd-cpd-publicacion-definitiva`.
- **Planificación eléctrica:** el BOE del 26 de noviembre publica la planificación de la red de transporte H2030.
- **Capacidad de REE:** REE da por no vigentes las capacidades de acceso calculadas con H2026 y suspende permisos hasta el 27 de enero de 2027.

Estos tres hechos tienen fuente primaria y afectan a fichas normativas y de red. El flujo de propuestas solo integra emplazamientos, así que no hay YAML de ficha. El resto son pistas de prensa o comprobaciones sin cambios.

## Límites de esta ejecución

- **Búsqueda web:** el buscador integrado devolvió **HTTP 402** en todas las consultas. No hubo búsqueda general ni por dominios autonómicos o municipales. El descubrimiento se limitó a lo siguiente:
  - descarga directa de fuentes canónicas: BOE, Moncloa, MITECO, REE, registro de actos delegados de la UE, OEIL y web de NxN;
  - índice de noticias de DCD en español.
- **API de sumarios del BOE:** devolvió HTTP 400, y el buscador del BOE rechazó los parámetros directos. Se leyó la sección I del sumario del sábado 21. El sumario completo del lunes 23 se truncó en la sección III. Los sumarios del 24 al 28 no se leyeron completos; el BOE del 26 se localizó por el enlace de REE.
- **Cobertura:** no se certifica ausencia de novedades en boletines autonómicos, anexos ni sedes municipales.
- **Copia de trabajo:** por un fallo del ejecutor, el agente trabajó sobre el checkout principal en lugar del worktree recuperado del PR #18, y no vio sus candidatas. Las seis candidatas nuevas se han añadido después a las cuatro del PR, sin cambiarlas.

## Pendientes vencidos de alto impacto

| Seguimiento | Motivo concreto de la comprobación | Resultado y decisión pendiente |
|---|---|---|
| `prd-cpd-publicacion-definitiva` | Revisión vencida el 31 de octubre. La promesa política «antes del 29N» venció el 29 de noviembre. | **Resuelto como hecho:** Consejo de Ministros de 20 de noviembre, BOE de 21 de noviembre, en vigor el 22 según el texto consolidado. Véase el hallazgo 1 y la candidata `rd-1032-2026-publicado-20261121`. No se cambia el estado del seguimiento existente; eso corresponde a la revisión. |
| `etiquetado-ue-control-publicacion` | Revisión vencida el 31 de octubre. La fecha de aplicación de agosto de 2027 se cita en el preámbulo del RD 1032. | Sigue sin publicarse. Véase el hallazgo 4. |
| `rd731-apertura-solicitudes` | Revisión vencida el 21 de octubre. | No se repite: no hay documento de desarrollo nuevo identificado y el buscador no estaba disponible. La sección I del BOE del 21 no contiene la orden. El RD 1032 no la sustituye. |
| `colliers-20261008-fases` | Revisión vencida el 21 de octubre. NxN Madrid tenía apertura prevista para septiembre de 2026. | La web del operador mantiene «Próxima inauguración en 2026» para Madrid. DCD del 27 de noviembre repite que su puesta en marcha «estaba prevista para septiembre de 2026», sin confirmar apertura. No hay datos nuevos de DATA4, BCN1 ni MD5. Sin cambios. |
| `mentrida-venero-con09`, `copiapo-san-mateo-consultas-20261015` y `krolmap-belchite-identidad-20261019` | Revisiones vencidas. | No se repiten: falta un documento nuevo y el buscador no estaba disponible. La suspensión de REE afecta a los nudos de transporte, pero no identifica estos campus. |
| `arquimea-inventario-ubicacion`, `arsys-gpu-ubicacion`, `gradiant-cesga-ubicacion` e `idoven-telefonica-ubicacion` | Revisiones vencidas el 29 de octubre. | No se repiten por la misma razón. NxN compra Occentus (hallazgo 10), pero eso no resuelve la ubicación de GPU de terceros. |
| `upm-iqm-spark-ubicacion-20261023` | La fecha prometida, «antes de que finalice 2026», no ha vencido. | No se repite. Retomar en enero de 2027 o ante un acta de recepción. |

El vencimiento de `revisar_antes` es una prioridad de trabajo. No acredita cambios en los proyectos y no se ha renovado ninguna fecha.

## Hallazgos con fuente primaria

| Nº | Fecha del hecho / publicación | URL primaria | Identificador | Campo afectado | Dato anterior | Dato propuesto para revisión | Fragmento de evidencia | Decisión pendiente |
|---|---|---|---|---|---|---|---|---|
| 1 | Aprobación 2026-11-20; BOE 2026-11-21; entrada en vigor 2026-11-22 | [BOE-A-2026-24439](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24439); [texto consolidado](https://www.boe.es/buscar/act.php?id=BOE-A-2026-24439&tn=2); [referencia del Consejo](https://www.lamoncloa.gob.es/consejodeministros/referencias/Paginas/2026/20261120-referencia-rueda-de-prensa-ministros.aspx) | `prd-centros-datos-sostenibles`; candidata `rd-1032-2026-publicado-20261121` | `estado`, `rango`, `boletin`, `referencia`, `fecha_aprobacion`, `fecha_publicacion`, `obligaciones`, `hitos`, `incertidumbres` | Proyecto `en_tramitacion` con requisitos del borrador de agosto: 1 MW de acceso, PUE ≤ 1,15 y adicionalidad de 18 meses. | Real Decreto 1032/2026 vigente. Umbral general ≥ 10 MW de potencia de acceso; artículo 13 ≥ 500 kW IT; régimen transitorio PUE ≤ 1,25 y WUE ≤ 0,1; 80 % renovable con correlación horaria y adicionalidad de hasta 36 meses; vía alternativa de cinco años con reducción automática de potencia. Según la referencia, seis meses de adaptación para proyectos en tramitación y tres si esperan concurso. | Artículo 2: «cuya potencia de acceso sea igual o superior a 10 MW». Consolidado: «Entrada en vigor: 22/11/2026». Referencia: «un máximo de 36 meses antes de la entrada en funcionamiento». | Reescribir la ficha solo tras leer íntegras las transitorias tercera a octava y la final primera, que modifica el RD 1183/2020. El texto se truncó antes de esas disposiciones; los plazos de 6 y 3 meses proceden de la referencia oficial. No calcular aún caducidades de permisos de fichas concretas. |
| 2 | Acuerdo 2026-11-20; resolución 2026-11-24; BOE 2026-11-26 | [BOE-A-2026-24895](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24895) | `data/red/actuaciones.yaml`; candidata `planificacion-h2030-aprobada-20261126` | Planificación vigente y estado de las actuaciones H2030 | La cabecera de `actuaciones.yaml` dice que la H2030 «NO vigente todavía» y considera vigente la H2026 con tres MAP. | Planificación H2030 aprobada y vinculante: 17.143 M€, de ellos 2.010 M€ en interconexiones. El documento completo está en la web de MITECO. | «Aprobar la Planificación de la Red de Transporte de Energía Eléctrica Horizonte 2030.» | Descargar el documento aprobado y contrastar cada actuación. No dar por aprobada una actuación de la propuesta sin localizarla en el texto definitivo ni atribuirla a centros de datos. |
| 3 | Aviso posterior al BOE de 2026-11-26; reanudación prevista el 2027-01-27 | [REE, capacidad de acceso](https://www.ree.es/es/clientes/consumidor/acceso-conexion/conoce-la-capacidad-de-acceso) | `data/red/capacidad.yaml`; candidata `ree-capacidad-h2026-sin-vigencia-20261126` | Vigencia de la capa de capacidad | `fecha_publicacion_dato: 2026-10-01`, calculada sobre H2026. | Advertir que las capacidades H2026 no están vigentes y que REE suspende la admisión de solicitudes y permisos en los nudos afectados durante dos meses. | «dejan de estar vigentes las capacidades de acceso de generación y demanda de los nudos de la red de transporte calculadas sobre los escenarios de la anterior planificación con Horizonte H2026». «el día 27 de enero de 2027 se reanudará el análisis». | No modificar cifras ni fechas del YAML. La página ya no enlaza un CSV mensual, así que no hay edición posterior que reconciliar. Importar la primera publicación calculada con H2030. |
| 4 | Ampliación del control por el Parlamento Europeo, evento fechado 2026-10-06; observación 2026-11-30 | [JSON oficial de fases, acto 2983](https://webgate.ec.europa.eu/regdel/web/delegatedActs/2983/phasesEvents) | `etiquetado-ue-control-publicacion`; `reglamento-etiquetado-centros-datos-2026` | Calendario de control y publicación | El 19 de octubre se registraron `SCRUTINY_FINISHED` y `PUBLISHED` pendientes, sin evento. | La fase `SCRUTINY` (`ADOPTED`, inicio el 21 de septiembre) incluye un evento `DA_EXTENSION` del Parlamento con `deadlineRaw: 2.0`. `SCRUTINY_FINISHED` y `PUBLISHED` siguen con `phasePending: true` y fecha nula. | `"eventType":"DA_EXTENSION"` … `"deadlineRaw":2.0,"deadlineInstitution":"INSTITUTION_PARLIAMENT"` | Inferencia, no comprobada: el control ampliado no terminaría antes de mediados o finales de enero de 2027. No se sabe si el evento ya existía el 19 de octubre. Sigue sin publicarse en el DOUE. Mantener el seguimiento sin renovar fechas. |
| 5 | Proyecto de informe de comisión 2026-11-17 | [OEIL 2026/0138(COD)](https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2026/0138(COD)) | `propuesta-cada-2026` | `hitos` | «Awaiting committee decision»; última remisión, 17 de septiembre. | Añadir el proyecto de informe PE797.430, de 17 de noviembre, y la ponencia de LIBE para opinión, nombrada el 19 de octubre. El estado sigue siendo «Awaiting committee decision». | «Committee draft report PE797.430 17/11/2026». | Sigue siendo una propuesta sin votación de comisión. No crea obligaciones. |
| 6 | Web del operador observada el 2026-11-30, sin fecha | [NxN Datacenters](https://nxndata.com/) | `nxn-madrid-juan-carlos-i`; `nxn-valencia-vara-de-quart-nx01`; `colliers-20261008-fases` | `estado` | Madrid `anunciado`; Valencia `en_construccion`, prevista para marzo o el primer semestre de 2027. | Sin cambio. Madrid: «Próxima inauguración en 2026». Valencia: «Próxima inauguración en 2027», con más de 6 MVA. Aparece NX03 en Évora (Portugal, fuera de ámbito). | «Próxima inauguración en 2026 … primer centro operativo en Madrid». | No declarar abierto Madrid por haber pasado septiembre. Los MVA no se convierten en MW IT. |

### Obligaciones del RD 1032 que conviene leer antes de integrar

El índice consolidado identifica las disposiciones que cambian la aplicación a fichas concretas:

- transitoria tercera: solicitudes en tramitación;
- cuarta: solicitudes suspendidas por concurso;
- quinta: permisos otorgados sin conexión;
- sexta: acreditación de eficiencia hasta el etiquetado europeo;
- séptima: plazo inicial de adicionalidad;
- octava: eficiencia para centros conectados antes de 2029;
- transitoria segunda: proyectos europeos de soberanía digital, como factorías de IA y supercomputadores.

El preámbulo cifra en más de 15 GW los permisos de acceso concedidos a centros de datos. Es un agregado de acceso: no es carga IT y no se asigna a fichas.

## Resultados sin fuente primaria suficiente

| Nº | Fecha del hecho / publicación | Fuente y URL primaria disponible | Identificador | Campo afectado | Dato anterior | Dato propuesto para revisión | Evidencia y límite | Decisión pendiente |
|---|---|---|---|---|---|---|---|---|
| 7 | Noticia 2026-11-26 | [DCD](https://www.datacenterdynamics.com/es/noticias/spaindc-recurre-el-decreto-de-centros-de-datos-y-pide-suspenderlo/); primaria no localizada | Candidata `spaindc-recurso-rd-1032-20261126` | `actores`, `incertidumbres` del decreto | La ficha recoge las alegaciones de SpainDC al borrador. | Seguimiento del recurso y de la petición de suspensión cautelar. | Titular: «SpainDC recurre el decreto de centros de datos y pide suspenderlo». | Un recurso no suspende la norma. Hace falta un auto de medidas cautelares o un documento de la asociación. |
| 8 | Resolución de Ignis 2026-11-05; noticia 2026-11-23 | [DCD](https://www.datacenterdynamics.com/es/noticias/acs-e-ignis-reabren-la-pugna-por-360-mw-de-red-para-centros-de-datos/); resoluciones de la CNMC no recuperadas | Candidata `cnmc-conflictos-acs-ignis-20261123`; `acs-la-puebla-de-alfinden-centro-datos`; `acciona-ignis-segovia` | `conexion_electrica`, `estado_detalle` | Sin estas resoluciones registradas. | REE debe retomar 210 MW de ACS en Cártama y reevaluar 150 MW adicionales en La Puebla y 126,6 MW adicionales de Ignis en Segovia 400 kV. | «Las resoluciones no equivalen a permisos definitivos ni a potencia disponible para consumo.» | Recuperar las resoluciones. Comprobar si Cártama tiene ficha antes de crear otra. Considerar la suspensión de REE y el RD 1032. |
| 9 | Noticia 2026-11-23 | [DCD](https://www.datacenterdynamics.com/es/noticias/granada-invierte-70-millones-en-red-para-habilitar-100-mw-de-ia/); sin nota de Cuerva | Candidata `alto-sp01-red-cuerva-20261123`; `alto-infrastructure-escuzar-sp01` | `conexion_electrica`, calendario | Operador: 10 MW IT en octubre de 2027. | Unos 70 M€ en red de Cuerva (Escúzar, Saleres 220/132 kV), conexión inicial de hasta 40 MW y primera fase en el segundo trimestre de 2027, según DCD. | «prevé iniciar su primera fase operativa en el segundo trimestre de 2027». | Discrepancia de calendario sin fuente primaria. Conservar el del operador. Los MW de conexión no son MW IT. |
| 10 | Noticia 2026-11-27; asiento de BORME citado, no comprobado | [DCD](https://www.datacenterdynamics.com/es/noticias/nxn-compra-occentus-y-ampl%C3%ADa-sus-servicios-para-centros-de-datos/) | Seguimiento existente `occentus-nixval-gpu-instalacion`; sin candidata nueva | `operador` o titular de Occentus | Occentus con GPU pendientes de instalación identificada. | Occentus Network pasa a NxN Data Centers Holdco y se renombrará NxN Datacenter Services Iberia. | «identifica a NxN Data Centers Holdco como socio único de Occentus Network». | Comprobar el BORME. El cambio societario no ubica GPU ni crea instalación nueva. Enlazado aquí; no se duplica la candidata. |

## Hallazgos descartados como novedades de ficha

| Pista | Fuente / fecha | Motivo |
|---|---|---|
| IBM y Cajamar, plataforma híbrida de IA y cuántica | DCD, 26 de noviembre | Plataforma de servicios sin instalación física ni cómputo ubicado identificados. |
| NetApp Novus, Vodafone (nuevo responsable de centros de datos), AMETIC, declaraciones de SpainDC y del PP | DCD, 20–26 de noviembre | Producto, nombramiento o posiciones políticas. No acreditan cambios de emplazamientos ni de normas. El anuncio de derogación del PP es una intención electoral. |
| Fortitude Capital en Sines, Proxity en Loures, NX03 en Évora y CTS Group | DCD, 20–27 de noviembre; web de NxN | Portugal, fuera del ámbito. |
| OVHcloud, 60.000 GPU Blackwell | DCD, 27 de noviembre | Agregado europeo sin instalación española identificada. |

## Trabajo mensual: REE, normas en tramitación y fechas prometidas

| Asunto y seguimiento | Evidencia y comprobación del 30 de noviembre | Resultado y siguiente condición |
|---|---|---|
| Capacidad REE — `data/red/capacidad.yaml` | [Página oficial](https://www.ree.es/es/clientes/consumidor/acceso-conexion/conoce-la-capacidad-de-acceso) y `research/informe-ree.md`, edición de 1 de octubre. | La página ya no muestra enlace a un CSV posterior; publica el aviso de H2030 (hallazgo 3). No hay reconciliación posible ni se cambia la fecha del YAML. Retomar con la primera edición calculada sobre H2030, prevista a partir del 27 de enero de 2027, conciliando por código y revisando columnas y unidades. |
| Planificación H2030 | BOE del 26 de noviembre y referencia del 20 (hallazgo 2). | Aprobada. El informe de la CNMC tiene fecha de 19 de noviembre y la declaración ambiental estratégica de 3 de noviembre, según el propio acuerdo. Documento completo pendiente de descarga. |
| Decreto CPD — `prd-cpd-publicacion-definitiva` | BOE del 21 de noviembre, sección I (hallazgo 1). [Página MITECO](https://www.miteco.gob.es/es/energia/eficiencia/centros-de-datos.html): aún lista solo las audiencias. | Publicado y vigente. La promesa de aprobación en octubre se cumplió con retraso, el 20 de noviembre. Lo que sigue abierto es su aplicación y el recurso. |
| Etiquetado UE — `etiquetado-ue-control-publicacion` | JSON oficial (hallazgo 4). | Control ampliado; no publicado. |
| Estándares mínimos UE — `consulta-estandares-minimos-centros-datos-2026` | La página de MITECO conserva la consulta del 21 de septiembre al 14 de diciembre de 2026. | La fecha no ha vencido. Comprobar el cierre después del 14 de diciembre. |
| CADA — `propuesta-cada-2026` | OEIL (hallazgo 5). | Proyecto de informe de comisión; sigue en tramitación. |
| RD 731 — `rd731-apertura-solicitudes` | Sección I del BOE del 21 sin orden de apertura. Sin búsqueda general por el fallo 402. | Sin cambio acreditado. Retomar con buscador o con una orden identificada. |
| Calor residual — `prd-calor-residual-2026`; acceso flexible — `acceso-flexible-apertura-gestores` | No se volvieron a consultar este mes. | Pendientes. La planificación H2030 y la suspensión de REE pueden afectar al acceso flexible; comprobar el aviso de cada gestor en la próxima revisión. |
| NxN Madrid, hito vencido 2026-09 | Web del operador (hallazgo 6). | Sigue sin apertura confirmada. |
| CESGA, hito vencido 2026-06-12 | No se volvió a consultar. | Sin cambios conocidos. Retomar con acta de recepción o inventario fechado. |
| IQM Spark UPM, «antes de que finalice 2026» | No ha vencido. | Comprobar en enero de 2027. |

## Candidatas a Últimos cambios

La fecha del hecho es la que figura en cada fila. La fecha de incorporación al mapa la fijará la revisión humana.

| Título breve | Fecha del hecho | Identificador afectado | Fuente primaria |
|---|---|---|---|
| Publicado el decreto de centros de datos | 2026-11-21 (aprobado el 20; vigente el 22) | `prd-centros-datos-sostenibles` | [BOE-A-2026-24439](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24439) |
| Aprobada la planificación eléctrica H2030 | 2026-11-26 (acuerdo del 20) | `/red-electrica`, `data/red/actuaciones.yaml` | [BOE-A-2026-24895](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24895) |
| REE suspende permisos y deja sin vigencia las capacidades H2026 | 2026-11-26 | `/red-electrica`, `data/red/capacidad.yaml` | [REE](https://www.ree.es/es/clientes/consumidor/acceso-conexion/conoce-la-capacidad-de-acceso) |

## Búsquedas sin resultado suficiente, fallos y condiciones para retomarlas

Todas las comprobaciones son del **2026-11-30**.

| Identificador / ámbito | Fecha | Consulta o URL | Resultado y límite | Motivo de ejecución / condición para retomarla |
|---|---|---|---|---|
| `websearch-20261130` | 2026-11-30 | Consultas sobre el real decreto aprobado, «centro de datos» en el BOE de noviembre y «centros de datos España» | **HTTP 402** en todas: la integración de búsqueda no tiene servicio. | Fallo técnico, no ausencia de resultados. Retomar las búsquedas autonómicas, municipales y de operadores cuando funcione la integración. |
| `boe-semana-20261130` | 2026-11-30 | `/datosabiertos/api/boe/sumario/20261123` (HTTP 400); `/buscar/boe.php` con texto «centro de datos» (parámetros rechazados); `/boe/dias/2026/11/23/` (truncado en la sección III); `/boe/dias/2026/11/21/index.php?s=1` | Sección I del 21 leída: RD 1032/2026, RDL 40 y 41/2026. Sumario del 23 parcial, sin coincidencias en lo visible. Los del 24 al 28 no se leyeron completos. | Nueva semana. Retomar con la API y la cabecera adecuadas o leyendo las secciones I, III y V de cada día por separado. No se infiere ausencia de anuncios. |
| `autonomicas-territorios-20261130` | 2026-11-30 | No ejecutadas | Dependían del buscador. | Retomar con búsqueda disponible o mediante boletín o expediente concreto. |
| `rd731-apertura-solicitudes` | 2026-11-30 | Sección I del BOE del 21 | Sin orden de apertura. No se repitió la búsqueda por número, que el 26 de octubre ya devolvía la Orden APA/731/2026. | Retomar con un documento de desarrollo identificado. |
| Seguimientos de ubicación (`mentrida-venero-con09`, `copiapo-…`, `krolmap-…`, `arquimea-…`, `arsys-…`, `gradiant-…`, `idoven-…`) | 2026-11-30 | No repetidas | Sin evidencia nueva y sin buscador. | Retomar con anuncio, proyecto o inventario nuevo, sin repetir las consultas fallidas del 26 de octubre. |
| `etiquetado-ue-control-publicacion` | 2026-11-30 | JSON `phasesEvents` del acto 2983 | Ampliación del control; publicación pendiente. | Retomar cuando `PUBLISHED` tenga un evento fechado y contrastar con DOUE y CELEX. |
| `prd-calor-residual-2026` y `acceso-flexible-apertura-gestores` | 2026-11-30 | No consultadas | Tiempo dedicado a las publicaciones de mayor impacto. | Próxima revisión mensual o ante publicación definitiva o aviso de un gestor. |

## Propuestas y validación

No se crean archivos en `research/propuestas-revision/`:

- Los tres hechos con fuente primaria afectan a `data/normativa/` y `data/red/`. `scripts/apply-proposals.mjs` solo integra emplazamientos.
- Los cambios de normativa y de red reescriben campos existentes, como `estado`, obligaciones o la cabecera de vigencia, y serían conflictos.
- Las pistas sobre emplazamientos (ACS, Ignis, ALTO, Occentus) no tienen fuente primaria recuperada.

Se añaden seis candidatas en `research/hallazgos.yaml` (tres `proposed`, tres `awaiting_primary`). No se ha ejecutado el validador: el agente no tiene shell. No se modifican datos publicados, fechas factuales ni huellas. No se ha contactado con nadie ni hecho commits.

---

> Informe original del 12 de octubre, conservado como antecedente. La revisión e integración del 14 de octubre figura al final. Las propuestas enlazan ahora a las fichas revisadas.

# Revisión semanal de centros de datos en España

Consulta realizada el 12 de octubre de 2026. Periodo examinado del 5 al 11 de octubre de 2026, ambos inclusive, en Europe/Madrid. Se toman los siete días completos anteriores a la ejecución. Las publicaciones del día 12 quedan fuera. El ámbito incluye península, Baleares, Canarias, Ceuta y Melilla.

Se retienen ocho hallazgos, agrupados por publicación y asunto, y se documentan tres descartes temporales. No se agota el máximo de doce. Dos hallazgos tienen respaldo administrativo primario; otros dos proceden de la publicación original de una consultora y necesitan comprobación con los operadores. Los cuatro restantes son pistas de prensa sin confirmación primaria suficiente. Se preparan dos borradores parciales para las fichas existentes de AWS.

## Antecedentes y criterio de selección

Se han leído `docs/INVESTIGACION-PROGRAMADA.md`, `docs/ESQUEMA.md` y los YAML afectados. No existe `research/revision-semanal.md` anterior en este checkout. Se han usado como antecedentes `research/informe-actualizacion.md`, de 31 de agosto, `research/informe-reconciliacion.md` e `research/informe-validacion.md`, de 1 de septiembre, y los informes de REE de 30 de septiembre. También se ha consultado `research/acceso-a-fuentes.md` para reconocer obstáculos documentales ya conocidos.

La selección sigue la fecha de publicación. Cuando el acto o la instalación son anteriores, se indica su fecha aparte. Una página actualizada esta semana no convierte un acto ya publicado en una novedad semanal. Los datos de un informe semestral tampoco prueban que una apertura haya ocurrido esta semana.

Se han contrastado identificadores, alias, municipio y operador con `data/sites/`, `data/pendientes.yaml` y los antecedentes. CAR es el campus de La Cartuja, en Zaragoza; BDE es la ampliación de El Burgo de Ebro. El trámite común de fibra no crea otro emplazamiento ni se extiende a todas las fichas aragonesas de AWS. Las instalaciones operativas originales de AWS se distinguen de sus ampliaciones. Equinix MD5 ya pertenece a `equinix-alcobendas-campus`; BCN1 ya pertenece a `digital-realty-sant-adria-bcn1`.

## Hallazgos con fuente primaria

Las filas 3 y 4 tienen fuente primaria para lo que publica Colliers, no acreditación del operador sobre cada instalación. Sus cifras quedan en el informe, sin borrador YAML.

| Nº | Fecha del hecho y publicación | URL primaria | Identificador existente o candidato | Campo afectado | Dato anterior | Dato propuesto | Fragmento de evidencia | Decisión pendiente |
|---|---|---|---|---|---|---|---|---|
| 1 | Orden y anuncio de 2026-10-05; publicación 2026-10-08 | [Orden VFL/1438/2026, BOA20261008017](https://www.boa.aragon.es/cgi-bin/EBOA/BRSCGI?CMD=VEROBJ&MLKOB=1469428650505) y [anuncio BOA20261008021](https://www.boa.aragon.es/cgi-bin/EBOA/BRSCGI?CMD=VEROBJ&MLKOB=1469436730505) | `aws-zaragoza-la-cartuja-car`; `aws-el-burgo-de-ebro-bde` | `estado_detalle`, `estado_fuentes`, `enlaces_proyecto`, `fuentes` | CAR en `en_tramitacion`, con urbanización aprobada y edificación pendiente según su antecedente de mayo; BDE en `permisos_concedidos`, con fase 1 y subestación aprobadas en junio. No consta esta sustitución documental. | Añadir la aprobación inicial de la nueva reparcelación de Acampo del Marqués y la fibra entre El Burgo de Ebro y La Cartuja, rutas 8 y 9. Registrar información pública de un mes. Conservar los estados de ambos campus. | Anuncio, p. 2: "Los proyectos presentados sustituyen a los aprobados inicialmente". P. 3: "interconexión mediante fibra óptica entre los centros de datos de El Burgo de Ebro y La Cartuja". P. 5: "un mes a contar desde el siguiente al de la publicación". | Revisar los dos borradores enlazados abajo. El acto no acredita comienzo de obras ni autorización definitiva de los edificios. Comprobar el cierre del trámite en una revisión posterior, sin calcular aquí un vencimiento administrativo. |
| 2 | Anuncio firmado 2026-10-02; publicación 2026-10-08; proyectos de 2026-09-16 | [BOE-B-2026-32678](https://www.boe.es/diario_boe/txt.php?id=BOE-B-2026-32678) | Candidato documental `solaria-cpd-venero-con09`, sin alta propuesta | Identificación del emplazamiento y posible `conexion_electrica` | Sin coincidencia por Méntrida, Venero o Con-09 en las fichas o pendientes. | Registrar una pista de CPD nuevo asociado al expediente Con-09. Su línea directa y SE Venero 220/20 kV están en información pública. Solaria Promoción y Desarrollo Fotovoltaico, S.L.U. es peticionaria eléctrica; no consta como operadora del CPD. | "línea directa necesaria para el funcionamiento de una infraestructura de telecomunicaciones de nueva planta dedicado a centro de proceso de datos". La SE se sitúa en "parcelas 57 y 58 del polígono 17 del TM de Méntrida". | Obtener el proyecto y localizar el CPD, su titular y su operador. Las parcelas y los 5.745,2 m² descritos son de la subestación. No trasladarlos al centro. No crear YAML con una ubicación o un operador deducidos. |
| 3 | Periodo de los datos abril a septiembre de 2026; publicación 2026-10-08; fechas individuales no precisadas | [Publicación original de Colliers](https://www.colliers.com/es-es/news/data-centers-iberian-region-snapshot-septiembre-2026) | `equinix-alcobendas-campus`; `merlin-edged-getafe-mad01`; `data4-alcobendas-mad01`; candidato `nxn-madrid-abelias`, pendiente de identificar | `potencia`, fases y estado de NxN | MD5 operativo, 9,6 MW instalados definitivos; Getafe 20 MW operativos de tipo no especificado; DATA4 50 MW de campus con lecturas distintas. NxN Madrid solo aparece como pista en `research/companias.md`, 7,5 MW sin tipo. | Colliers atribuye al semestre 4 MW IT en MD5, 5 en NxN Madrid, 16 adicionales en Getafe y 12 en DATA4. Conservarlos como pistas, sin sumarlos a techos existentes. | "Equinix MD5 en Alcobendas, con 4 MW IT"; "campus de Merlin Edged en Getafe y Data4 en Alcobendas". | Confirmar edificios, fases, fechas y operador de NxN. La atribución a la pista Abelias es una inferencia. No abrir otra ficha de MD5 ni asignar los incrementos a un edificio de Getafe sin respaldo. |
| 4 | Periodo de los datos abril a septiembre de 2026; publicación 2026-10-08 | [Publicación original de Colliers](https://www.colliers.com/es-es/news/data-centers-iberian-region-snapshot-septiembre-2026) | `digital-realty-sant-adria-bcn1`; `templus-hospitalet-bcn01`; `templus-barcelona-bcn02` | Tipo de potencia y ampliaciones | BCN1 operativo desde mayo, 14 MW sin tipo; Templus BCN01 tiene 6 MW tras ampliación y BCN02 varias lecturas de potencia. | Colliers clasifica BCN1 como 14 MW IT y atribuye 7 MW IT adicionales a Templus en Barcelona, sin reparto por sede. | Fragmento referido a Templus: "incorporó otros 7 MW IT". | Pedir respaldo del operador para el tipo de los 14 MW. No repartir los 7 MW ni sumarlos a capacidades finales. Sin borrador. |

En el hallazgo 2 el BOE publica potencias de transformadores en MVA y capacidad de transporte de la línea; ninguna equivale a MW IT ni acredita potencia de acceso concedida al CPD. El texto incluso emplea "MWVA" en una de las unidades. No se corrige esa errata ni se convierte o suma ninguna cifra para dimensionar el centro. El enlace de [documentación técnica en Red SARA](https://almacen.redsara.es/sending/public/d082558d-91ae-4e49-86e0-d5b14713e429) no fue recuperable con la herramienta web.

## Resultados sin fuente primaria suficiente

Una noticia puede recoger declaraciones directas de una empresa o autoridad. Se mantiene aquí cuando no se ha localizado la comunicación, acta o resolución primaria que permita proponer el cambio.

| Nº | Fecha del hecho y publicación | URL primaria | Identificador existente o candidato | Campo afectado | Dato anterior | Dato propuesto | Fragmento de evidencia y pista | Decisión pendiente |
|---|---|---|---|---|---|---|---|---|
| 5 | Anuncio atribuido a AWS de 2026-10-08; prensa del mismo día | No localizada | `aws-huesca-plhus`; `aws-villanueva-de-gallego-vdg0`; `aws-el-burgo-de-ebro-bde0` | Contexto fiscal, sin campo estructurado propuesto | Campus operativos; no se registra en estas fichas el modo de liquidación del IAE. | Mantener como seguimiento el compromiso de cuota municipal y compensación retroactiva de cuatro años. No registrar pagos como realizados. | "pagos retroactivos correspondientes a los últimos cuatro años", según [Aragón Digital, 8 de octubre](https://www.aragondigital.es/articulo/economia/amazon-da-marcha-atras-pagara-aragon-impuestos-centros-datos/202610081922051013725.html). | Localizar comunicado de AWS o documentación municipal. Sin importe confirmado por municipio ni cambio de estado o potencia. |
| 6 | Acuerdo político descrito tras la intervención de 2026-10-08; noticia 2026-10-09 | No localizada para la retirada del recurso | `tillion-villamayor-de-gallego` | `estado_detalle`, litigio sobre el PIGA | `en_tramitacion`; aprobación inicial documentada en la ficha. | Seguimiento del principio de acuerdo para el instituto y de la anunciada retirada del recurso municipal. | "principio de acuerdo con la DGA", en [El Español, 9 de octubre](https://www.elespanol.com/aragon/actualidad/20261009/villamayor-gallego-nuevo-instituto-retirara-recurso-centro-datos-azora/1003744413988_0.html). | Obtener acta municipal, desistimiento o resolución judicial. Una intención de retirar un recurso no acredita el desistimiento ni permisos concedidos. Sin borrador. |
| 7 | Fecha de las conversaciones no publicada; noticia 2026-10-07 | No localizada sobre Alibaba | `solaria-datasection-puertollano` como posible relación física, pendiente de confirmar | `operador`, `cliente_ancla`, `estado_detalle` | `paralizado` para el acuerdo Solaria/Datasection. | Registrar como pista conversaciones preliminares Solaria/Alibaba en Puertollano. No atribuir a Alibaba operación ni contrato firmado. | "no existe confirmación de un acuerdo", según [DCD, 7 de octubre](https://www.datacenterdynamics.com/es/noticias/alibaba-pone-el-foco-en-el-data-center-de-solaria-en-puertollano/), que remite a Bloomberg. | Comparar el proyecto reactivado con el de Datasection antes de decidir continuidad o duplicado. La [nota municipal de 24 de septiembre](https://www.puertollano.es/el-pleno-impulsa-los-proyectos-empresariales-del-centro-de-datos-de-solaria-y-la-aceria-verde-de-hydnum-steel/) sí existe, pero queda fuera del periodo y no confirma Alibaba. Sin borrador. |
| 8 | Declaración 2026-10-08; noticia del mismo día | No localizada para el calendario anunciado | `prd-centros-datos-sostenibles`, en `data/normativa/` | `estado_detalle`, calendario previsto | Ficha en `audiencia_publica`, con plazo de alegaciones hasta 2026-09-04 y sin aprobación. | Seguimiento de la intención ministerial de aprobar el decreto antes del 29 de noviembre. No proponer entrada en vigor. | "antes de las elecciones", según [Europa Press, 8 de octubre](https://www.europapress.es/nacional/noticia-amp-gobierno-espera-aprobar-breve-antes-29n-real-decreto-centros-datos-20261008152044.html). | Localizar declaración primaria y texto definitivo. La agenda oficial acredita el acto, no el contenido de la declaración. El barrido de sumarios del BOE no localiza la publicación del decreto durante la semana. Sin YAML normativo. |

## Hallazgos descartados como novedades de la semana

| Fecha del hecho | URL primaria | Identificador | Campo y dato anterior | Dato documental observado | Evidencia | Decisión |
|---|---|---|---|---|---|---|
| Acuerdo de 2026-09-28; BOA de 2026-09-30 | [Orden VFL/1400/2026, BOA20260930013](https://www.boa.aragon.es/cgi-bin/EBOA/BRSCGI?CMD=VEROBJ&MLKOB=1468143560505) | `qts-calatorao-rhodes` | `estado_detalle`; ficha en `en_tramitacion` | Aprobación definitiva parcial del PIGA. | El PDF oficial lleva cabecera "30 de septiembre de 2026" y el título "aprobación definitiva parcial". | Descartado por fecha, aunque la [página del proyecto](https://www.aragon.es/-/proyecto-rhodes-calatorao) indica actualización de 5 de octubre. Existe una discrepancia con la ficha que corresponde a una revisión histórica. No se prepara borrador dentro de esta ventana semanal. |
| Informe de 2026-09-22; difusión periodística de 2026-10-09 | [Expediente IPN/CNMC/038/26](https://cnmc.es/expedientes/ipncnmc03826) | `prd-centros-datos-sostenibles` | `actores`; CNMC descrita como supervisora sin postura registrada | Existe informe del Consejo sobre el proyecto. | La cronología oficial indica "22 Sep 2026". | No acreditar publicación primaria nueva esta semana ni tratar las recomendaciones como norma vigente. El enlace al [PDF oficial](https://www.cnmc.es/sites/default/files/6855348.pdf) falló en la herramienta web; no se han verificado sus recomendaciones de detalle. |
| Edición de datos 2026-10-01; fecha de publicación no precisada | [Página de capacidad de acceso de REE](https://www.ree.es/es/clientes/consumidor/acceso-conexion/conoce-la-capacidad-de-acceso) | `data/red/capacidad.yaml` | `fecha_publicacion_dato` de 2026-08-03; informe anterior ya identificaba edición de septiembre | La página muestra una edición posterior, con datos a 1 de octubre. | "Información actualizada a 1 de octubre de 2026". | No se acredita una publicación entre el 5 y el 11. El enlace CSV no se pudo recuperar. Queda para reconciliación por código y tensión, comprobando columnas y unidades. No cambiar solo la fecha ni atribuir agregados de prensa a campus concretos. |

## Búsquedas realizadas y huecos

El trabajo empezó por BOE, BOA, fuentes autonómicas y REE; la prensa sirvió después para localizar otras pistas. Estas son las consultas y comprobaciones realizadas, no una certificación de ausencia de proyectos en cada territorio.

| Ámbito | Consulta o comprobación | Resultado y límite |
|---|---|---|
| BOE | Consultas `site:boe.es "centro de datos" "octubre" "2026"` y `site:boe.es "2026/10" "datos" "centro"`. Lectura de sumarios del [5](https://www.boe.es/boe/dias/2026/10/05/), [6](https://www.boe.es/boe/dias/2026/10/06/), [7](https://www.boe.es/boe/dias/2026/10/07/), [8](https://www.boe.es/boe/dias/2026/10/08/), [9](https://www.boe.es/boe/dias/2026/10/09/) y [10](https://www.boe.es/boe/dias/2026/10/10/), buscando centros de datos/procesamiento, CPD, data center, Amazon, Calanza, Tillion y Solaria. | Una coincidencia pertinente, Con-09. El sumario del domingo 11 devuelve 404. No se han leído todos los anexos ni anuncios cuyo título carece de estos términos. |
| Aragón | `site:boa.aragon.es "datos" "2026" "octubre"`, `"BOA20261008017"`, `"VFL/1438/2026"`, `"Rhodes" "octubre" "2026" "Orden"`. Lectura de páginas de AWS y Rhodes y descarga directa de los tres PDF del BOA citados. | Confirmación del trámite de AWS y exclusión temporal de Rhodes. El portal general del BOA depende de JavaScript. Varios enlaces fallaron en la herramienta web, pero los PDF se recuperaron por descarga directa y se leyeron con `pdftotext`. |
| Madrid, Cataluña y Extremadura | Consultas individuales con `"centro de datos" "2026" "octubre"` en `bocm.es`, `dogc.gencat.cat`, `doe.juntaex.es`; consultas agrupadas con `docm.jccm.es` y `bocyl.jcyl.es`. | Sin otro acto nuevo identificado dentro del periodo. Los resultados incluyeron anuncios anteriores. No equivale a lectura completa de cada boletín ni de sus sedes ambientales. |
| Andalucía, Galicia, País Vasco y Comunitat Valenciana | `"centro de datos" "octubre" "2026"` con dominios `juntadeandalucia.es`, `dog.xunta.gal`, `euskadi.eus`, `dogv.gva.es`. | Sin novedad seleccionable. La búsqueda gallega usó `dog.xunta.gal`; no cubre todo el archivo del DOG alojado bajo otros dominios o rutas de la Xunta. |
| Navarra, La Rioja, Cantabria, Asturias y Murcia | La misma consulta con `navarra.es`, `larioja.org`, `cantabria.es`, `asturias.es`, `borm.es`. | Resultados ajenos al periodo o al objeto. No se ha abierto cada sumario del BON, BOR, BOC, BOPA o BORM. |
| Baleares, Canarias, Ceuta y Melilla | La misma consulta con `caib.es`, `gobiernodecanarias.org`, `ceuta.es`, `melilla.es`. | No se ha localizado novedad verificable. Cobertura mediante índice de búsqueda, sin revisión íntegra de BOIB, BOC, BOCCE o BOME. |
| Operadores y promotores | Búsquedas en About Amazon sobre IAE y octubre de 2026; Solaria sobre Alibaba y Puertollano; NxN sobre Madrid; Equinix sobre MD5 y octubre de 2026. | Sin confirmaciones primarias nuevas suficientes para las pistas 3 a 7. La inauguración de MD5 ya está registrada. No se ha revisado toda la sala de prensa de cada operador español. |
| Municipios y Cortes | Consultas sobre Villamayor de Gállego, instituto y Tillion; visita a [su web municipal](https://villamayordegallego.es/); búsquedas en `aragonhoy.es` y `cortesaragon.es`. Búsquedas en `puertollano.es` sobre Solaria y Alibaba. | Sin desistimiento municipal recuperado. Se evitó confundir Villamayor de Gállego con Villamayor de Salamanca. La nota de Puertollano localizada es del 24 de septiembre. |
| Consultora y prensa | Consultas sobre Colliers y 65 MW; publicación original del 8 de octubre. Revisión del [índice español de DCD](https://www.datacenterdynamics.com/es/noticias/?term=espana), El Español, Aragón Digital y Europa Press. | Se conservan únicamente asuntos vinculados a cambios documentales, de capacidad, de estado o de permisos. Los agregados ibéricos de Colliers incluyen Portugal y no son totales españoles. |
| Normativa y REE | Consultas sobre IPN/CNMC/038/26, octubre y demanda en `ree.es`; visita a la página oficial de capacidad. Consultas en `digital.gob.es` y agenda de Moncloa para el 8 de octubre. | La cronología de la CNMC evita atribuir fecha semanal al informe. REE muestra datos de octubre, pero no se recuperó su CSV. No se ha hecho el trabajo mensual: el 12 de octubre no es el primer lunes del mes. |

Faltan documentos para resolver la parcela y operador del CPD asociado a Venero, la distribución por fases de las cifras de Colliers, el desistimiento de Villamayor y los acuerdos comerciales atribuidos a AWS y Alibaba. No se han solicitado documentos por correo ni se ha contactado con terceros.

## Borradores y validación

Se escriben únicamente estos dos YAML parciales, con la forma descrita por `scripts/apply-proposals.mjs`, porque `data/propuestas/` no existe en este checkout:

- [AWS La Cartuja CAR](../data/sites/aws-zaragoza-la-cartuja-car.yaml).
- [AWS ampliación El Burgo de Ebro BDE](../data/sites/aws-el-burgo-de-ebro-bde.yaml).

Ambos conservan el detalle previo y añaden el trámite documentado. Incorporan dos fuentes nuevas con identificadores sin colisiones y el enlace del expediente. Una persona debe resolver el cambio de `estado_detalle` antes de trasladarlos a la carpeta de integración. No incluyen `ultima_verificacion`, huellas, potencia, coordenadas ni un cambio de `estado`.

Se ejecutó `npm run validate` en una copia del proyecto bajo `/tmp`, primero con los datos actuales y después con la integración simulada de los dos borradores. Se usaron las dependencias ya instaladas del proyecto, sin instalar paquetes. Ambas ejecuciones terminaron con código 0, 203 emplazamientos, 133 nodos, 22 activos renovables y 12 normas. Resultado en ambos casos: 0 errores y 273 avisos, sin avisos nuevos. El validador escribe `research/informe-validacion.md` y `build/calidad.json`; ejecutarlo en la copia temporal evitó modificar esos archivos en el checkout.

Los hechos que permiten preparar borradores son la aprobación inicial y la información pública de AWS. La asociación de NxN con Abelias y la continuidad física de Solaria/Alibaba con el proyecto de Datasection siguen siendo inferencias. La identificación del CPD de Venero y la confirmación de las cifras operativas permanecen abiertas. No se han integrado propuestas, modificado datos publicados, hecho commits ni publicado nada.


## Revisión e integración del 14 de octubre de 2026

Se revisaron también los resultados del [5 de octubre](revisiones/2026-10-05.md).
Las decisiones siguientes sustituyen las decisiones pendientes de esos informes para
los asuntos expresamente indicados. Los informes históricos se conservan para que
pueda verse qué evidencia existía en cada revisión.

| Asunto | Decisión tras comprobar fuentes |
|---|---|
| AWS La Cartuja CAR y ampliación El Burgo BDE | Integrados los trámites de reparcelación y fibra del BOA de 8 de octubre. Se conservan los estados, potencias y permisos anteriores. No se acredita inicio de obras. |
| QTS Rhodes | Integrada la aprobación definitiva parcial del Acuerdo de 28 de septiembre, BOA de 30 de septiembre. La nota de Aragón Hoy no basta para declarar todos los permisos concedidos. Se incorpora el anuncio de hasta 13.471 millones y 3.400 empleos, conservando los escenarios anteriores sin sumarlos. |
| Capacidad REE | Integrada la edición de 1 de octubre para los 548 nudos existentes. Hay 140 nudos con cambios en magnitudes principales o motivos. La conciliación incluye los ocho códigos UFD y separa barras con código compartido. Véase el [informe REE](informe-ree.md). |
| Proyecto de real decreto de centros de datos | Audiencia cerrada el 10 de septiembre y estado actualizado a en tramitación. Se verifican la resolución de ampliación de 2 de septiembre y el informe del Pleno de la CNMC de 22 de septiembre. No se ha localizado un texto definitivo aprobado hasta el 14 de octubre. |
| Solaria Puertollano | La conformidad municipal de 24 de septiembre acredita una nueva propuesta de 40 MW, 150 millones de euros y 90 empleos de operación. Se actualiza la ficha del complejo de Solaria, con operador sin identificar, y se conservan como históricos los anuncios de Datasection. No se atribuye contrato a Alibaba. |
| CPD-CSA, Cidade das TIC | Nueva ficha independiente del CITIC de Elviña. Coordenada aproximada del recinto OSM. Se conserva la discrepancia entre 15 L4 en el dosier de 2026 y más de 15 en la nota de lanzamiento. El catálogo técnico documenta seis servidores L4 IA y cinco L4 MEDIA, sin sumar ni multiplicar GPU. Para A40 dice tres servidores en tarifas y dos en la ficha técnica. La H200 sigue como acceso anunciado, sin alojamiento físico ni recuento confirmados. |
| Méntrida / SE Venero | Incorporado a cobertura pendiente con enlace al BOE. Sin alta de CPD ni potencia IT, porque no se conocen el operador ni la ubicación del centro. Las parcelas y MVA publicados corresponden a la infraestructura eléctrica. |

### Novedades verificadas sobre la tramitación del decreto

Se recuperó el informe completo de la CNMC mediante el [enlace oficial de descarga](https://www.cnmc.es/sites/default/files/6855348.pdf?download=1), que no estaba accesible en la revisión semanal. El expediente lo fecha el 22 de septiembre; no se atribuye a esa fecha una publicación posterior distinta. El informe respalda ordenar el despliegue, pero pide ajustar la adicionalidad y la correlación horaria, reconocer flexibilidad y almacenamiento, revisar la aplicación transitoria de PUE y WUE y aclarar competencias y recargos. Sus recomendaciones no modifican por sí solas el borrador.

Se revisaron los títulos de los sumarios del BOE entre el 11 de septiembre y el 14 de octubre: 29 días con sumario recuperable y cinco domingos sin sumario, que devolvieron 404. Se buscaron centros de datos, sostenibilidad energética y soberanía digital. No apareció el real decreto definitivo. Se comprobó además la referencia oficial del Consejo de Ministros de 13 de octubre, sin aprobación de este proyecto. Esta comprobación no equivale a revisar cada anexo de todos los anuncios. El documento de participación del MITECO sigue marcado como cerrado y conserva el borrador de agosto.

La nueva ficha del CSA se contrastó con la nota del Clúster de 5 de junio, el dosier de 2026, la página oficial de servicios y el catálogo técnico que esta enlaza. El catálogo no está fechado, por lo que no se supone una secuencia de ampliaciones entre sus inventarios. La búsqueda geográfica identifica el recinto Cidade das TIC en OSM; el punto no pretende localizar la sala técnica.

### Seguimientos que no justifican aún otro cambio de ficha

Las cifras de capacidad del informe de Colliers quedan como pistas hasta identificar edificios y fases o confirmar el tipo de MW con sus operadores. No se reparten sus 7 MW de Templus entre sedes ni se suman sus incrementos a capacidades finales. Las conversaciones atribuidas a Alibaba, la retirada del recurso de Villamayor y los compromisos fiscales de AWS siguen sin documento primario suficiente localizado. La información de prensa sobre Altamira y la planificación eléctrica tampoco acredita cancelación, permiso concedido o comienzo de obras.

Se hicieron búsquedas adicionales en BOE, Aragón Hoy, MITECO, Moncloa, CNMC y la web municipal de Puertollano, con foco en el periodo posterior a los informes semanales y en sus asuntos pendientes. No se localizó otro emplazamiento nuevo con fuente primaria suficiente entre el 12 y el 14 de octubre. La cobertura no es una revisión íntegra de todos los boletines autonómicos ni municipales.
