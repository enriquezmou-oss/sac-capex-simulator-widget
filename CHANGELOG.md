# Changelog

Todas las versiones notables del **VECI CAPEX Investment Simulator** se documentan aquí.
Formato: [Keep a Changelog](https://keepachangelog.com/es/1.0.0/) · Versionado: [Semantic Versioning](https://semver.org/lang/es/).

## [4.0.3] — Diciembre 2026

### Corregido
- **GQF preview — formato numérico** — El formulario rápido de nuevo proyecto en Planificación mostraba VAN estimado, CAPEX y Payback con `toFixed()` anglosajón (`.` como separador de miles). Ahora usa `fmt()` con localización `es-ES`, coherente con el resto del widget.
- **HELP_CONTENT — límite de escenarios desactualizado** — El texto de ayuda indicaba "hasta 5 escenarios simultáneos" aunque el límite real se amplió a 8 en v3.4.0. Corregido a "hasta 8 escenarios simultáneos".
- **Scenario delta — proyectos desactivados incluidos en baseline** — Al calcular el delta de VAN de un escenario respecto al Baseline, el bucle usaba `p.active === false` (campo inexistente); los proyectos desactivados se sumaban igual al VAN base. Corregido a `p.enabled === false`, coherente con el resto del motor financiero.
- **Panel colapsable — CSS, HTML, estado, handler** — La sección de parámetros avanzados no colapsaba / expandía correctamente. Añadidos la clase CSS `.collapsed`, el atributo `data-collapsed` en el HTML, la inicialización de estado y el manejador de click.
- **Gantt tooltip** — El tooltip flotante no se renderizaba al hacer hover sobre barras sin `ttvPerUnit`.
- **MC payback** — El cálculo de payback en Monte Carlo aplicaba el descuento sobre flujos ya descontados (doble descuento). Corregido para usar flujos nominales.
- **Comparador loop — `i` vs `idx`** — El bucle de comparación de modelos usaba `idx` sin declarar; ahora usa `i` como la variable de control del `for`.
- **BTP field names** — Los campos `btpTokenUrl`, `btpClientId`, `btpSecret` y `btpDeployUrl` se leían con nombres incorrectos en dos rutas de código.
- **pexRamp label** — La etiqueta del input de rampa en el Explorador de Proyecto mostraba el ID del campo en lugar del texto "Rampa (m)".
- **baseCapex** — `_calcTotals()` inicializaba `baseCapex` a `undefined` antes de sumarlo; corregido con inicialización a `0`.
- **WACC / margen / growthRate regex** — Los comandos de Joule para cambiar WACC, margen neto y growthRate no detectaban valores con coma decimal (`0,08`). Ahora aceptan tanto punto como coma.
- **Gantt render method** — `_renderGantt()` llamaba a `this._renderGanttSvg()` antes de que existiera; reordenado para usar `this._drawGantt()`.
- **Widget lifecycle — `self` capture** — En el callback `disconnectedCallback`, `this` perdía el contexto en entornos que reutilizan el elemento. Capturado como `var self = this` al inicio del método.
- **Scenario card active state** — Las tarjetas de escenario no reflejaban visualmente el escenario activo al recargar; ahora añaden la clase `.sc-active` correctamente al renderizar.

### Añadido
- **Panel colapsable — parámetros avanzados** — Los parámetros avanzados (Inflación, IS, Valor Residual, Capital Circulante, Churn Rate) quedan ocultos por defecto y se expanden con un clic en "⚙ Parámetros avanzados ▸". Reduce el ruido visual en el panel de configuración global.

## [4.0.2] — Diciembre 2026

### Corregido
- **Verificar conexión para BTP ahora funciona** — El botón "✓ Verificar conexión" y el auto-verify al abrir el panel no pasaban los campos BTP (`btpTokenUrl`, `btpSecret`, `btpDeployUrl`) a `_testLlmConnection`. Siempre devolvía "BTP: falta Token URL, Client ID o Client Secret" aunque los campos estuviesen rellenos. Ambos ahora leen los valores directamente del formulario.
- **autoVerify lee el formulario en tiempo real** — `autoVerify` usaba `self._jouleLlmCfg` (config guardada en localStorage). Ahora lee los valores actuales de los inputs del panel, así la verificación refleja lo que el usuario ha escrito aunque no haya pulsado "Guardar".
- **Campo Modelo eliminado para BTP** — Al cambiar de proveedor `custom → btp` el input de modelo personalizado (`jouleCfgModelCustom`) persistía en el DOM. Se limpia correctamente en `updateModelOptions` antes del `return` temprano para BTP.

## [4.0.1] — Diciembre 2026

### Corregido
- **Panel Joule settings completamente visible** — Al abrir la configuración del modelo IA (⚙), el área de mensajes, las pills sugeridas y el campo de entrada se ocultan automáticamente para ceder todo el espacio vertical al formulario de configuración. Al cerrar el panel de config, todos los elementos se restauran. Esto asegura que el botón "Guardar configuración" y los campos de BTP (Token URL, Client Secret, Deploy URL) sean siempre visibles sin scroll.
- **max-height del popup ampliado** — De 520 px a `min(640px, 88vh)` para acomodar pantallas pequeñas.
- **Scroll en el panel de config** — El formulario de configuración tiene ahora `overflow-y: auto` como red de seguridad adicional.

## [4.0.0] — Diciembre 2026

### Corregido
- **Mensajes de error CORS actualizados** — Los mensajes de CORS bloqueado y timeout ahora mencionan BTP AI Core como primera opción recomendada, además de Groq y Gemini.
- **Provider inválido en localStorage** — Si el usuario tenía guardado un proveedor eliminado (NVIDIA, Mistral, OpenAI, Anthropic), al cargar el widget se reseteaba a "none" silenciosamente en lugar de intentar usar un provider inexistente.
- **Pills Joule verificadas** — Los 4 quick actions (Mejor TIR, Payback OK, Resumen, Ranking VAN) funcionan correctamente tras el fix de navegación de v3.9.9.

## [3.9.9] — Diciembre 2026

### Corregido
- **Joule: bug navegación involuntaria a "Proyectos"** — Preguntas de datos como "¿Cuál es el proyecto con mejor TIR?" o "Resumen ejecutivo del portfolio" activaban la navegación a la sección Proyectos en lugar de responder con los datos analíticos. El check de navegación `proyectos?|cartera|portfolio` ahora solo se activa cuando hay un verbo de navegación explícito (ve a, abre, muéstrame…), permitiendo que las preguntas analíticas lleguen correctamente a los handlers de TIR, VAN, Resumen ejecutivo, etc.

## [3.9.8] — Diciembre 2026

### Eliminado
- **Simplificación de proveedores Joule** — Eliminados NVIDIA NIM, Mistral AI, OpenAI y Anthropic del selector de proveedores. Estos proveedores no funcionan desde SAC por bloqueo CORS/CSP de la red corporativa. Se mantienen solo los proveedores compatibles con SAC: SAP BTP AI Core, Google Gemini, Groq y Endpoint personalizado.

### Añadido
- **Joule: SAP BTP AI Core como proveedor** — Solución definitiva al bloqueo CORS en SAC. Usa dominios `*.hana.ondemand.com` ya en la whitelist de SAC. Flujo: OAuth2 `client_credentials` → token → llamada a AI Core deployment URL (OpenAI-compatible). Campos: Token URL, Client ID (campo API Key), Client Secret, Deployment URL.
- **`_getBtpToken(cfg, onToken, onError)`** — Nuevo método interno. Obtiene token OAuth2 de BTP mediante Basic Auth (clientId:clientSecret) con `grant_type=client_credentials`.
- BTP AI Core aparece primero en el selector con la etiqueta "🔷 SAP BTP AI Core — recomendado en SAC" y hint verde "✓ Mejor opción para SAC — sin bloqueo CORS".

## [3.9.6] — Diciembre 2026

### Actualizado
- **Groq — modelos actualizados** — Nuevos modelos de producción: `llama-3.3-70b-versatile` (default), `llama-3.1-8b-instant`, `openai/gpt-oss-120b`, `openai/gpt-oss-20b`. Preview: `qwen/qwen3.8-27b`. Eliminados `mixtral-8x7b-32768` y `gemma2-9b-it` (deprecados por Groq).
- Modelo Groq por defecto cambiado de `llama-3.1-8b-instant` a `llama-3.3-70b-versatile`.

## [3.9.5] — Diciembre 2026

### Corregido / Mejorado
- **Diagnóstico CORS en llamadas LLM** — `_testLlmConnection` y `_callLlmApi` detectan ahora errores `TypeError` del fetch (señal de CORS/CSP bloqueado) y muestran el mensaje "CORS bloqueado — usa Groq o Gemini para llamadas directas desde SAC" en lugar del genérico "Sin conexión de red".
- **Timeout de 10s en verificación / 30s en llamadas** — Evita que el fetch quede colgado indefinidamente si el proveedor no responde.
- **Hints actualizados por proveedor** — Groq y Gemini muestran "✓ Funciona desde el navegador"; NVIDIA NIM y Mistral muestran "⚠ Puede fallar por CORS en SAC" (OpenAI y Anthropic requieren proxy).
- **`mode: "cors", credentials: "omit"`** — Añadidos explícitamente a todas las llamadas fetch para un manejo de CORS más predecible en entornos SAC.

## [3.9.4] — Diciembre 2026

### Añadido
- **Joule: semáforo de conexión LLM** — Dot de estado junto al campo API Key: ⚫ sin config, 🟡 verificando (pulsante), 🟢 conectado, 🔴 error (clave inválida, cuota agotada, sin red).
- **Botón "✓ Verificar conexión"** — Testea la API key y el modelo configurados en ese momento (antes de guardar) con una petición mínima de 1 token. Muestra resultado inmediato.
- **Auto-verificación al abrir settings** — Al abrir el panel ⚙ de Joule, si hay config guardada, se verifica automáticamente y se actualiza el semáforo.
- **Verificación al guardar** — El botón "Guardar configuración" ahora verifica la conexión antes de cerrar: si OK cierra tras 1,2s con dot verde; si falla muestra el error y deja el panel abierto para corregir.
- **Método `_testLlmConnection(cfg, cb)`** — Nuevo método interno. Soporta todos los proveedores (Groq, Gemini, NVIDIA, Mistral, OpenAI, Anthropic, Custom). Mapea HTTP 401/403 → "API key inválida", 429 → "Cuota agotada / rate limit".

## [3.9.3] — Diciembre 2026

### Añadido
- **Joule: Mistral AI como 6º proveedor LLM** — Endpoint `api.mistral.ai/v1/chat/completions` (compatible OpenAI). Modelos: `mistral-small-latest`, `mistral-large-latest`, `open-mistral-7b`, `open-mixtral-8x7b`, `ministral-8b-latest`. API key en console.mistral.ai.
- Joule dispone ahora de **6 proveedores LLM**: Groq, Gemini, NVIDIA NIM, Mistral AI, OpenAI, Anthropic + Custom.

## [3.9.2] — Diciembre 2026

### Añadido
- **Joule: NVIDIA NIM como proveedor** — Endpoint `integrate.api.nvidia.com/v1/chat/completions` (compatible OpenAI). Modelos: `nvidia/llama-3.1-nemotron-70b-instruct`, `meta/llama-3.1-8b-instruct`, `meta/llama-3.3-70b-instruct`, `mistralai/mistral-7b-instruct-v0.3`. API key gratuita (1000 req/día) en build.nvidia.com.
- Joule dispone ahora de **5 proveedores LLM**: Groq, Gemini, NVIDIA NIM, OpenAI, Anthropic + Custom.

## [3.9.1] — Diciembre 2026

### Añadido
- **Joule: Google Gemini como proveedor nativo** — Selector de proveedor incluye ahora "✨ Google Gemini — gratis". Modelos disponibles: `gemini-2.0-flash`, `gemini-2.0-flash-lite`, `gemini-1.5-flash`, `gemini-1.5-pro`. API key gratuita en aistudio.google.com/apikey.
- **Hint de API key de Gemini** — Al seleccionar Gemini aparece el enlace a Google AI Studio para obtener la clave gratuita.
- **Parser de respuesta Gemini** — `_callLlmApi` detecta `candidates[0].content.parts[0].text` del formato nativo de Gemini.

## [3.9.0] — Diciembre 2026

### Añadido
- **Joule: navegación por comandos a secciones y gráficas** — Di "ve a Monte Carlo", "muéstrame el tornado", "abre la planificación", "llévame a P&L" o "navega a escenarios" y Joule navega inmediatamente a la sección correcta. Scroll automático a la gráfica específica dentro de Análisis (Cashflow, Ranking, Tornado, Matriz VAN/TIR, Heatmap, CAPEX bars).
- **Joule: lanzar Monte Carlo por voz** — Comandos "ejecuta monte carlo", "lanza la simulación" o similares lanzan la simulación directamente desde el chat.
- **Joule: exportar desde el chat** — "exporta el CSV" / "descarga los datos" llama a `_exportToCSV()`; "genera el informe" / "brief ejecutivo" abre el resumen ejecutivo.
- **Joule: lista de secciones** — "¿qué gráficas hay?" o "¿qué secciones tienes?" devuelve la guía completa de navegación del simulador.

## [3.8.1] — Diciembre 2026

### Corregido
- **Motor financiero unificado** — `_buildCfs()` ahora acumula los meses pre-operativos (0..startM) en Year-0, capturando correctamente el WC y los desembolsos diferidos. `_calcTotals()` sustituye su bucle propio por llamadas a `_buildCfs()`+`_calcPaybackMonths()`, por lo que VAN/TIR en Escenarios coincide con el Simulador principal.
- **`_dispatchSacEvent("onChange")`** — `prj.capex` (indefinido) sustituido por `prj.units * prj.unitCost`; NPV delegado a `calcNPV()` con tasa anual, eliminando el descuento mensual aplicado sobre flujos anuales.
- **Gantt Quick Form** — Objeto de proyecto corregido: `type` → `buType`, añadidos `buName`, `enabled: true`, `maxUnits`, `maxCost`, `disbProfile`, `financingType`. Ahora llama a `_render()` para que el proyecto aparezca inmediatamente en la pestaña Proyectos.
- **Tab Escenarios** — `_savedScenarios` (inexistente) → `_scenarios`; los escenarios guardados se muestran correctamente al cambiar de pestaña.
- **`_renderScenarioCards()`** — `p.active === false` → `p.enabled === false`; los proyectos desactivados ya no se suman en las tarjetas de escenario.
- **Churn rate** — Label de UI corregido a "Churn anual" (coherente con JSON y fórmula `Math.pow(1-rate, year)`).
- **Joule `startMonth`** — eliminado `-1` erróneo; "retrasa al mes 4" guarda `startMonth = 4` (1-based).
- **`_generateBrief()`** — Payback calculado con `_calcPaybackMonths(prj)` en lugar de aproximación `capex/monthlyMgn`; los semáforos del brief coinciden ahora con las tarjetas.
- **Getters/setters SAC** — Añadidos 14 getters/setters de clase para las properties declaradas en el JSON (`budgetCap`, `netMarginRate`, `discountRate`, `paybackTarget`, `growthRate`, `riskFactor`, `opexRate`, `rampUpMonths`, `forecastMethod`, `inflationRate`, `taxRate`, `residualValuePct`, `workingCapitalPct`, `churnRate`). Corrige el fallo de carga del widget en SAC Builder.
- **JSON métodos void** — Añadido `"returnType": "void"` en `setForecastMethod`, `setBudgetCap`, `runAutoOptimize`, `setTheme`, `askAiCopilot`, `runMonteCarlo`.
- **Icono Joule** — Botón Joule actualizado al SVG de dobles estrellas púrpura de SAP Joule.

## [3.8.0] — Diciembre 2026

### Añadido
- **Variables avanzadas de simulación (global)** — Panel colapsable con 5 nuevas variables: Inflación OPEX (%/año), Impuesto sobre beneficio IS (%), Valor Residual (% CAPEX), Capital Circulante (% CAPEX) y Churn Rate (%/año). Accesibles via botón ⚙ "Parámetros avanzados" en el panel de parámetros globales.
- **Variables avanzadas por proyecto** — Cada proyecto dispone de panel expandible con: importe de subvención (€k) que reduce el CAPEX neto, valor residual específico del activo (€k) y override de tasa de crecimiento anual (% personalizable por proyecto).
- **Integración en `_buildMonthlyCfs()`** — Todos los nuevos parámetros afectan el cálculo de flujos de caja mensuales: el CAPEX neto se calcula restando la subvención; el OPEX se indexa con inflación año a año; los ingresos se reducen acumulativamente por churn; el IS se aplica sobre flujos operativos positivos; el capital circulante se inyecta en M0 y se recupera en el último mes; el valor residual se suma en el mes final; el override de crecimiento por proyecto prevalece sobre el global.
- **Propiedades SAC** — 5 nuevas `properties` declaradas en JSON: `inflationRate`, `taxRate`, `residualValuePct`, `workingCapitalPct`, `churnRate`.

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

### Añadido
- **13 comandos de escritura en Joule** — crear proyecto, guardar escenario, cambiar WACC/presupuesto/margen/crecimiento/payback, activar/desactivar/eliminar proyecto, optimizar cartera, lanzar Monte Carlo, crear BU personalizada.
- **Joule: crear nueva BU** — *"crea una nueva BU llamada MICE color azul"* — ID automático, color por nombre en español, actualiza `BU_COLORS` dinámicamente.
- **Ayuda completa** — `ayuda` lista todos los comandos de análisis y escritura con ejemplos.
