# Changelog

Todas las versiones notables del **VECI CAPEX Investment Simulator** se documentan aquí.
Formato: [Keep a Changelog](https://keepachangelog.com/es/1.0.0/) · Versionado: [Semantic Versioning](https://semver.org/lang/es/).

---

## [2.5.0] — Diciembre 2026

### Añadido — Decisiones, Riesgo y Despliegue

- **Go/No-Go switch por proyecto**: cada tarjeta incluye un toggle deslizante. Los proyectos desactivados quedan en gris, se excluyen de todos los cálculos (CAPEX, VAN, TIR, rankings) y de las gráficas, sin necesidad de eliminarlos.
- **+ Nuevo Proyecto**: botón que despliega un formulario inline para añadir un proyecto personalizado (nombre, ID, BU, tipo, coste, vida útil, TTV/unidad). Límite de 8 proyectos simultáneos.
- **Escudo Fiscal IS 25%**: toggle global en la barra de parámetros. Cuando está activo, añade `amort./mes × 0,25` al flujo de caja mensual de cada proyecto CAPEX como ahorro en Impuesto de Sociedades.
- **CAPEX vs Renting IT**: selector por proyecto (radio button). En modo Renting, el desembolso inicial se elimina y se sustituye por una cuota mensual `= CAPEX × 1,20 / vida útil`, impactando directamente en VAN, TIR y payback.
- **Inicio de proyecto y perfil de desembolso**: selector de mes de inicio (M1–M12) y perfil de desembolso — `Contado` (todo en M0), `Hitos 30-40-30` (tres hitos), `Curva S` (distribución sinusoidal). Ambos parámetros modifican el perfil de salidas de caja.
- **Ranking PI & EVA**: nueva sección con barras horizontales SVG, ordenadas de mayor a menor por Índice de Rentabilidad (PI = VAN/CAPEX). Muestra también el EVA = (TIR − WACC) × CAPEX por proyecto. Barras verdes para PI positivo, rojas para negativo.
- **Tornado Chart SVG**: análisis de sensibilidad sobre 5 parámetros globales (Margen neto, WACC, Factor riesgo, Crec. TTV, OPEX rate) con variación ±10%. Las barras se ordenan por impacto absoluto en el VAN portfolio. Incluye línea de referencia del valor base.
- **Simulación Monte Carlo (1.000 iteraciones)**: botón `▶ Ejecutar Simulación` que lanza 1.000 iteraciones con perturbación gaussiana (Box-Muller) sobre margen neto, riesgo y crecimiento. Renderiza un histograma SVG del VAN portfolio, con líneas verticales para P10/P50/P90 y el porcentaje de escenarios con VAN > 0.
- **Mini-Gantt de despliegue**: sección visual SVG con la planificación temporal de cada proyecto activo — línea de inicio, barra de vida útil con rampa de maduración sombreada, y etiqueta del perfil de desembolso. Escala temporal automática.

---

## [2.4.0] — Diciembre 2026

### Añadido — Interactividad visual y análisis avanzado

- **Zoom temporal en curvas de flujo de caja**: selector rápido de horizonte con 4 pills — `12m`, `24m`, `36m`, `Todo (60m)`. La gráfica CF se recorta y recalcula al instante manteniendo la escala correcta del eje Y.
- **Curva Portfolio total**: toggle `+ Portfolio total` superpone la suma agregada de todos los proyectos como una línea gruesa sobre las curvas individuales. Incluye etiqueta de valor en el último punto.
- **Curva Amortización acumulada**: toggle `+ Amortización` añade una línea discontinua descendente que muestra la amortización total acumulada del portfolio.
- **Theme Switcher — 3 paletas ejecutivas**: selector de 3 botones en la barra de cabecera:
  - **SAP Horizon Light** (default): paleta azul SAP, fondo blanco
  - **Executive Dark**: dark mode con fondo `#0f172a`, tarjetas `#1e293b`, textos en slate
  - **VECI Corporate**: acento verde VECI `#107e3e`, tonos corporativos
  Los temas se aplican vía `data-theme` attribute en el host del Web Component; todos los gráficos SVG se recalculan con colores adaptados.
- **Botón ⊚ Ampliar en cada gráfica**: cada una de las 3 gráficas principales (CAPEX, CF, Portfolio) tiene un botón que abre un modal de alta resolución a ancho completo con el SVG clonado.
- **Matriz de Sensibilidad 2D (Heatmap)**: nueva sección tras el comparador de escenarios. Grid 3×3 que cruza:
  - Filas: Demanda TTV −15% / Base / +15%
  - Columnas: Puesta en marcha Sin retraso / +3m / +6m
  Cada celda muestra el VAN del portfolio para esa combinación, coloreada verde→ámbar→rojo según el rango. Se adapta automáticamente al tema visual activo.
- **Visibilidad de escenarios (👁 toggle)**: cada columna de la tabla comparativa de escenarios tiene un botón 👁 para ocultar/mostrar ese escenario en la comparativa sin eliminarlo. Los escenarios ocultos siguen siendo accesibles y su estado se conserva.

---

## [2.3.4] — Diciembre 2026

### Corregido — Puente P&L por BU

- **Gráfico desproporcionado**: el chart Puente P&L usaba barras flotantes en cascada (waterfall), lo que hacía que BU3 (+507 k€) apareciera visualmente más alto que BU1 (+766 k€) por arrancar a nivel 766. Reemplazado por barras verticales simples desde cero — cada BU muestra su margen neto anual directamente proporcional a su valor.
- **Texto superpuesto en columna Total**: el label del valor "+1.497 k€" se solapaba con la etiqueta "Total" / "Portfolio". Corregido anclando los labels de eje por debajo de la línea cero en vez de relativo a `yZ+16`.

---

## [2.3.3] — Diciembre 2026

### Añadido / Mejorado — Escenarios con nombre libre

- **Nombre libre en escenarios**: el comparador de escenarios ya no usa los slots fijos A/B/C. El usuario escribe el nombre que quiera (p. ej. "Presupuesto conservador", "Plan agresivo Q1", "Sin Motor Web") y pulsa **📌 Guardar** para capturar el estado actual del portfolio.
- **Hasta 5 escenarios simultáneos**: la lista es dinámica; cada escenario recibe un color distinto automáticamente al guardarse.
- **Borrado individual**: cada columna de la tabla comparativa tiene un botón **✕** en la cabecera. Al pulsarlo, el escenario se elimina de la comparativa y los gráficos se actualizan al instante.
- **Referencia visual dinámica**: el primer escenario guardado actúa como referencia en el gráfico CF (línea discontinua) y en las barras CAPEX (barras difuminadas). Su nombre real aparece en la leyenda, sustituyendo la etiqueta genérica "Escenario A".
- **API SAC extendida**: nuevo método `getScenarioName(idx)` para leer el nombre del escenario i-ésimo desde scripts SAC. Los métodos `getScenarioACapex()`, `getScenarioBCapex()`, `getScenarioCCapex()` se mantienen por retrocompatibilidad (acceden por índice 0, 1, 2 de la lista dinámica).

---

## [2.3.2] — Diciembre 2026

### Corregido (audit v2.3.1)

- **Bug A**: `_autoOptimize()` llamaba a `_recalculate()` en vez de `_render()` → los sliders de las tarjetas de proyecto no reflejaban las unidades reducidas tras optimizar.
- **Bug B**: `_autoOptimize()` no disparaba el evento `onChange` hacia SAC → scripts vinculados no se enteraban del cambio de portfolio.
- **Bug C**: El nombre por defecto de una proyección personalizada usaba `$("projList").children.length` (siempre 0) en vez de `self._projections.length` → proyecciones 2, 3 y 4 se llamaban todas "Proyección 1".
- **README `onSyncToSac`**: el snippet de ejemplo usaba `applicationProxy` (inexistente en SAC Designer) y dimensiones ficticias. Corregido a `Table_Capex.getDataSource()` con dimensiones reales del modelo (`PROYECTO_CAPEX`, `CAPEX_UNIDADES`, `CAPEX_COSTE_UNIT`).

### Añadido — Animaciones de gráficos y mejoras UX

- **KPI counters con easing**: los 6 KPIs ejecutivos (CAPEX, TCO, TTV, Payback, VAN, TIR) animan suavemente desde el valor anterior al nuevo en 320ms con easing cúbico cada vez que cambia un slider. Implementado con `requestAnimationFrame` en `_animateKpi()`.
- **Barras CAPEX — entrada escalonada**: cada barra crece desde 0 hasta su ancho final con una animación SVG `<animate>` de 380ms (easing `cubic-bezier(0.4,0,0.2,1)`). Las 4 barras arrancan con un stagger de 70ms entre ellas para crear un efecto cascada.
- **Curvas CF — trazado progresivo**: las curvas de flujo acumulado se dibujan de izquierda a derecha usando la técnica `pathLength="1"` + `stroke-dashoffset` con CSS `@keyframes cfDraw` (650ms, cubic-bezier). Cada curva arranca 120ms después de la anterior.
- **Budget Cap editable inline**: campo azul directamente en la barra de progreso presupuestario, sincronizado con el input de la barra de parámetros. Cambiar el techo en cualquier punto actualiza inmediatamente la barra y todos los indicadores.
- **Descripciones en variables**: cada parámetro financiero muestra una línea descriptiva bajo el input (WACC, Payback objetivo, Margen neto, Crec. TTV, Riesgo, OPEX, Maduración).

---

## [2.3.1] — Diciembre 2026

### Corregido

- **Bug 1 (Financiero): `_calcTotals()` ignoraba `opexRate` al calcular VAN/Payback en tabla comparativa de escenarios.** El bucle de flujos anuales ahora descuenta el OPEX mensual inducido (`monthlyOpex = capex × opexRate / 12`) igual que `_buildMonthlyCfs()`. Efecto: VAN en la tabla comparativa A/B/C era inflado si se guardaba con OPEX rec. > 0. El `weightedPayback` de comparativa también usaba el margen bruto; ahora usa `nmNet = nm − totalOpexAnn` como denominador.

- **Bug 2 (UI): El KPI "Incremento TTV / Margen Neto" mostraba el margen bruto comercial incluso con OPEX activo.** Ahora `nm = nmGross − totalOpex`, de modo que el KPI refleja el margen neto real después de OPEX. El subtítulo cambia dinámicamente a *"Margen neto OPEX (12% − OPEX): X k€"* cuando `opexRate > 0`, lo que elimina la ambigüedad entre los indicadores de tarjeta y los de tabla comparativa.

- **Bug 3 (UI): El badge de versión en la barra de cabecera mostraba `v2.1.0` hardcodeado.** Reemplazado por `v${VERSION}` para usar siempre la constante central.

- **Bug 4 (Visual CF): El área bajo la curva de flujo acumulado cerraba contra el borde inferior del SVG** (`padT+cH`) en lugar de cerrar contra la línea de cero (`yP(0)`). Efecto: la zona negativa aparecía aplastada visualmente cuando el flujo arrancaba en negativo. Corregido: el path cierra contra `yP(0)`, separando visualmente la zona roja (bajo cero) de la zona coloreada (sobre cero).

### Añadido

- **Botón "⚡ Optimizar al Budget Cap"**: aparece en rojo junto al texto de exceso presupuestario cuando `totalCapex > budgetCap`. Al pulsarlo, reduce paso a paso una unidad del proyecto activo con menor ratio VAN/CAPEX hasta que el portfolio cabe dentro del techo aprobado. Implementado en `_autoOptimize()`.

---

## [2.3.0] — Diciembre 2026

### Añadido

#### Interactividad — Tooltips hover en los tres gráficos
- **Gráfico CAPEX — tooltip por barra**: al pasar el ratón sobre cada barra horizontal aparece un tooltip SVG con nombre del proyecto, CAPEX en k€, porcentaje sobre el total y delta vs Escenario A. Captura de eventos sobre zonas transparentes por fila (`capex-hover-row`).
- **Gráfico CF — crosshair + valores por proyecto**: línea vertical de guía (`cfHairline`) que sigue el cursor con interpolación mensual. Tooltip flotante muestra el mes y el flujo acumulado de cada proyecto en ese punto. El tooltip se voltea automáticamente cuando el cursor se acerca al borde derecho.
- **Matriz VAN vs TIR — tooltip de burbuja**: al acercar el ratón a cualquier burbuja (distancia ≤ radio+4px) aparece un tooltip con nombre del proyecto, VAN (k€), TIR (%), CAPEX (k€) y BU. Se posiciona dinámicamente a izquierda o derecha según el espacio disponible.

#### Interactividad — Leyenda del gráfico CF
- **Hover highlight/dim**: pasar el ratón sobre un proyecto en la leyenda resalta su curva (opacidad 1) y atenúa las demás (opacidad 0.12). Al salir se restauran todas a opacidad normal.
- **Payback en leyenda**: cada entrada muestra el payback calculado junto al nombre del proyecto, con un punto de color BU como swatch.
- **Pills de proyecciones personalizadas**: las proyecciones creadas por el usuario aparecen como píldoras coloreadas en la leyenda, con botón × para eliminarlas.

#### Proyecciones personalizadas sobre curvas de caja
- **Panel "Proyecciones personalizadas"**: nuevo panel debajo del gráfico CF que permite al usuario crear hasta 4 escenarios propios sobre las curvas de caja acumuladas.
- **Formulario de nueva proyección**: campo de nombre libre, slider de ajuste TTV ±30% (pasos de 5%), selector de 4 colores (Ámbar, Coral, Violeta, Verde).
- **Renderizado como líneas dot-dash**: las proyecciones se representan con `stroke-dasharray="4,2,1,2"` sobre cada proyecto del portfolio, escalando el TTV según el multiplicador elegido.
- **Eliminación interactiva**: botón × en cada píldora de la leyenda o desde el panel; máximo 4 proyecciones simultáneas (botón deshabilitado al alcanzar el límite).
- **Auto-escala del eje Y**: el rango vertical de la gráfica CF incorpora los extremos de las proyecciones activas para que ninguna quede recortada.

#### Compactación de gráficos
- **Altura reducida en todos los SVG**: CAPEX 192→172px, CF 210→185px, Portfolio 230→200px, Waterfall 190→165px. Los gráficos ocupan menos espacio vertical sin perder densidad de información.
- **CSS `max-width: 700px`** en los tres SVG principales para prevenir sobredimensionado en layouts anchos.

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
- **Payback inconsistente con la rampa de maduración**: las tarjetas de proyecto y el KPI global usaban `year1CF / 12` como aproximación lineal del payback, que sobreestimaba la velocidad de retorno cuando había rampa activa. Ahora todos los cálculos de payback usan el cruce de cero real sobre el array acumulado mensual, interpolando la fracción exacta de mes. Implementado a través del nuevo método `_calcPaybackMonths(prj, params)`.
- **BOM UTF-8 en CSV frágil**: reemplazado por la secuencia de escape explícita `﻿`.

### Añadido (interno)
- Nuevo método `_calcPaybackMonths(prj, params)`: único punto de verdad para payback, usado por `_recalculate()`, CSV export y el gráfico de curvas de caja.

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

### [3.0.0] — H1 2027 (Futuro)
- Modo multi-modelo: VECI_CAPEX + VECI_OPEX en un único widget integrado
- Benchmark sectorial de TIR y Payback para turismo & hospitality
- Integración con SAP AI Core para sugerencias automáticas de optimización de inversión
- Writeback directo a `VECI_FIN_PNL` vía Planning API de SAC

---

[2.4.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.3.4...v2.4.0
[2.3.4]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.3.3...v2.3.4
[2.3.3]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.3.2...v2.3.3
[2.3.2]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.3.1...v2.3.2
[2.3.1]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.3.0...v2.3.1
[2.3.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/releases/tag/v1.0.0


### Corregido — Puente P&L por BU

- **Gráfico desproporcionado**: el chart Puente P&L usaba barras flotantes en cascada (waterfall), lo que hacía que BU3 (+507 k€) apareciera visualmente más alto que BU1 (+766 k€) por arrancar a nivel 766. Reemplazado por barras verticales simples desde cero — cada BU muestra su margen neto anual directamente proporcional a su valor.
- **Texto superpuesto en columna Total**: el label del valor "+1.497 k€" se solapaba con la etiqueta "Total" / "Portfolio". Corregido anclando los labels de eje por debajo de la línea cero en vez de relativo a `yZ+16`.

---

## [2.3.3] — Diciembre 2026

### Añadido / Mejorado — Escenarios con nombre libre

- **Nombre libre en escenarios**: el comparador de escenarios ya no usa los slots fijos A/B/C. El usuario escribe el nombre que quiera (p. ej. "Presupuesto conservador", "Plan agresivo Q1", "Sin Motor Web") y pulsa **📌 Guardar** para capturar el estado actual del portfolio.
- **Hasta 5 escenarios simultáneos**: la lista es dinámica; cada escenario recibe un color distinto automáticamente al guardarse.
- **Borrado individual**: cada columna de la tabla comparativa tiene un botón **✕** en la cabecera. Al pulsarlo, el escenario se elimina de la comparativa y los gráficos se actualizan al instante.
- **Referencia visual dinámica**: el primer escenario guardado actúa como referencia en el gráfico CF (línea discontinua) y en las barras CAPEX (barras difuminadas). Su nombre real aparece en la leyenda, sustituyendo la etiqueta genérica "Escenario A".
- **API SAC extendida**: nuevo método `getScenarioName(idx)` para leer el nombre del escenario i-ésimo desde scripts SAC. Los métodos `getScenarioACapex()`, `getScenarioBCapex()`, `getScenarioCCapex()` se mantienen por retrocompatibilidad (acceden por índice 0, 1, 2 de la lista dinámica).

---

## [2.3.2] — Diciembre 2026

### Corregido (audit v2.3.1)

- **Bug A**: `_autoOptimize()` llamaba a `_recalculate()` en vez de `_render()` → los sliders de las tarjetas de proyecto no reflejaban las unidades reducidas tras optimizar.
- **Bug B**: `_autoOptimize()` no disparaba el evento `onChange` hacia SAC → scripts vinculados no se enteraban del cambio de portfolio.
- **Bug C**: El nombre por defecto de una proyección personalizada usaba `$("projList").children.length` (siempre 0) en vez de `self._projections.length` → proyecciones 2, 3 y 4 se llamaban todas "Proyección 1".
- **README `onSyncToSac`**: el snippet de ejemplo usaba `applicationProxy` (inexistente en SAC Designer) y dimensiones ficticias. Corregido a `Table_Capex.getDataSource()` con dimensiones reales del modelo (`PROYECTO_CAPEX`, `CAPEX_UNIDADES`, `CAPEX_COSTE_UNIT`).

### Añadido — Animaciones de gráficos y mejoras UX

- **KPI counters con easing**: los 6 KPIs ejecutivos (CAPEX, TCO, TTV, Payback, VAN, TIR) animan suavemente desde el valor anterior al nuevo en 320ms con easing cúbico cada vez que cambia un slider. Implementado con `requestAnimationFrame` en `_animateKpi()`.
- **Barras CAPEX — entrada escalonada**: cada barra crece desde 0 hasta su ancho final con una animación SVG `<animate>` de 380ms (easing `cubic-bezier(0.4,0,0.2,1)`). Las 4 barras arrancan con un stagger de 70ms entre ellas para crear un efecto cascada.
- **Curvas CF — trazado progresivo**: las curvas de flujo acumulado se dibujan de izquierda a derecha usando la técnica `pathLength="1"` + `stroke-dashoffset` con CSS `@keyframes cfDraw` (650ms, cubic-bezier). Cada curva arranca 120ms después de la anterior.
- **Budget Cap editable inline**: campo azul directamente en la barra de progreso presupuestario, sincronizado con el input de la barra de parámetros. Cambiar el techo en cualquier punto actualiza inmediatamente la barra y todos los indicadores.
- **Descripciones en variables**: cada parámetro financiero muestra una línea descriptiva bajo el input (WACC, Payback objetivo, Margen neto, Crec. TTV, Riesgo, OPEX, Maduración).

---

## [2.3.1] — Diciembre 2026

### Corregido

- **Bug 1 (Financiero): `_calcTotals()` ignoraba `opexRate` al calcular VAN/Payback en tabla comparativa de escenarios.** El bucle de flujos anuales ahora descuenta el OPEX mensual inducido (`monthlyOpex = capex × opexRate / 12`) igual que `_buildMonthlyCfs()`. Efecto: VAN en la tabla comparativa A/B/C era inflado si se guardaba con OPEX rec. > 0. El `weightedPayback` de comparativa también usaba el margen bruto; ahora usa `nmNet = nm − totalOpexAnn` como denominador.

- **Bug 2 (UI): El KPI "Incremento TTV / Margen Neto" mostraba el margen bruto comercial incluso con OPEX activo.** Ahora `nm = nmGross − totalOpex`, de modo que el KPI refleja el margen neto real después de OPEX. El subtítulo cambia dinámicamente a *"Margen neto OPEX (12% − OPEX): X k€"* cuando `opexRate > 0`, lo que elimina la ambigüedad entre los indicadores de tarjeta y los de tabla comparativa.

- **Bug 3 (UI): El badge de versión en la barra de cabecera mostraba `v2.1.0` hardcodeado.** Reemplazado por `v${VERSION}` para usar siempre la constante central.

- **Bug 4 (Visual CF): El área bajo la curva de flujo acumulado cerraba contra el borde inferior del SVG** (`padT+cH`) en lugar de cerrar contra la línea de cero (`yP(0)`). Efecto: la zona negativa aparecía aplastada visualmente cuando el flujo arrancaba en negativo. Corregido: el path cierra contra `yP(0)`, separando visualmente la zona roja (bajo cero) de la zona coloreada (sobre cero).

### Añadido

- **Botón "⚡ Optimizar al Budget Cap"**: aparece en rojo junto al texto de exceso presupuestario cuando `totalCapex > budgetCap`. Al pulsarlo, reduce paso a paso una unidad del proyecto activo con menor ratio VAN/CAPEX hasta que el portfolio cabe dentro del techo aprobado. Implementado en `_autoOptimize()`.

---

## [2.3.0] — Diciembre 2026

### Añadido

#### Interactividad — Tooltips hover en los tres gráficos
- **Gráfico CAPEX — tooltip por barra**: al pasar el ratón sobre cada barra horizontal aparece un tooltip SVG con nombre del proyecto, CAPEX en k€, porcentaje sobre el total y delta vs Escenario A. Captura de eventos sobre zonas transparentes por fila (`capex-hover-row`).
- **Gráfico CF — crosshair + valores por proyecto**: línea vertical de guía (`cfHairline`) que sigue el cursor con interpolación mensual. Tooltip flotante muestra el mes y el flujo acumulado de cada proyecto en ese punto. El tooltip se voltea automáticamente cuando el cursor se acerca al borde derecho.
- **Matriz VAN vs TIR — tooltip de burbuja**: al acercar el ratón a cualquier burbuja (distancia ≤ radio+4px) aparece un tooltip con nombre del proyecto, VAN (k€), TIR (%), CAPEX (k€) y BU. Se posiciona dinámicamente a izquierda o derecha según el espacio disponible.

#### Interactividad — Leyenda del gráfico CF
- **Hover highlight/dim**: pasar el ratón sobre un proyecto en la leyenda resalta su curva (opacidad 1) y atenúa las demás (opacidad 0.12). Al salir se restauran todas a opacidad normal.
- **Payback en leyenda**: cada entrada muestra el payback calculado junto al nombre del proyecto, con un punto de color BU como swatch.
- **Pills de proyecciones personalizadas**: las proyecciones creadas por el usuario aparecen como píldoras coloreadas en la leyenda, con botón × para eliminarlas.

#### Proyecciones personalizadas sobre curvas de caja
- **Panel "Proyecciones personalizadas"**: nuevo panel debajo del gráfico CF que permite al usuario crear hasta 4 escenarios propios sobre las curvas de caja acumuladas.
- **Formulario de nueva proyección**: campo de nombre libre, slider de ajuste TTV ±30% (pasos de 5%), selector de 4 colores (Ámbar, Coral, Violeta, Verde).
- **Renderizado como líneas dot-dash**: las proyecciones se representan con `stroke-dasharray="4,2,1,2"` sobre cada proyecto del portfolio, escalando el TTV según el multiplicador elegido.
- **Eliminación interactiva**: botón × en cada píldora de la leyenda o desde el panel; máximo 4 proyecciones simultáneas (botón deshabilitado al alcanzar el límite).
- **Auto-escala del eje Y**: el rango vertical de la gráfica CF incorpora los extremos de las proyecciones activas para que ninguna quede recortada.

#### Compactación de gráficos
- **Altura reducida en todos los SVG**: CAPEX 192→172px, CF 210→185px, Portfolio 230→200px, Waterfall 190→165px. Los gráficos ocupan menos espacio vertical sin perder densidad de información.
- **CSS `max-width: 700px`** en los tres SVG principales para prevenir sobredimensionado en layouts anchos.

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
- **Payback inconsistente con la rampa de maduración**: las tarjetas de proyecto y el KPI global usaban `year1CF / 12` como aproximación lineal del payback, que sobreestimaba la velocidad de retorno cuando había rampa activa. Ahora todos los cálculos de payback usan el cruce de cero real sobre el array acumulado mensual, interpolando la fracción exacta de mes. Implementado a través del nuevo método `_calcPaybackMonths(prj, params)`.
- **BOM UTF-8 en CSV frágil**: reemplazado por la secuencia de escape explícita `﻿`.

### Añadido (interno)
- Nuevo método `_calcPaybackMonths(prj, params)`: único punto de verdad para payback, usado por `_recalculate()`, CSV export y el gráfico de curvas de caja.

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

### [2.4.0] — Q1 2027 (Planificado)
- **Optimizador automático de cartera**: botón "Ajustar al Budget Cap" que recorta unidades de proyectos con menor índice VAN/CAPEX hasta alcanzar el techo exacto en un clic
- **Matriz de sensibilidad 2D**: mapa de calor (estacionalidad turística ±15% × retraso en puesta en marcha +1/+2 trimestres) → impacto en VAN Total
- **Writeback directo a `VECI_FIN_PNL`** vía Planning API de SAC

### [3.0.0] — H2 2027 (Futuro)
- Modo multi-modelo: VECI_CAPEX + VECI_OPEX en un único widget integrado
- Hasta 5 escenarios simultáneos con nombre libre por el usuario
- Benchmark sectorial de TIR y Payback para turismo & hospitality
- Integración con SAP AI Core para sugerencias automáticas de optimización de inversión

---

[2.3.3]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.3.2...v2.3.3
[2.3.1]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.3.0...v2.3.1
[2.3.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/releases/tag/v1.0.0
