# VECI CAPEX Investment Simulator

**SAP Analytics Cloud Custom Widget — v4.0.2**

Simulador interactivo de inversiones CAPEX para Viajes El Corte Inglés (VECI), conectado al modelo `VECI_CAPEX` de SAP Analytics Cloud. Permite a directivos y controllers ajustar en tiempo real qué inversiones aprobar y ver al instante su impacto en P&L, caja y retorno financiero.

---

## Novedades v4.0.2

| Corregido | Descripción |
|---|---|
| **Verificar conexión BTP** | El botón "✓ Verificar" y el auto-verify ahora pasan correctamente los campos BTP del formulario a la función de test. Ya no aparece "falta Token URL..." con los campos rellenos. |
| **autoVerify en tiempo real** | Refleja los valores que el usuario ha escrito en el formulario, sin necesidad de guardar primero. |
| **Campo Modelo eliminado para BTP** | Al cambiar de custom→btp, el input de modelo personalizado ya no persiste en el DOM. |

## Novedades v4.0.1

| Corregido | Descripción |
|---|---|
| **Panel Joule settings visible** | Al abrir ⚙ Configuración, el área de mensajes y el input se ocultan para mostrar el formulario completo. El botón "Guardar configuración" y los campos BTP siempre visibles. |
| **max-height del popup** | Ampliado de 520 px a `min(640px, 88vh)`. |
| **Scroll de seguridad** | El formulario de config tiene `overflow-y: auto`. |

## Novedades v4.0.0

| Corregido | Descripción |
|---|---|
| **Mensajes CORS actualizados** | Los errores de CORS/timeout ya nombran BTP AI Core como primera opción recomendada. |
| **Provider inválido en localStorage** | Si el usuario tenía guardado NVIDIA/Mistral/OpenAI/Anthropic, se resetea a "none" al cargar en lugar de fallar silenciosamente. |
| **Pills Joule verificadas** | Mejor TIR, Payback OK, Resumen y Ranking VAN funcionan correctamente. |

## Novedades v3.9.9

| Corregido | Descripción |
|---|---|
| **Fix Joule — navegación involuntaria** | Preguntas analíticas como "¿Cuál es el proyecto con mejor TIR?" o "Resumen ejecutivo del portfolio" ya no abren la sección Proyectos erróneamente. La navegación a Proyectos ahora requiere un verbo explícito (ve a, abre, muéstrame…). |

## Novedades v3.9.8

| Eliminado | Descripción |
|---|---|
| **Proveedores no compatibles con SAC** | Eliminados del selector: NVIDIA NIM, Mistral AI, OpenAI, Anthropic. No funcionan desde SAC por CORS/CSP corporativo. Se mantienen: SAP BTP AI Core (recomendado), Google Gemini, Groq y Endpoint personalizado. |

---

## Novedades v3.9.4

| Añadido | Descripción |
|---|---|
| **Semáforo de conexión Joule** | Dot de estado junto al campo API Key: ⚫ sin config · 🟡 verificando (animado) · 🟢 conectado · 🔴 error. |
| **Botón "Verificar conexión"** | Testea la clave y modelo actuales con una petición de 1 token antes de guardar. Muestra resultado inmediato. |
| **Auto-verificación al abrir settings** | Al abrir el panel ⚙, si hay config guardada, el semáforo se actualiza automáticamente. |
| **Verificación al guardar** | "Guardar configuración" verifica la conexión: OK → cierra a los 1,2s con dot verde; Error → muestra mensaje y deja panel abierto. |

---

## Novedades v3.9.3

| Añadido | Descripción |
|---|---|
| **Joule: Mistral AI** | 6º proveedor LLM. Endpoint OpenAI-compatible `api.mistral.ai`. Modelos: `mistral-small-latest`, `mistral-large-latest`, `open-mistral-7b`, `open-mixtral-8x7b`, `ministral-8b-latest`. API key en console.mistral.ai. |

---

## Novedades v3.9.2

| Añadido | Descripción |
|---|---|
| **Joule: NVIDIA NIM** | 5º proveedor LLM. Endpoint `integrate.api.nvidia.com`. Modelos: Nemotron-70B, Llama-3.1-8B, Llama-3.3-70B, Mistral-7B. API key gratuita (1000 req/día) en build.nvidia.com. |

