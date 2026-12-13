# Changelog

Todas las versiones notables del **VECI CAPEX Investment Simulator** se documentan aquí.
Formato: [Keep a Changelog](https://keepachangelog.com/es/1.0.0/) · Versionado: [Semantic Versioning](https://semver.org/lang/es/).

## [3.7.0] — Diciembre 2026

### Añadido
- **Barra de navegación por pestañas** — 6 tabs (Proyectos, Análisis, Planificación, Monte Carlo, Escenarios, P&L) con navegación inmediata por sección. Reemplaza el scroll lineal por una UX estructurada tipo SAC.
- **Formulario rápido de nuevos proyectos en Planificación** — botón "+ Nuevo Proyecto" en la sección Gantt abre formulario inline con nombre, ID, BU, mes de inicio, coste, vida útil y TTV. Preview en tiempo real con VAN estimado y payback. Al confirmar, el proyecto se añade al portfolio y actualiza todos los gráficos.
- **Paleta SAP Analytics Cloud en todos los gráficos** — `SAC_COLORS`, `SAC_GRID`, `SAC_AXIS`, `SAC_ZERO`, `SAC_TEXT` sustituyen los colores genéricos. `BU_COLORS` y `SLOT_COLORS` actualizados al sistema cromático SAP.
- **Mejoras visuales en secciones y gráficos** — `.chart-section` con sombra sutil SAC, `.chart-title` con tipografía SAP, bordes en tono `#E5E8EB` en todas las secciones analíticas. Gradientes de Ranking, Tornado y Monte Carlo actualizados al palette SAP.

## [3.6.0] — Diciembre 2026

### Añadido
- **Joule: respuestas instantáneas locales** — fecha/hora actual, redirección a wttr.in para tiempo meteorológico, guía completa de exportación SAC (PDF, Excel, CSV, PNG) y guía de compartición con compañeros (publicar historia, enlace, distribución por correo, Teams).
- **Joule: selector de modelo IA** — botón ⚙ en cabecera de Joule abre panel de configuración con soporte para Groq (gratis, Llama 3), OpenAI, Anthropic y endpoint personalizado. Config persiste en localStorage.
- **Joule: fallback LLM** — cuando el análisis local no cubre la pregunta, Joule llama al modelo configurado con contexto del portfolio (proyectos, TIR, VAN, CAPEX).
- Badge de modelo activo visible en cabecera de Joule.

## [3.5.1] — Diciembre 2026

### Corregido
- **`getPnlBridgeJson()`** — usaba propiedades inexistentes (`prj.capex`, `prj.price`) devolviendo ceros; corregido a `prj.units * prj.unitCost`, `prj.ttvPerUnit`, etc.
- **`getPnlBridgeJson()`** — descuento NPV mensual aplicado a CFs anuales; corregido a `calcNPV(cfs, dr)`.
- **`getMonteCarloProbPayback()`** — medía probabilidad de cualquier payback (`v < 999`) en vez de probabilidad de cumplir el objetivo; corregido a `v <= paybackTarget`.
- **Payback leasing en MC** — proyectos con desembolso diferido (leasing) reportaban payback = M1 porque `accum = 0 >= 0` era cierto desde el inicio; corregido con flag `seenNeg`.
- **Listener leak en slider CF** — `_initCfSlider()` acumulaba listeners en cada re-render; corregido con guard `_cfSliderInited`.
- **`_renderScenarioCards()`** — usaba `self._paybackTarget` (indefinido) en vez de `self._props.paybackTarget`; el color de payback en tarjetas de escenario ignoraba la configuración real.
- **`_findPrjByQuery()`** — desempate por longitud de nombre para evitar match incorrecto con proyectos de nombre corto.

## [3.5.0] — Diciembre 2026

### Añadido
- **`getMonteCarloProbPayback()`** — nuevo método SAC público que devuelve la probabilidad (0–1) de que el portfolio recupere la inversión inicial en algún período simulado. Se actualiza al ejecutar Monte Carlo.
- **`getPnlBridgeJson()`** — nuevo método SAC público que devuelve un JSON serializado con el bridge de P&L del portfolio: summary (totalCapex, totalRevenue, totalCosts, totalVan, projectCount) + array de proyectos con CAPEX, ingresos, costes, VAN, TIR y payback individuales. Útil para alimentar modelos de datos en SAC Stories.
- **Payload enriquecido en `onChange`** — el evento ya no incluye solo `projectId`; cuando el trigger es `onChange`, el `detail` incluye también `totalCapex`, `totalVan`, `weightedTir` y `avgPayback` del portfolio completo en ese momento.
- **MC interno: `pbResults`** — el bucle de Monte Carlo ahora también calcula el payback de cada iteración para derivar `getMonteCarloProbPayback()`.

## [3.4.1] — Diciembre 2026

### Añadido
- **Joule — edición de proyectos existentes**: 8 nuevos comandos de escritura para modificar proyectos en lenguaje natural:
  - Cambiar CAPEX/coste: *"cambia el CAPEX del Motor Web a 350k"*
  - Cambiar unidades: *"pon 5 unidades al Flagship"*
  - Cambiar mes de inicio: *"retrasa el Motor Web al mes 4"*
  - Cambiar vida útil: *"cambia la vida útil del API a 48 meses"*
  - Cambiar BU: *"mueve el Motor Web a BU3"*
  - Renombrar: *"renombra el Corners como Corners Premium"*
  - Duplicar: *"duplica el Flagship"*
  - Listar: *"lista los proyectos"* — tabla con CAPEX/TIR/Payback de toda la cartera
- **Búsqueda difusa de proyectos en Joule**: los comandos ya no requieren el nombre exacto — el motor busca el proyecto que mejor encaja por palabras clave. Corrige también los comandos previos de desactivar, activar y eliminar.
- **Botón ⧉ Duplicar en cada tarjeta de proyecto**: clona un proyecto con un click desde la UI, sin necesidad de Joule.

## [3.4.0] — Diciembre 2026

### Mejorado
- **Gestor de Escenarios rediseñado**: cada escenario se muestra como tarjeta con CAPEX, VAN, Payback y delta vs Baseline a primera vista. Botones Cargar (carga parámetros en la simulación), Duplicar (clona el escenario para variantes), y Base (marca como línea de referencia para comparar deltas).
- **Límite de escenarios ampliado** de 5 a 8.
- **Baseline para comparativa**: marca cualquier escenario como "Base" y todos los demás muestran automáticamente su delta de VAN respecto a él. Vuelve a pulsar para quitar el Baseline.
- **Duplicar escenario**: clona un escenario con un click para explorar variantes sin perder el original.

---

## [3.3.0] — Diciembre 2026

### Añadido
- **Gantt interactivo**: arrastra el handle ● de inicio de cada proyecto para cambiar el mes de inicio en tiempo real. TIR, VAN y Payback se recalculan al instante y se muestran como chips inline en cada barra.
- **Explorador de Proyecto**: haz click en cualquier barra del Gantt para abrir un panel lateral con sliders de Mes inicio, Vida útil, Rampa y Unidades. Todos los KPIs se actualizan en tiempo real mientras juegas con los parámetros.
- **Tooltip flotante en Gantt**: hover sobre cualquier barra muestra nombre completo, BU, tipo, TIR, VAN, Payback y semáforo APROBADO/REVISAR/EXCEDE.
- **Tooltip de algoritmos**: pasa el ratón por el nombre de cualquier algoritmo en el Estudio Comparativo para ver una explicación en plain-language de cuándo es apropiado y cómo funciona.
- **KPIs inline en Gantt**: cada barra muestra `TIR % · PB Mx · VAN k€` directamente en el gráfico.

---

## [3.2.2] — Diciembre 2026

### Añadido
- **Selector de rango temporal interactivo en Curvas CF**: slider de doble punta para elegir inicio y fin del horizonte con precisión de mes. Presets rápidos Año 1–5 / Todo. Granularidad configurable: Mensual (eje mes a mes) | Trimestral (Q1–Q20) | Anual (Año 1–5).

---

## [3.2.1] — Diciembre 2026

### Mejorado
- **Estudio Comparativo — UX rediseñada**: eliminadas las columnas confusas "Usar" y "Overlay". Ahora cada algoritmo tiene un solo botón **"Activar"** que lo selecciona Y lo muestra en el gráfico CF simultáneamente. Varios algoritmos pueden estar activos a la vez. El primero activado se convierte en el método principal (MAPE badge). El algoritmo recomendado ★ se activa automáticamente al ejecutar la comparativa.

---

## [3.2.0] — Diciembre 2026

### Añadido — Joule con capacidad de escritura + BUs dinámicas

- **Joule write commands**: el asistente IA puede ahora modificar el widget en tiempo real mediante lenguaje natural. 13 comandos disponibles: crear proyecto, guardar escenario, cambiar WACC, cambiar presupuesto, cambiar margen, cambiar crecimiento, cambiar payback objetivo, desactivar proyecto, activar proyecto, optimizar cartera, ejecutar Monte Carlo, eliminar proyecto, crear BU.
- **Crear proyecto desde Joule**: *"crea un proyecto de Tiendas de 400k€ BU3"* — detecta nombre, importe y BU del prompt; añade el proyecto a la lista, recalcula y rerenderiza al instante.
- **Guardar escenario desde Joule**: *"guarda este escenario como Plan B"* — guarda el estado actual con nombre extraído del prompt.
- **Cambiar parámetros desde Joule**: WACC, presupuesto, margen neto, crecimiento y payback objetivo editables con una sola frase.
- **Gestión de proyectos desde Joule**: activar, desactivar y eliminar proyectos por nombre.
- **Optimización y Monte Carlo desde Joule**: *"optimiza la cartera"* y *"ejecuta Monte Carlo"* accesibles sin tocar la UI.
- **Crear nueva BU desde Joule**: *"crea una nueva BU llamada MICE color azul"* — asigna ID automático (BUn), color de paleta o por nombre en español, y actualiza `BU_COLORS` y `_customBUs` dinámicamente para que la BU esté disponible en nuevos proyectos.
- **Ayuda completa actualizada**: el comando *"ayuda"* / *"qué puedes hacer"* lista ahora todos los comandos de análisis y de escritura con ejemplos de uso.
- **Helpers `getBuColor` / `getBuName`**: funciones ES5 que consultan primero `_customBUs` (BUs creadas en runtime) y luego `BU_COLORS` (hardcoded), permitiendo extensibilidad sin modificar el código fuente.

---

## [3.1.1] — Diciembre 2026

### Corregido
- **CF chart: labels cortados a la derecha**: ampliado el margen derecho (`padR` 18 → 88) para que los valores finales de cada curva (VAN acumulado, Total, Amort.) sean siempre visibles.
- **CF chart: marcadores de payback**: reemplazados los anillos solapados por triángulos ▼ más compactos sobre la línea cero.
- **CF chart: pills de payback solapadas**: las etiquetas de mes se escalan verticalmente cuando dos proyectos tienen payback cercano.

---

## [3.1.0] — Diciembre 2026

### Añadido
- **Edición de escenarios**: botón ✏ en cada escenario guardado que carga sus parámetros y proyectos en la simulación actual. El botón "Guardar" cambia a "✔ Actualizar" y sobrescribe el escenario. Banner informativo azul mientras se edita; se oculta al guardar.
- **Comparativa CF multi-escenario**: el gráfico de Curvas de CF superpone ahora TODOS los escenarios activos (no solo el primero), cada uno con su color propio, línea punteada, dot final y etiqueta. La leyenda se actualiza dinámicamente con toggle 👁.
- **Gráfica comparativa de KPIs**: nueva sección "Comparativa visual de KPIs" bajo la tabla de escenarios con barras agrupadas (gradiente + brillo inlay) para CAPEX Total, VAN Total, Payback Medio y TIR Media de cada escenario activo vs. la simulación actual. Se actualiza al activar/desactivar escenarios.

---

## [3.0.0] — Diciembre 2026

### Añadido / Mejorado — Rediseño visual de todas las gráficas SVG

- **Gradientes ricos en barras**: todas las barras horizontales y verticales tienen ahora degradados de color (linearGradient SVG) con parada de luz superior.
- **Brillo inlay (glass highlight)**: rectángulo blanco semitransparente en el tercio superior de cada barra para efecto de cristal/vidrio.
- **Sombras de profundidad**: rectángulo de sombra desplazado 2 px debajo de cada barra para sensación de elevación.
- **Dot de fin de barra**: pequeño círculo en el extremo derecho de las barras CAPEX y ranking para anclar el valor visualmente.
- **Separadores de fila**: líneas horizontales sutiles entre filas en gráficas de ranking y CAPEX.
- **Fondo de gráfica**: rectángulo de fondo con gradiente muy suave para separar la zona de datos del fondo del widget.
- **Líneas de cuadrícula vertical**: líneas al 25 %, 50 % y 75 % del área de barras CAPEX para facilitar la lectura.
- **Curvas de caja con glow**: trazado duplicado con trazo grueso y baja opacidad detrás de cada curva para efecto de resplandor.
- **Bandas de zona en CF**: franja verde translúcida en la zona positiva y franja roja en la negativa, separadas por la línea cero.
- **Gradiente de área en CF de 4 paradas**: degradado que va de 40 % a 0 % de opacidad para un fill más natural.
- **Payback con badge de color en CF**: el marcador de payback muestra ahora un rectángulo con relleno de color y texto blanco.
- **Gradientes radiales en burbujas de portfolio**: cada burbuja recibe un gradiente radial con foco en la esquina superior izquierda (luz) para efecto 3D.
- **Punto especular en burbujas**: círculo blanco semitransparente en el tercio superior de cada burbuja.
- **Cuadrantes coloreados en Matriz Portfolio**: el cuadrante "bueno" (TIR > WACC y VAN > 0) se tinta en verde claro y el "malo" en rojo claro.
- **Gradientes en barras Tornado**: degradado azul→celeste (positivo) y rojo→salmón (negativo).
- **Fondo en Tornado**: rectángulo de fondo gris muy claro para enmarcar el gráfico.
- **Diamante ◆ en línea base Tornado**: marcador geométrico en la cima de la línea de base.
- **Colores vivos P10/P50/P90 en Monte Carlo**: rojo, verde y azul saturados con badge de color de fondo.
- **Gradientes bidireccionales en P&L Bridge**: positivos más claros arriba, negativos más oscuros abajo.
- **Gradientes horizontales en barras Gantt**: color BU → versión aclarada para sensación de profundidad.
- **Badge de payback en Gantt**: etiqueta con fondo de color y texto blanco en lugar del texto libre.
- **Punto de inicio en Gantt**: círculo con borde blanco que señala el mes de arranque de cada proyecto.
- **Helper `lightenColor(hex, amount)`**: función ES5 pura que genera una versión más clara de un color hexadecimal para usar como parada de gradiente.

### Técnico
- Gantt: las definiciones de gradiente se acumulan en `ganttDefs[]` y se emiten en un único bloque `<defs>` al inicio del SVG (antes: múltiples `<defs>` anidados).

---

## [2.9.0] — Diciembre 2026

### Añadido
- **Overlay multi-algoritmo en Curvas CF**: el Estudio Comparativo de Modelos incluye ahora una columna de checkboxes "Overlay". Marcar uno o varios algoritmos superpone su curva de portfolio acumulado sobre las Curvas de Caja, con colores distintos y etiqueta al final, permitiendo comparación visual directa entre métodos sin cambiar el algoritmo activo.
- **Constantes `ALGO_COLORS` y `ALGO_DESC`**: paleta de 8 colores y descripciones cortas para los algoritmos de forecasting, usadas en el overlay y disponibles internamente.

### Corregido
- **Bug 1 — VAN por proyecto**: `prj._van` no se asignaba en `_recalculate()`, dejando `getProjectVAN()` y el Copilot Joule siempre en 0 para rankings VAN y tablas PI/EVA. Corregido añadiendo `prj._van = van`.
- **Bug 2 — Tornado Chart usaba WACC incorrecto**: las llamadas a `calcNPV` en `_renderTornado()` pasaban el `dr` global en lugar de `pHigh.discountRate` / `pLow.discountRate`. Las barras de sensibilidad del WACC ahora reflejan la variación real.
- **Bug 3 — Renting IT sumaba doble desembolso**: `_buildCfs()` siempre incluía `-capex` en el flujo año 0, aunque el proyecto estuviera en modo Leasing (donde el desembolso ya se recoge mes a mes). Con `financingType === "leasing"`, el flujo inicial es ahora 0.
- **Bug 4 — Proyectos desactivados incluidos en 8 funciones**: `_recalculate()` wPayback, `_renderChart()`, `_renderCashFlowChart()`, `_renderPortfolioMatrix()`, `_renderPLBridge()`, `_autoOptimize()`, `_generateBrief()` y `getTotalCapex()` ignoraban el toggle Go/No-Go. Añadida la guarda `enabled !== false` en todos.
- **Bug 5 — Botón "Usar" en Estudio Comparativo incompleto**: el handler solo llamaba a `_render()` sin sincronizar el selector `forecastSelect`, sin recalcular el MAPE ni sin disparar el evento `onChange`. Ahora hace todo ello antes de llamar a `_recalculate()`.
- **Bug 6 — MAPE no se recalculaba en cada ciclo**: `_recalculate()` llamaba a `_runModelComparison()` pero no a `_calcForecastMAPE()`. Añadida la llamada antes de `_runModelComparison()`.
- **Bug 7 — Altura del gráfico CAPEX hardcoded**: `H=172` era un valor fijo que dejaba espacio sobrante con pocos proyectos y recortaba con más de 4. Ahora `H = topPad + projects.length * rowH + 20`.
- **Bug 8 — CAPEX >100% truncado en Joule**: la consulta de presupuesto en `_answerCopilotQuery()` usaba `Math.min(100, ...)` para el porcentaje, mostrando "100%" aunque el CAPEX excediera el cap. Eliminado el tope para que muestre el porcentaje real (p. ej. "125%").
- **Bug 9 — `forecastMethod` ignorado en SAC Builder**: `onCustomWidgetAfterUpdate` no procesaba la propiedad `forecastMethod` enviada desde las propiedades del widget SAC. Añadido el bloque correspondiente. El descriptor `capex-simulator.json` incluye ahora el método `getRecommendedForecastMethod` que faltaba en v2.8.x.
- **Bug 10 — Enlace `[2.8.1]` duplicado en CHANGELOG**: el enlace al diff de v2.8.1 aparecía dos veces al final del fichero. Eliminada la copia duplicada.

---

## [2.8.2] — Diciembre 2026

### Corregido
- **Estudio Comparativo auto-ejecuta**: la tabla de algoritmos ya no requiere pulsar el botón — se genera automáticamente en cada render del widget.
- **Descriptor JSON alineado a v2.8.2**: la versión del `capex-simulator.json` coincide ahora con la del JS, evitando que SAC muestre "2.8.0 reemplazará a 2.8.0" al instalar.

---

## [2.8.1] — Diciembre 2026

### Mejorado
- **Gantt rediseñado**: barra de vida útil en color BU (opacidad 0.65) + overlay ambar `#ffa726` para el período de rampa comercial — ahora visualmente distinguible. Se añade línea punteada de payback (verde si ≤ objetivo, rojo si lo supera) y polyline de amortización acumulada en la banda superior del chart.
- **Comentarios en escenarios**: nuevo campo "Nota opcional..." junto al nombre del escenario. El comentario se guarda con el escenario y aparece bajo el nombre en la cabecera de la tabla comparativa.

---

## [2.8.0] — Diciembre 2026

### Añadido
- **Joule en la cabecera**: el asistente IA se mueve a la barra superior (junto al botón `?`) y deja de aparecer al final del widget. El popup se abre desde arriba.
- **Estudio Comparativo de Modelos**: nueva sección tras las Curvas de CF. Botón "▶ Ejecutar comparativa" que corre los 8 algoritmos, calcula su desviación frente al Ensemble y presenta un ranking con barra visual. Botón "Usar" en cada fila para activar el modelo. Recomendación automática destacada con ★.
- **Escudo Fiscal IS configurable**: el porcentaje del Impuesto de Sociedades (antes fijo al 25%) ahora es un campo editable inline en la barra de parámetros (rango 1–50%). Los flujos de caja se recalculan al instante.

### Nuevo método SAC
- `getRecommendedForecastMethod()` — devuelve el ID del algoritmo recomendado tras ejecutar el Estudio Comparativo.

---

## [2.7.2] — Diciembre 2026

### Corregido
- **Copilot renombrado a Joule**: nombre e icono actualizados (◆ diamante). Mensaje de bienvenida ajustado.

---

## [2.7.1] — Diciembre 2026

### UX polish — Copilot FAB flotante, leyendas y contexto en todas las gráficas

- **VECI AI Copilot como FAB flotante**: el panel de chat inline se ha reemplazado por un botón flotante redondo (✦) sticky al borde inferior derecho del widget. Al pulsarlo se abre un popup overlay con historial de mensajes, pills de sugerencia rápida, campo de texto y respuestas con mini-SVG embebido (barras TIR, barras VAN, tablas PI/EVA, donut mix, progress bar presupuesto, Gantt inline, distribución gaussiana Monte Carlo).
- **Respuestas visuales del copilot**: `_answerCopilotQuery` ahora devuelve HTML con gráficas SVG miniaturas directamente embebidas en el mensaje según el patrón: TIR → bar chart por BU; VAN → barras positivo/negativo; Ranking → tabla PI+EVA+semáforo; Payback → listado con colores; Resumen → donut mix + KPIs; Presupuesto → progress bar; Monte Carlo → campana P10/P50/P90; Gantt → mini gantt inline.
- **Párrafos de contexto en 8 secciones**: se añade un `<p class="chart-ctx">` debajo de cada título de sección explicando qué muestra la gráfica y cómo interpretarla (CAPEX, CF, Portfolio, Heatmap, Tornado, Monte Carlo, Gantt, Ranking PI&EVA).
- **Leyendas en todas las gráficas**: cada sección dispone ahora de un `<div class="chart-legend">` con elementos color + etiqueta. Las leyendas de CAPEX y Portfolio son dinámicas (una entrada por BU presente); las del Heatmap, Tornado, Monte Carlo, Gantt y Ranking son estáticas.
- **Tamaños de gráficas uniformes**: clase `svg-chart` añadida a todos los SVG de gráficas en el template HTML. Elimina el `width="700"` hardcoded heredado de versiones anteriores.

---

## [2.7.0] — Diciembre 2026

### Añadido — Forecasting avanzado, Monte Carlo configurable, ayuda contextual y VECI AI Copilot

- **8 algoritmos de forecasting**: selector en la sección de Curvas de Caja para elegir entre `base`, `holt_winters`, `damped`, `wma`, `arima_seas`, `log_sat`, `exp_aggr` y `ensemble`. Cada algoritmo genera un perfil diferente de multiplicadores de TTV mes a mes. Badge MAPE muestra el error porcentual absoluto medio vs la línea base en 24 meses.
- **Monte Carlo configurable**: selector de perfil (Pesimista / Base / Optimista) con sigmas distintas por parámetro; campo de iteraciones configurables (100–10.000). Se almacenan P10, P50, P90 y P(VAN>0) como chips de color en la sección. Los valores están disponibles vía SAC scripting.
- **6 botones de ayuda contextual `?`**: botones circulares de 18px en los encabezados de CAPEX, CF, Monte Carlo, Tornado, Escenarios y Heatmap. Al pulsar se muestra un tooltip con descripción funcional del gráfico durante 4 segundos.
- **VECI AI Copilot**: panel colapsable al final del widget con chat interactivo en español. Responde preguntas sobre TIR, Payback, VAN, CAPEX, Forecasting, Monte Carlo y Resumen Ejecutivo. Incluye 4 pills de sugerencia rápida.
- **14 nuevos métodos SAC scripting**: `getProjectPayback`, `getProjectOpex`, `getTotalTCO`, `getPortfolioMixDigital`, `getForecastMethod`, `setForecastMethod`, `getForecastMAPE`, `setBudgetCap`, `runAutoOptimize`, `setTheme`, `askAiCopilot`, `runMonteCarlo`, `getMonteCarloP10/P50/P90`, `getMonteCarloProbPositive`.

### Corregido
- **Bug: botón "+ Nuevo Proyecto" no respondía al clic**. El handler de apertura usaba `style.display = ""` que revertía al CSS `display:none` en vez de mostrar el formulario. Corregido a `style.display = "block"`.

---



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

[3.1.1]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v3.1.0...v3.1.1
[3.1.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v3.0.0...v3.1.0
[3.0.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.9.0...v3.0.0
[2.9.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.8.2...v2.9.0
[2.8.2]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.8.1...v2.8.2
[2.8.1]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.8.0...v2.8.1
[2.8.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.7.2...v2.8.0
[2.7.2]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.7.1...v2.7.2
[2.7.1]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.7.0...v2.7.1
[2.7.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.5.0...v2.7.0
[2.5.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.4.0...v2.5.0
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
