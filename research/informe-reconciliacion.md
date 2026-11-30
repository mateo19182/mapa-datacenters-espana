# Informe de reconciliación

Generado el 2026-11-30 por `npm run reconcile` sobre 221 emplazamientos.

Nada de lo que sigue se corrige automáticamente: son propuestas para decidir a mano.

- Variantes de nombre de operador: **3**
- Posibles emplazamientos duplicados: **2**
- Potencias de fase que superan la cifra global: **0**
- Estados en conflicto con sus fases: **0**
- Fechas posteriores a hoy: **0**
- Editores que no cuadran con el dominio: **22**

## Variantes del nombre de operador

Si son la misma empresa, unificar el campo `operador` y dejar la otra forma como `alias`. Si no lo son, no tocar: hay grupos con nombres muy parecidos.

| Nombre A | Nombre B | Motivo |
|---|---|---|
| ACS Digital & Energy (1) | ACS Digital Infrastructure Development, S.L. (Grupo ACS) (1) | uno contiene al otro |
| Echelon Iberdrola Digital Infra (1) | Iberdrola (1) | uno contiene al otro |
| Grupo Aire (2) | Stackscale (Grupo Aire) (1) | uno contiene al otro |

## Posibles duplicados

Un campus con varios edificios debe ser **una** ficha con sus fases dentro. Dos edificios de verdad independientes pueden coexistir en el mismo municipio: verificar antes de fusionar.

| Emplazamiento A | Emplazamiento B | Motivo |
|---|---|---|
| `cesga-santiago-a-sionlla` | `cesga-santiago-campus-sur` | mismo operador (Centro de Supercomputación de Galicia (CESGA)) · mismo municipio (Santiago de Compostela) · comparten «cesga», «sede» |
| `uvigo-vigo-estacion-optica-terrena` | `vqcc-uvigo-vigo-marcosende` | mismo operador (Vigo Quantum Communication Center (VQCC), centro atlanTTic de la Universidade de Vigo) · mismo municipio (Vigo) · comparten «universidade», «vqcc» |

## Editores que no cuadran con el dominio

Suele ser una cita de segunda mano: el contenido es de un medio pero el enlace apunta a otro. Conviene enlazar el original o declarar el editor real.

| Emplazamiento | Fuente | Editor declarado | Dominio |
|---|---|---|---|
| `acs-alcala-de-henares-campus` | src-acs-prevision-2026 | Grupo ACS | linkedin.com |
| `cluster-tic-galicia-a-coruna-csa` | src-dosier | Clúster TIC Galicia / Centro de Servicios Avanzados | media.timtul.com |
| `cluster-tic-galicia-a-coruna-csa` | src-catalogo | Clúster TIC Galicia / Centro de Servicios Avanzados | drive.google.com |
| `dc-estate-caceres` | src-edgemode-20260904 | EdgeMode | globenewswire.com |
| `dc-estate-caceres` | src-blackai-20261116 | BLACK AI Group | linkedin.com |
| `dc-estate-vianos-albacete` | src-blackai-20261116 | BLACK AI Group | linkedin.com |
| `digital-realty-sant-adria-bcn1` | src-dlr-20261029 | Digital Realty | es.linkedin.com |
| `edgemode-cordoba-green-dc` | src-blackai-20261116 | BLACK AI Group | linkedin.com |
| `edgemode-mora-malpica-ai` | src-edgemode-20260904 | EdgeMode | globenewswire.com |
| `edgemode-torrecampo-green-dc` | src-edgemode-20260904 | EdgeMode | globenewswire.com |
| `edgemode-torrecampo-green-dc` | src-blackai-20261116 | BLACK AI Group | linkedin.com |
| `edgnex-madrid-vicalvaro` | src-1 | EDGNEX Data Centers by DAMAC (nota de prensa) | zawya.com |
| `ibercom-madrid-maria-tubau` | src-folleto-2012 | World Wide Web Ibercom / BME | apiweb.bolsasymercados.es |
| `merlin-barcelona-zona-franca` | src-merlin-6m26 | MERLIN Properties SOCIMI | cnmv.es |
| `merlin-edged-getafe-2` | src-spec-mad02 | Edged (MERLIN Edged) | cdn.prod.website-files.com |
| `merlin-edged-getafe-mad01` | src-spec-mad01 | Edged (MERLIN Edged) | cdn.prod.website-files.com |
| `nxn-valencia-vara-de-quart-nx01` | src-7 | InfraRed Capital Partners | ircp.com |
| `oxigen-barcelona-22-odc2` | src-oxigen-linkedin | Oxigen Data Center | es.linkedin.com |
| `oxigen-barcelona-22-odc2` | src-oneconomia-20260407 | ON Economia | elnacional.cat |
| `oxigen-sant-fruitos-de-bages` | src-oneconomia-20260407 | ON Economia | elnacional.cat |
| `quetta-molins-de-rei` | src-tier-20261118 | Quetta Data Centers | linkedin.com |
| `templus-ceuta-ceu01` | src-linkedin-20261016 | Templus | linkedin.com |