---

## Novedades v3.9.1

| Añadido | Descripción |
|---|---|
| **Joule: Google Gemini** | 4º proveedor LLM. Modelos: `gemini-2.0-flash`, `gemini-2.0-flash-lite`, `gemini-1.5-flash`, `gemini-1.5-pro`. API key gratuita en aistudio.google.com/apikey. |

---

## Novedades v3.9.0

| Añadido | Descripción |
|---|---|
| **Joule: navegación por comandos** | "ve a Monte Carlo", "muéstrame el tornado", "abre la planificación", "llévame a P&L", "navega a escenarios". Scroll automático a gráficas específicas dentro de Análisis. |
| **Joule: lanzar Monte Carlo por voz** | "ejecuta monte carlo", "lanza la simulación" o similares. |
| **Joule: exportar desde el chat** | "exporta el CSV" / "genera el informe". |

---

## Novedades v3.8.0

| Añadido | Descripción |
|---|---|
| **Variables avanzadas globales** | Panel ⚙ colapsable con 5 nuevas variables: Inflación OPEX (%/año), Impuesto IS (%), Valor Residual (% CAPEX), Capital Circulante (% CAPEX), Churn Rate (%/año). |
| **Variables avanzadas por proyecto** | Cada proyecto tiene panel expandible con: Subvención (€k), Valor Residual específico (€k) y Override crecimiento (%/año). |
| **Integración en flujos de caja** | Todos los parámetros avanzados afectan `_buildMonthlyCfs`: CAPEX neto de subvención, OPEX indexado con inflación, ingresos reducidos por churn, IS sobre flujos positivos, capital circulante inyectado y recuperado, valor residual en mes final. |
| **5 nuevas `properties` SAC** | `inflationRate`, `taxRate`, `residualValuePct`, `workingCapitalPct`, `churnRate` — configurables desde SAC Builder o `setProps()`. |

---

## Novedades v3.7.0

| Añadido | Descripción |
|---|---|
| **Navegación por pestañas** | 6 tabs (Proyectos, Análisis, Planificación, Monte Carlo, Escenarios, P&L) con navegación inmediata. Reemplaza el scroll lineal por UX estructurada tipo SAC. |
| **Nuevo proyecto desde Planificación** | Formulario rápido "+ Nuevo Proyecto" en sección Gantt con nombre, BU, mes de inicio, coste, vida útil y TTV. Preview en tiempo real con VAN estimado y payback. |
| **Paleta SAP Analytics Cloud** | `SAC_COLORS`, `SAC_GRID`, `SAC_AXIS`, `SAC_ZERO`, `SAC_TEXT`. `BU_COLORS` y `SLOT_COLORS` actualizados. Gradientes Ranking/Tornado/Monte Carlo en palette SAP. |
| **Mejoras visuales** | `.chart-section` con sombra SAC, `.chart-title` con tipografía SAP, bordes `#E5E8EB` en todas las secciones analíticas. |


---

## Novedades v3.5.0

| Funcionalidad | Descripción |
|---|---|
| **`getMonteCarloProbPayback()`** | Nuevo método SAC que devuelve la probabilidad (0–1) de que el portfolio recupere la inversión en algún período simulado. |
| **`getPnlBridgeJson()`** | Nuevo método SAC que serializa el bridge P&L completo del portfolio (summary + array por proyecto) en JSON, listo para enlazar a un modelo de datos SAC. |
| **`onChange` enriquecido** | El evento ahora incluye `totalCapex`, `totalVan`, `weightedTir` y `avgPayback` en su `detail`, además del `projectId`. |

---

## Novedades v3.4.1

| Funcionalidad | Descripción |
|---|---|
| **Joule — edición de proyectos** | 8 nuevos comandos: cambiar CAPEX, unidades, mes de inicio, vida útil, BU, renombrar, duplicar y listar proyectos. |
| **Búsqueda difusa en Joule** | Los comandos aceptan nombres parciales; el motor encuentra el proyecto que mejor encaja por palabras clave. |
| **Botón ⧉ en tarjetas** | Duplica cualquier proyecto desde la UI sin necesidad de usar el asistente. |

