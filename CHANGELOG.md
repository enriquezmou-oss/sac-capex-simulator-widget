# Changelog

Todas las versiones notables del **VECI CAPEX Investment Simulator** se documentan aquí.
Formato: [Keep a Changelog](https://keepachangelog.com/es/1.0.0/) · Versionado: [Semantic Versioning](https://semver.org/lang/es/).

---

## [2.2.0] — Diciembre 2026

### Añadido

#### Visualización — Estilo Pigment (Chrome)
- **Curvas de caja con gradiente SVG**: área bajo cada curva de flujo acumulado rellena con un `<linearGradient>` gradual (color BU al 30% → transparente). Efecto de profundidad visual.
- **Curvas Bézier suaves**: todas las líneas de flujo de caja (simulación actual, Escenario A, bandas de confianza) usan interpolación Catmull-Rom→Bézier cúbico en vez de polilíneas rectas. Curvas más naturales y legibles.
- **Banda de confianza ±10% mejorada**: la banda cerrada usa también paths Bézier (curva superior + curva inferior invertida + cierre), con gradiente por BU.
- **Waterfall chart en Puente P&L por BU**: reemplaza la tabla de datos por un diagrama de cascada SVG que muestra la contribución neta anual (Margen − Amortización − OPEX) por BU, con barras de gradiente, líneas de conector discontinuas y etiquetas de valor.
- **Gradiente en barras CAPEX**: las barras horizontales del gráfico de CAPEX usan `<linearGradient>` horizontal (color BU al 100% → 78%), reemplazando el color plano.

### Corregido

#### Bugs financieros
- **OPEX recurrente no se descontaba del flujo de caja**: `_buildMonthlyCfs()` no restaba el OPEX mensual inducido (`capex × opexRate / 12`). Consecuencia: subir OPEX rec. del 0% al 15% mejoraba el TCO pero no afectaba a VAN, TIR ni Payback. Ahora todos los indicadores financieros son consistentes con el OPEX configurado.
- **Payback inconsistente con la rampa de maduración**: las tarjetas de proyecto y el KPI global usaban `year1CF / 12` como aproximación lineal del payback, que sobreestimaba la velocidad de retorno cuando había rampa activa (el mes 1 con rampa=12m solo genera 1/12 del TTV). Ahora todos los cálculos de payback (tarjetas, KPI global, gráfica, Export CSV) usan el cruce de cero real sobre el array acumulado mensual, interpolando la fracción exacta de mes. Implementado a través del nuevo método `_calcPaybackMonths(prj, params)`.
- **BOM UTF-8 en CSV frágil**: el carácter BOM era un literal `\xef\xbb\xbf` que podía perderse en copias entre editores. Reemplazado por la secuencia de escape explícita `﻿`.

### Añadido (interno)
- Nuevo método `_calcPaybackMonths(prj, params)`: calcula el payback en meses con interpolación lineal sobre el array acumulado mensual. Único punto de verdad usado por `_recalculate()`, CSV export y el gráfico de curvas de caja.

---

## [2.1.0] — Diciembre 2026

### Añadido

#### Análisis financiero
- **OPEX recurrente inducido**: nuevo parámetro `OPEX rec. %` configurable en la barra de parámetros.
- **KPI TCO (Total Cost of Ownership)**: suma amortización anual + OPEX inducido anual.

#### Gestión de la maduración comercial
- **Rampa de maduración — pills Inmediata / 6m / 12m**: selector visual de perfil de maduración comercial.

#### Visualización
- **Curvas de caja — Escenario A discontinuo**: curvas punteadas del Escenario A sobre la gráfica actual.
- **Curvas de caja — Banda de confianza ±10%**: área sombreada de incertidumbre.
- **Mix Físico / Digital en KPI CAPEX**: barra segmentada en la tarjeta de CAPEX Total.

#### Resumen Ejecutivo
- **Panel "Brief"**: diagnóstico financiero completo auto-generado con botón de copia.

#### Puente P&L por Unidad de Negocio
- **Tabla Puente P&L**: panel inferior con desglose por BU para writeback SAC.

### Nuevas propiedades SAC Builder
- `growthRate`, `riskFactor`, `opexRate`, `rampUpMonths`

### Nuevos métodos SAC Scripting
- `getScenarioBCapex()`, `getScenarioCCapex()`

---

## [2.0.0] — Diciembre 2026

### Añadido
- KPIs VAN/TIR por proyecto y portfolio
- Comparador escenarios A vs B
- Gráfica CAPEX SVG nativa
- Exportación CSV, semáforo payback, parámetros WACC/margen/payback

---

## [1.0.0] — Enero 2026

### Añadido
- Simulador de 4 proyectos VECI con sliders y 4 KPIs ejecutivos
- Control de techo presupuestario
- Integración SAC: eventos `onChange` y `onSyncToSac`

---

## Roadmap

### [2.3.0] — Q1 2027 (Planificado)
- **Optimizador automático de cartera**: botón "Ajustar al Budget Cap" que recorta unidades de proyectos con menor índice VAN/CAPEX hasta alcanzar el techo exacto en un clic
- **Matriz de sensibilidad 2D**: mapa de calor (estacionalidad turística ±15% × retraso en puesta en marcha +1/+2 trimestres) → impacto en VAN Total
- **Writeback directo a `VECI_FIN_PNL`** vía Planning API de SAC

### [3.0.0] — H2 2027 (Futuro)
- Modo multi-modelo: VECI_CAPEX + VECI_OPEX en un único widget integrado
- Hasta 5 escenarios simultáneos con nombre libre por el usuario
- Benchmark sectorial de TIR y Payback para turismo & hospitality
- Integración con SAP AI Core para sugerencias automáticas de optimización de inversión

---

[2.2.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/releases/tag/v1.0.0


### Añadido

#### Análisis financiero
- **OPEX recurrente inducido**: nuevo parámetro `OPEX rec. %` configurable en la barra de parámetros. Modela el gasto operativo anual inducido como porcentaje del CAPEX (referencia: ~15% para proyectos IT, ~4% para obra civil). Impacta directamente en el TCO, el CSV exportado y el Resumen Ejecutivo.
- **KPI TCO (Total Cost of Ownership)**: nuevo KPI ejecutivo que suma amortización anual + OPEX inducido anual, mostrando el impacto total en P&L más allá de la inversión inicial.

#### Gestión de la maduración comercial
- **Rampa de maduración — pills Inmediata / 6m / 12m**: reemplaza el enfoque de maduración inmediata por un selector visual con tres perfiles:
  - *Inmediata*: 100% del TTV desde el mes 1 (proyectos IT con lanzamiento abrupto)
  - *Estándar 6m*: curva lineal 0% → 100% en 6 meses (reformas físicas de oficinas y corners)
  - *Gradual 12m*: maduración lenta, adecuada para integraciones de alto alcance (XML, motor reservas)

#### Visualización
- **Curvas de caja — Escenario A discontinuo**: cuando hay un Escenario A guardado, sus curvas aparecen en línea punteada sobre la gráfica de flujo acumulado, permitiendo comparación visual inmediata.
- **Curvas de caja — Banda de confianza ±10%**: área sombreada semitransparente alrededor de cada curva de simulación. Representa el rango pesimista/optimista de un ±10% sobre el TTV estimado.
- **Mix Físico / Digital en KPI CAPEX**: barra segmentada dentro de la tarjeta KPI de CAPEX Total que muestra en tiempo real el % de Retail Físico (BU1, azul navy) vs Transformación Digital (BU3+BU4, teal).

#### Resumen Ejecutivo
- **Panel "Brief" con generación automática**: botón en la cabecera que despliega un diagnóstico financiero completo en español natural, listo para presentar en Comité de Inversiones. Incluye: inversión simulada, mix Físico/Digital, retorno financiero (VAN/TIR/Payback), impacto OPEX, comparativa con escenarios guardados y estado de los Investment Gateways.
- **Copiar al portapapeles**: botón de un clic para pegar el texto directamente en el acta del comité o en una Story de SAC.

#### Puente P&L por Unidad de Negocio
- **Tabla Puente P&L**: panel inferior con desglose por BU (BU1 Vacacional, BU3 Tour Operadores, BU4 Banco de Camas) mostrando: CAPEX, Amort./mes, TTV Incremental/año y OPEX Inducido/año. Cada columna indica el modelo SAC de destino (`→ VECI_CAPEX`, `→ VECI_FIN_PNL`, `→ OPEX_DIRECTO`) para facilitar el writeback.

#### Curvas y gráficas (entregadas en iteración anterior de v2.1.0)
- **Curvas de flujo de caja acumulado (SVG)**: gráfica de líneas por proyecto con resolución mensual, marcador visual del payback (círculo en cruce del eje 0) y etiquetas de valor final.
- **Matriz de portfolio VAN vs TIR (bubble chart SVG)**: cada proyecto es una burbuja (tamaño = CAPEX), con línea vertical roja en el WACC. Permite identificar de un vistazo qué proyectos crean valor sobre el coste de capital.

#### Parámetros y semáforo (entregados en iteración anterior de v2.1.0)
- **Variable: Crecimiento TTV %/año**: tasa de crecimiento anual de los ingresos, hace las curvas no lineales.
- **Variable: Factor de riesgo %**: haircut conservador sobre TTV sin modificar los sliders.
- **Comparador multi-escenario A/B/C**: tres slots de guardado; tabla comparativa dinámica con deltas coloreados.
- **Semáforo Investment Gateway**: APROBADO / REVISAR / EXCEDE LÍMITE por proyecto según TIR > WACC+5pp y Payback ≤ objetivo.
- **Logo SAP corporativo**: texto vectorial en azul SAP `#005BD3`, renderizado fiable en todos los navegadores.

### Nuevas propiedades SAC Builder
- `growthRate` (default 0): tasa de crecimiento anual del TTV
- `riskFactor` (default 0): factor de riesgo / haircut sobre TTV
- `opexRate` (default 0): OPEX recurrente inducido como % del CAPEX por año
- `rampUpMonths` (default 0): perfil de maduración — 0 = inmediata, 6 = estándar, 12 = gradual

### Nuevos métodos SAC Scripting
- `getScenarioBCapex()` → CAPEX total del Escenario B guardado
- `getScenarioCCapex()` → CAPEX total del Escenario C guardado

### Mejorado
- KPI "Escenario de referencia (A)" ampliado a 3 slots (A, B, C) con estado visual en cabecera
- Curvas de caja usan `growthRate`, `riskFactor` y `rampUpMonths` para mayor realismo
- CSV exportado incluye `opexRate` y `rampUpMonths` en sección de parámetros
- `_buildMonthlyCfs()` separado de `_buildCfs()` para alimentar tanto la gráfica mensual como el cálculo anual de VAN/TIR

---

## [2.0.0] — Diciembre 2026

### Añadido
- **KPIs financieros avanzados**: VAN (Valor Actual Neto) y TIR (Tasa Interna de Retorno) calculados por proyecto y para el portfolio completo mediante bisección numérica (sin dependencias externas)
- **Comparador de escenarios A vs B**: botón "Guardar Escenario A" que fija un snapshot del estado actual; modificar los sliders activa automáticamente la tabla de comparativa con deltas y flechas de tendencia
- **Gráfica CAPEX SVG nativa**: barras horizontales por proyecto agrupadas por BU, con visualización simultánea del Escenario A (barra difuminada) y delta numérico en columna derecha
- **Exportación a CSV**: descarga con un clic de todos los datos en formato UTF-8 con BOM para compatibilidad Excel
- **Semáforo de payback por proyecto**: indicador verde/ámbar/rojo vs objetivo configurable
- **Parámetros financieros configurables**: WACC, payback objetivo en meses, margen neto sobre TTV, Budget Cap
- **Panel de ayuda contextual**: botón `?` con documentación de todas las secciones y métodos
- **Panel de versiones y roadmap**: historial completo y planificación futura accesibles desde el widget

---

## [1.0.0] — Enero 2026

### Añadido
- Simulador de 4 proyectos VECI con sliders de unidades/sprints y coste unitario
- 4 KPIs ejecutivos: CAPEX Total, Amortización Mensual P&L, TTV Anual Estimado, Payback Medio Ponderado
- Control de techo presupuestario con barra de progreso dinámica verde/ámbar/rojo
- Restauración a Budget Base (1.400 k€) con un clic
- Integración SAC: eventos `onChange` y `onSyncToSac`
- Métodos SAC Scripting: `getProjectUnits`, `getProjectUnitCost`, `getTotalCapex`, `getLastChangedProjectId`

---

## Roadmap

### [2.2.0] — Q1 2027 (Planificado)
- **Optimizador automático de cartera**: botón "Ajustar al Budget Cap" que recorta unidades de proyectos con menor índice VAN/CAPEX hasta alcanzar el techo exacto en un clic
- **Matriz de sensibilidad 2D**: mapa de calor (estacionalidad turística ±15% × retraso en puesta en marcha +1/+2 trimestres) → impacto en VAN Total
- **Writeback directo a `VECI_FIN_PNL`** vía Planning API de SAC

### [3.0.0] — H2 2027 (Futuro)
- Modo multi-modelo: VECI_CAPEX + VECI_OPEX en un único widget integrado
- Hasta 5 escenarios simultáneos con nombre libre por el usuario
- Benchmark sectorial de TIR y Payback para turismo & hospitality
- Integración con SAP AI Core para sugerencias automáticas de optimización de inversión

---

[2.1.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/releases/tag/v1.0.0
