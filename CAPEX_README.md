# VECI CAPEX Investment Simulator

**SAP Analytics Cloud Custom Widget — v4.0.3**

Simulador interactivo de inversiones CAPEX para Viajes El Corte Inglés (VECI), conectado al modelo `VECI_CAPEX` de SAP Analytics Cloud. Permite a directivos y controllers ajustar en tiempo real qué inversiones aprobar y ver al instante su impacto en P&L, caja y retorno financiero.

---

## Novedades v4.0.3

| Corregido | Descripción |
|---|---|
| **GQF preview — formato numérico** | El formulario rápido de nuevo proyecto en Planificación mostraba VAN estimado, CAPEX y Payback con `toFixed()` anglosajón. Ahora usa `fmt()` con localización `es-ES`. |
| **Ayuda — límite escenarios** | El texto de ayuda decía "hasta 5 escenarios" aunque el límite real es 8 (desde v3.4.0). Corregido a 8. |
| **Scenario delta — proyectos desactivados** | El cálculo del delta de VAN respecto al Baseline sumaba proyectos desactivados (usaba `p.active` inexistente). Corregido a `p.enabled`. |
| **Panel colapsable avanzado** | CSS, HTML, estado e handler del panel ⚙ Parámetros avanzados. |
| **Gantt tooltip** | No se renderizaba al hacer hover sobre barras sin `ttvPerUnit`. |
| **MC payback — doble descuento** | El cálculo de payback en Monte Carlo aplicaba descuento sobre flujos ya descontados. |
| **Comparador loop `i` vs `idx`** | Bucle de modelos usaba `idx` sin declarar. |
| **BTP field names** | `btpTokenUrl`, `btpClientId`, `btpSecret` y `btpDeployUrl` leídos con nombres incorrectos en dos rutas. |
| **pexRamp label** | Mostraba el ID del campo en lugar de "Rampa (m)". |
| **baseCapex inicialización** | `_calcTotals()` inicializaba `baseCapex` a `undefined`. |
| **WACC/margen/growthRate regex** | Comandos de Joule no detectaban valores con coma decimal. |
| **Gantt render method** | `_renderGantt()` llamaba a `_renderGanttSvg()` antes de que existiera. |
| **Widget lifecycle — `self` capture** | `disconnectedCallback` perdía el contexto en entornos que reutilizan el elemento. |
| **Scenario card active state** | Las tarjetas de escenario no reflejaban visualmente el escenario activo al recargar. |

| Añadido | Descripción |
|---|---|
| **Panel colapsable — parámetros avanzados** | Los 5 parámetros avanzados (Inflación, IS, Valor Residual, Capital Circulante, Churn) quedan ocultos por defecto y se expanden con "⚙ Parámetros avanzados ▸". |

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

## Roadmap

| Versión | Período | Funcionalidades planificadas |
|---|---|---|
| **v4.1.0** | Q1 2027 | Writeback directo a VECI_FIN_PNL vía Planning API de SAC · Matriz de sensibilidad 2D: estacionalidad turística × retraso puesta en marcha · Sugerencias automáticas de optimización de cartera via Joule |
| **v5.0.0** | H2 2027 | Modo multi-modelo: VECI_CAPEX + VECI_OPEX en un único widget · Integración con Planning API para propuestas de inversión directas |

---

## Instalación en SAC

1. Accede a **SAC → System → Administration → Custom Widgets**.
2. Sube `capex-simulator.json` y `capex-simulator.js`.
3. Arrastra el widget **VECI CAPEX Investment Simulator** a cualquier Story.
4. Configura las propiedades (`WACC`, `Budget Cap`, `Margen neto`, etc.) desde el panel de propiedades de SAC Builder.

## Propiedades configurables

| Propiedad | Tipo | Default | Descripción |
|---|---|---|---|
| `budgetCap` | number | 1500 | Techo presupuestario aprobado (k€) |
| `discountRate` | number | 0.08 | WACC para VAN/TIR |
| `netMarginRate` | number | 0.12 | Margen neto sobre TTV |
| `paybackTarget` | number | 18 | Umbral de payback objetivo (meses) |
| `growthRate` | number | 0 | Crecimiento anual del TTV (%/año) |
| `riskFactor` | number | 0 | Haircut conservador sobre TTV |
| `opexRate` | number | 0.15 | OPEX anual como % del CAPEX |
| `rampUpMonths` | number | 6 | Meses de rampa hasta TTV pleno |
| `inflationRate` | number | 0 | Inflación anual del OPEX |
| `taxRate` | number | 0 | Impuesto sobre beneficios (IS) |
| `residualValuePct` | number | 0 | Valor residual al fin de vida útil (% CAPEX) |
| `workingCapitalPct` | number | 0 | Capital circulante necesario (% CAPEX) |
| `churnRate` | number | 0 | Churn rate anual sobre ingresos |