---

## Novedades v3.4.0

| Funcionalidad | Descripción |
|---|---|
| **Tarjetas de escenario** | Cada escenario guardado muestra CAPEX, VAN, Payback y delta vs Baseline en una tarjeta visual. |
| **Botón Cargar** | Carga los parámetros de cualquier escenario en la simulación actual con un solo click. |
| **Botón Duplicar** | Clona un escenario para explorar variantes sin perder el original. |
| **Baseline para comparativa** | Marca cualquier escenario como "Base" y todos los demás muestran automáticamente su delta de VAN. |
| **Límite ampliado a 8 escenarios** | Antes el máximo era 5; ahora puedes guardar hasta 8 escenarios simultáneos. |

---

## Novedades v3.3.0

| Funcionalidad | Descripción |
|---|---|
| **Gantt interactivo** | Arrastra el handle ● de inicio de cualquier proyecto para cambiar su mes de inicio en tiempo real. Los KPIs se recalculan al soltar. |
| **KPIs inline en barras** | Cada barra del Gantt muestra `TIR % · PB Mx · VAN k€` en verde/rojo según supere o no el WACC. |
| **Explorador de Proyecto** | Click en una barra → panel lateral con sliders de Mes inicio, Vida útil, Rampa y Unidades. TIR/VAN/Payback/CAPEX se actualizan en tiempo real. |
| **Tooltip Gantt** | Hover sobre cualquier barra muestra nombre, BU, tipo, métricas financieras y semáforo APROBADO/REVISAR/EXCEDE. |
| **Tooltips de algoritmos** | Hover en el nombre de cada algoritmo del Estudio Comparativo: descripción plain-language de cuándo usarlo y cómo funciona. |

---

## Novedades v3.2.2

| Funcionalidad | Descripción |
|---|---|
| **Selector temporal interactivo CF** | Slider de doble punta sobre el gráfico Curvas de Caja para elegir inicio y fin del horizonte con precisión de mes. |
| **Presets rápidos** | Botones Año 1 / Año 2 / Año 3 / Año 4 / Año 5 / Todo para ajustar el rango con un clic. |
| **Granularidad del eje X** | Pills Mensual / Trimestral (Q1–Q20) / Anual (Año 1–5) que adaptan las etiquetas del eje temporal al nivel de detalle deseado. |

---

## Novedades v3.2.1

| Funcionalidad | Descripción |
|---|---|
| **Estudio Comparativo rediseñado** | Eliminadas las columnas confusas "Usar" y "Overlay". Cada algoritmo tiene ahora un único botón **"Activar"** que lo selecciona Y lo muestra en el gráfico CF simultáneamente. |
| **Multi-selección intuitiva** | Varios algoritmos pueden estar activos a la vez. El primero activado se convierte en el método principal (MAPE badge). |
| **Auto-activación del recomendado** | El algoritmo recomendado ★ se activa automáticamente al ejecutar la comparativa si ninguno estaba seleccionado. |

---

## Novedades v3.2.0

| Funcionalidad | Descripción |
|---|---|
| **Joule write commands** | El asistente puede ahora modificar el widget en lenguaje natural: 13 comandos de escritura disponibles. |
| **Crear proyecto desde Joule** | *"crea un proyecto de Tiendas de 400k€ BU3"* — detecta nombre, importe y BU; añade y recalcula al instante. |
| **Guardar escenario desde Joule** | *"guarda este escenario como Plan B"* — crea un escenario con el estado actual. |
| **Cambiar parámetros desde Joule** | WACC, presupuesto, margen, crecimiento y payback objetivo, todo por voz. |
| **Gestión de proyectos desde Joule** | Activar, desactivar y eliminar proyectos por nombre. |
| **Optimización y Monte Carlo desde Joule** | *"optimiza la cartera"* y *"ejecuta Monte Carlo"* sin tocar la UI. |
| **Crear nueva BU desde Joule** | *"crea una nueva BU llamada MICE color azul"* — ID automático, color por nombre en español, actualiza BU_COLORS dinámicamente. |
| **Ayuda completa actualizada** | El comando *"ayuda"* lista todos los comandos de análisis y escritura con ejemplos. |

---

## Novedades v3.1.1

| Funcionalidad | Descripción |
|---|---|
| **Edición de escenarios** | Botón ✏ en cada escenario guardado carga sus parámetros en la simulación actual. El botón "Guardar" cambia a "✔ Actualizar" y sobrescribe el escenario. Banner azul informativo durante la edición. |
| **Comparativa CF multi-escenario** | El gráfico de Curvas de CF superpone TODOS los escenarios activos con su color, línea punteada, dot final y etiqueta. La leyenda se actualiza vía toggle 👁. |
| **Gráfica comparativa de KPIs** | Nueva sección bajo la tabla de escenarios: barras agrupadas para CAPEX, VAN, Payback y TIR de cada escenario activo vs. simulación actual. Se actualiza al activar/desactivar escenarios. |

---

## Novedades v3.0.0

| Funcionalidad | Descripción |
|---|---|
| **Rediseño visual de todas las gráficas** | 8 gráficas SVG rediseñadas con gradientes ricos, brillo inlay (efecto cristal), sombras de profundidad y glow en líneas. |
| **Gradientes lineales en barras** | Ranking PI&EVA, Tornado, CAPEX, P&L Bridge y Gantt usan `<linearGradient>` con parada de luz para sensación de volumen. |
| **Gradientes radiales en burbujas** | Matriz Portfolio: cada burbuja tiene degradado radial con foco superior-izquierdo (luz) y punto especular blanco para efecto 3D. |
| **Cuadrantes coloreados en Portfolio** | Cuadrante favorable (TIR > WACC y VAN > 0) = verde claro; cuadrante desfavorable = rojo claro. |
| **Bandas de zona en Curvas CF** | Franja verde sobre la línea cero (zona positiva) y roja por debajo (zona negativa) para leer el payback de un vistazo. |
| **Glow en curvas de caja** | Trazado duplicado con trazo grueso y baja opacidad detrás de cada curva para efecto de resplandor luminoso. |
| **Colores vivos P10/P50/P90** | Histograma Monte Carlo: percentiles en rojo, verde y azul saturado con badges de fondo de color. |
| **Badge payback en Gantt** | El marcador de payback muestra un recuadro de color (verde si ≤ objetivo, rojo si no) con texto blanco. |
| **Helper `lightenColor()`** | Función ES5 pura para generar paradas de gradiente más claras sin dependencias externas. |

---

## Novedades v2.9.0

| Funcionalidad | Descripción |
|---|---|
| **Overlay multi-algoritmo en CF** | Checkboxes en Estudio Comparativo permiten superponer curvas de cualquier algoritmo sobre las Curvas de Caja para comparación visual directa. |
| **BUG FIX — VAN por proyecto** | `prj._van` no se asignaba en `_recalculate()`, dejando `getProjectVAN()` y el Copilot con valores 0. Corregido. |
| **BUG FIX — Tornado WACC correcto** | El Tornado Chart usaba el WACC base fijo en vez del WACC perturbado (pHigh/pLow). Las barras de sensibilidad ahora reflejan la variación real del WACC. |
| **BUG FIX — Renting IT sin doble CAPEX** | `_buildCfs()` siempre sumaba `-capex` en Y0 incluso en modo leasing. Con `financingType === "leasing"` el flujo inicial ahora es 0. |
| **BUG FIX — Proyectos desactivados excluidos** | 8 funciones (`_recalculate`, `_renderChart`, `_renderCashFlowChart`, `_renderPortfolioMatrix`, `_renderPLBridge`, `_autoOptimize`, `_generateBrief`, `getTotalCapex`) ignoraban el toggle Go/No-Go. |
| **BUG FIX — Usar en Estudio Comparativo** | El botón "Usar" sincroniza el selector `forecastSelect`, recalcula el MAPE y dispara el evento `onChange` antes de redibujar. |
| **BUG FIX — MAPE en cada recalculo** | `_recalculate()` ahora llama a `_calcForecastMAPE()` en cada ciclo, garantizando que el badge MAPE esté siempre actualizado. |
| **BUG FIX — Altura dinámica CAPEX chart** | La altura del gráfico de barras CAPEX se calcula a partir del número real de proyectos activos en lugar del valor fijo 172px. |
| **BUG FIX — CAPEX >100% en Joule** | El progress bar de presupuesto en el Copilot mostraba "100%" aunque el CAPEX excediera el techo. `Math.min(100,...)` eliminado. |
| **BUG FIX — forecastMethod SAC Builder** | `onCustomWidgetAfterUpdate` procesa ahora el parámetro `forecastMethod` enviado desde SAC Builder. |
| **BUG FIX — CHANGELOG links** | Eliminado el enlace duplicado `[2.8.1]` al final del CHANGELOG. |
| **JSON — `getRecommendedForecastMethod`** | Añadido al descriptor SAC `capex-simulator.json` para disponibilidad en SAC Application Builder. |

---

## Novedades v2.8.2

| Funcionalidad | Descripción |
|---|---|
| **Estudio Comparativo automático** | La tabla de algoritmos de forecasting se genera al cargar el widget, sin necesidad de pulsar el botón. |
| **Descriptor JSON alineado** | `capex-simulator.json` siempre refleja la misma versión que el JS, evitando confusiones al instalar en SAC. |

---

## Novedades v2.8.1

| Funcionalidad | Descripción |
|---|---|
| **Gantt rediseñado** | Barra en dos tonos: ámbar = rampa comercial, color BU = vida madura. Marcador de payback punteado (verde ≤ objetivo, rojo si no). Curva de amortización acumulada en zona superior. |
| **Comentarios en escenarios** | Campo de nota opcional al guardar cada escenario. La nota aparece en cursiva bajo el nombre en la tabla comparativa. |

---

## Novedades v2.8.0

| Funcionalidad | Descripción |
|---|---|
| **Joule en la cabecera** | El asistente IA ◆ se mueve a la barra superior junto al botón `?`. El popup se abre hacia abajo desde el header, eliminando el FAB al final del widget. |
| **Estudio Comparativo de Modelos** | Nueva sección tras las Curvas CF. Botón "▶ Ejecutar comparativa" lanza los 8 algoritmos, calcula su desviación frente al Ensemble y presenta un ranking con barras visuales. Botón "Usar" en cada fila y ★ en el recomendado. |
| **Escudo Fiscal IS configurable** | El porcentaje del Impuesto de Sociedades (antes fijo al 25%) es ahora un campo editable inline en la barra de parámetros (rango 1–50%). Los flujos de caja se recalculan al instante. |

---

## Novedades v2.7.1

| Funcionalidad | Descripción |
|---|---|
| **Copilot FAB flotante** | El chat inline se reemplaza por un botón redondo ✦ sticky. Al pulsarlo se abre un popup overlay con respuestas visuales embebidas (mini-SVG de barras TIR/VAN, tablas PI&EVA, donut mix, Gantt, campana MC). |
| **Contexto en cada gráfica** | Párrafo descriptivo bajo cada título de sección explicando qué muestra la gráfica y cómo leerla. |
| **Leyendas en todas las gráficas** | 8 secciones disponen de leyendas con swatch + etiqueta. CAPEX y Portfolio son dinámicas por BU; el resto estáticas. |
| **Gráficas responsivas uniformes** | Clase `svg-chart` unifica el comportamiento responsivo de todos los SVG. |

---

## Novedades v2.7.0

| Funcionalidad | Descripción |
|---|---|
| **8 algoritmos de Forecasting** | Selector en Curvas de Caja: `holt_winters`, `base`, `damped`, `wma`, `arima_seas`, `log_sat`, `exp_aggr`, `ensemble`. Badge MAPE vs línea base. |
| **Monte Carlo configurable** | Perfil Pesimista/Base/Optimista con sigmas distintas + iteraciones 100–10.000. P10/P50/P90 como chips de color. |
| **Ayuda contextual `?`** | Botones circulares en 6 secciones con tooltip descriptivo al pulsar. |
| **VECI AI Copilot** | Panel de chat en español al final del widget. Responde sobre TIR, Payback, VAN, Forecast, Monte Carlo y Resumen Ejecutivo. |
| **14 nuevos métodos SAC** | `getProjectPayback`, `getProjectOpex`, `getTotalTCO`, `getPortfolioMixDigital`, `getForecastMethod/setForecastMethod`, `getForecastMAPE`, `setBudgetCap`, `runAutoOptimize`, `setTheme`, `askAiCopilot`, `runMonteCarlo`, `getMonteCarloP10/P50/P90`, `getMonteCarloProbPositive` |
| **Fix: + Nuevo Proyecto** | El botón no abría el formulario (bug CSS `display:none`). Corregido. |

---

## Características v2.5.0

| Funcionalidad | Descripción |
|---|---|
| **Sliders interactivos** | Unidades/sprints y coste unitario por proyecto en tiempo real |
| **Control presupuestario** | Barra verde/ámbar/rojo vs techo aprobado configurable |
| **KPIs ejecutivos** | CAPEX Total con mix Físico/Digital, TCO, TTV Anual, Payback Medio |
| **VAN / TIR** | Valor Actual Neto y TIR por proyecto y para el portfolio |
| **Semáforo Investment Gateway** | APROBADO/REVISAR/EXCEDE LÍMITE por proyecto (TIR > WACC+5pp AND Payback ≤ objetivo) |
| **Go/No-Go switch** | Toggle por proyecto; desactivados quedan en gris y se excluyen de todos los cálculos |
| **+ Nuevo Proyecto** | Formulario inline para añadir proyectos personalizados (máx. 8) |
| **Escudo Fiscal IS 25%** | Toggle global que añade amort./mes × 0,25 como ahorro fiscal a cada CF mensual |
| **CAPEX vs Renting IT** | Selector por proyecto: en modo Renting sustituye el desembolso por cuota mensual |
| **Inicio y perfil de desembolso** | Mes de inicio (M1–M12) y perfil: Contado / Hitos 30-40-30 / Curva S |
| **Ranking PI & EVA** | Barras SVG ordenadas por PI = VAN/CAPEX y EVA = (TIR−WACC)×CAPEX |
| **Tornado Chart SVG** | Sensibilidad ±10% en 5 parámetros, barras ordenadas por impacto absoluto en VAN |
| **Monte Carlo (1.000 iter.)** | Histograma SVG con perturbación gaussiana (Box-Muller): P10/P50/P90, P(VAN>0) |
| **Mini-Gantt + Despliegue** | Planificación temporal SVG: inicio, vida útil, rampa y perfil de desembolso |
| **OPEX recurrente inducido** | % del CAPEX como gasto operativo anual; impacta en TCO, VAN, TIR y Payback |
| **Rampa de maduración** | Pills Inmediata / 6m / 12m — impacta en todos los indicadores financieros |
| **Curvas de caja SVG Pigment** | Bézier suave, gradiente de área, Escenario A discontinuo, banda ±10% |
| **Zoom temporal CF** | Pills 12m / 24m / 36m / Todo (60m) — recorta el horizonte de las curvas al instante |
| **Curva Portfolio total** | Toggle que superpone la suma agregada de proyectos como línea gruesa |
| **Curva Amortización acumulada** | Toggle que muestra la amortización total del portfolio mes a mes |
| **Tooltip crosshair en CF** | Línea vertical de guía + valores acumulados por proyecto al mes exacto |
| **Proyecciones personalizadas** | Hasta 4 escenarios TTV ±30% del usuario sobre las curvas, con color propio y línea dot-dash |
| **Leyenda interactiva CF** | Hover highlight/dim por proyecto + payback + pills de proyecciones con botón × |
| **Barras CAPEX por BU** | Diagrama horizontal SVG con gradiente por BU y tooltip detallado |
| **Puente P&L por BU** | Barras verticales proporcionales desde cero por contribución neta anual BU |
| **Tooltip en Matriz Portfolio** | VAN/TIR/CAPEX/BU del proyecto más cercano al cursor |
| **Matriz VAN vs TIR** | Bubble chart SVG por proyecto (tamaño = CAPEX), línea WACC |
| **Comparador de escenarios** | Nombre libre (hasta 5 escenarios simultáneos); tabla comparativa con deltas; borrado ✕ y toggle 👁 |
| **Heatmap de sensibilidad 2D** | Grid 3×3: Demanda TTV ±15% × Retraso lanzamiento (0 / +3m / +6m) → VAN portfolio |
| **Theme Switcher** | 3 temas ejecutivos: SAP Horizon Light / Executive Dark / VECI Corporate |
| **Modal pantalla completa** | Botón ⊚ en cada gráfica para abrirla a ancho completo en un overlay |
| **Resumen Ejecutivo** | Auto-generado en español para Comité de Inversiones, copiable al portapapeles |
| **Exportación CSV** | Métricas, escenarios y parámetros incluyendo OPEX y rampa de maduración |
| **Logo SAP integrado** | Branding corporativo vectorial en azul SAP `#005BD3` |

---

## Proyectos incluidos

| ID | Nombre | BU | Tipo | Vida útil |
|---|---|---|---|---|
| `PRJ_FLAGSHIP` | Reforma Oficinas Flagship | BU1 Vacacional | Físico | 60 meses |
| `PRJ_CORNER_ECI` | Corners Centros El Corte Inglés | BU1 Vacacional | Físico | 60 meses |
| `PRJ_MOTOR_WEB` | Motor Reservas Web / App | BU3 Tour Operadores | Digital IT | 36 meses |
| `PRJ_API_XML` | Integración XML Proveedores | BU4 Banco de Camas | Digital IT | 36 meses |

---

## Instalación en SAP Analytics Cloud

1. Accede a **SAC → Customization → Custom Widgets**
2. Haz clic en **"+ Add Custom Widget"**
3. Sube el archivo `capex-simulator.json`
4. El widget se sirve automáticamente desde GitHub Pages:
   ```
   https://enriquezmou-oss.github.io/sac-capex-simulator-widget/capex-simulator.js
   ```
5. Arrastra el widget a cualquier Story o Page de SAC

---

## Propiedades configurables desde SAC

| Propiedad | Tipo | Por defecto | Descripción |
|---|---|---|---|
| `budgetCap` | number | 1500 | Techo presupuestario en k€ |
| `netMarginRate` | number | 0.12 | Margen neto sobre TTV (0.12 = 12%) |
| `discountRate` | number | 0.08 | WACC para VAN/TIR (0.08 = 8%) |
| `paybackTarget` | number | 18 | Payback objetivo en meses |
| `growthRate` | number | 0 | Crecimiento anual del TTV (0.05 = 5%/año) |
| `riskFactor` | number | 0 | Haircut sobre TTV (0.10 = 10% de descuento) |
| `opexRate` | number | 0 | OPEX recurrente/año como % del CAPEX (0.15 = 15%) |
| `rampUpMonths` | number | 0 | Meses de rampa: 0 = inmediata, 6 = estándar, 12 = gradual |

---

## Métodos SAC Scripting

```javascript
// Leer datos del widget en SAC Application Builder
var capexTotal = CapexSimulator_1.getTotalCapex();              // → 1400 k€
var units = CapexSimulator_1.getProjectUnits("PRJ_FLAGSHIP");   // → 4
var cost  = CapexSimulator_1.getProjectUnitCost("PRJ_CORNER_ECI"); // → 45 k€
var van   = CapexSimulator_1.getProjectVAN("PRJ_MOTOR_WEB");    // → k€ VAN
var tir   = CapexSimulator_1.getProjectTIR("PRJ_API_XML");      // → 0.22 (22%)
var vanTotal = CapexSimulator_1.getTotalVAN();                  // → VAN portfolio k€
var tirMedia = CapexSimulator_1.getWeightedTIR();               // → TIR ponderada
var scenA    = CapexSimulator_1.getScenarioACapex();            // → CAPEX escenario 1 (por índice)
var scenB    = CapexSimulator_1.getScenarioBCapex();            // → CAPEX escenario 2
var scenC    = CapexSimulator_1.getScenarioCCapex();            // → CAPEX escenario 3
var nameS0   = CapexSimulator_1.getScenarioName(0);             // → nombre del escenario 1
var lastProj = CapexSimulator_1.getLastChangedProjectId();      // → "PRJ_FLAGSHIP"

// v2.7.0 nuevos métodos
var payback = CapexSimulator_1.getProjectPayback("PRJ_MOTOR_WEB"); // → meses hasta payback
var opex    = CapexSimulator_1.getProjectOpex("PRJ_FLAGSHIP");     // → OPEX anual k€
var tco     = CapexSimulator_1.getTotalTCO();                      // → TCO anual portfolio k€
var mixDig  = CapexSimulator_1.getPortfolioMixDigital();           // → % inversión digital (0-100)
var method  = CapexSimulator_1.getForecastMethod();                // → "holt_winters"
CapexSimulator_1.setForecastMethod("ensemble");                    // cambia algoritmo
var mape    = CapexSimulator_1.getForecastMAPE();                  // → MAPE % vs base
var recM    = CapexSimulator_1.getRecommendedForecastMethod();     // → "damped" (tras Estudio Comparativo)
CapexSimulator_1.setBudgetCap(2000);                               // actualiza techo k€
CapexSimulator_1.runAutoOptimize();                                // optimiza al budget cap
CapexSimulator_1.setTheme("veci");                                 // "light" | "dark" | "veci"
CapexSimulator_1.askAiCopilot("¿Cuál es el mejor proyecto?");     // abre copilot con pregunta
CapexSimulator_1.runMonteCarlo(5000, "pesimista");                 // 5000 iter, perfil pesimista
var p10     = CapexSimulator_1.getMonteCarloP10();                 // → P10 VAN k€
var p50     = CapexSimulator_1.getMonteCarloP50();                 // → P50 VAN k€
var p90     = CapexSimulator_1.getMonteCarloP90();                 // → P90 VAN k€
var pPos    = CapexSimulator_1.getMonteCarloProbPositive();        // → 0.73 (73%)
```

## Eventos SAC

```javascript
// En el panel de eventos del widget SAC:
CapexSimulator_1.onChange = function() {
  // Se dispara al mover cualquier slider
  var total = CapexSimulator_1.getTotalCapex();
  Table_Capex.getDataSource().setMemberFilter("CAPEX_SIM", [total.toString()]);
};

CapexSimulator_1.onSyncToSac = function() {
  // Escribir unidades y coste unitario de cada proyecto al modelo de planificación VECI_CAPEX
  var prjs = ["PRJ_FLAGSHIP", "PRJ_CORNER_ECI", "PRJ_MOTOR_WEB", "PRJ_API_XML"];
  var ds = Table_Capex.getDataSource();
  prjs.forEach(function(id) {
    var units = CapexSimulator_1.getProjectUnits(id);
    var cost  = CapexSimulator_1.getProjectUnitCost(id);
    ds.setMemberFilter("PROYECTO_CAPEX", [id]);
    ds.setUserInput("CAPEX_UNIDADES",    units.toString());
    ds.setUserInput("CAPEX_COSTE_UNIT",  cost.toString());
  });
  ds.submitData();
};
```

---

## Estructura del repositorio

```
sac-capex-simulator-widget/
├── capex-simulator.js      # Web component (Shadow DOM, sin dependencias)
├── capex-simulator.json    # Descriptor del widget SAC
├── README.md               # Esta documentación
└── CHANGELOG.md            # Historial de versiones y roadmap
```

---

## Desarrollo y contribución

El widget está implementado como un **Web Component estándar** con Shadow DOM. No tiene dependencias externas — todo el renderizado (incluida la gráfica SVG) es nativo.

Para modificar y publicar:
```bash
# Clonar el repositorio
git clone https://github.com/enriquezmou-oss/sac-capex-simulator-widget.git
cd sac-capex-simulator-widget

# Editar capex-simulator.js
# Los cambios se publican automáticamente vía GitHub Pages

git add .
git commit -m "feat: descripción del cambio"
git push origin main
```

GitHub Pages sirve el JS directamente. SAC recarga el widget en el siguiente refresh de la Story.

---

## Roadmap

| Versión | Horizonte | Descripción |
|---|---|---|
| **v4.1.0** | Q1 2027 | Joule multi-turno (historial sesión), análisis predictivo extendido, exportación PDF del informe ejecutivo, writeback a Planning API SAC |
| **v5.0.0** | H2 2027 | Multi-modelo VECI_CAPEX+VECI_OPEX integrado, benchmark sectorial (turismo & hospitality), writeback directo a VECI_FIN_PNL |

---

## Licencia

MIT — © 2026 SAP EPM Architecture / Viajes El Corte Inglés
