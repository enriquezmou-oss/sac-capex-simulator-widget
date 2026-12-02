# Changelog

Todas las versiones notables del **VECI CAPEX Investment Simulator** se documentan aquí.
Formato: [Keep a Changelog](https://keepachangelog.com/es/1.0.0/) · Versionado: [Semantic Versioning](https://semver.org/lang/es/).

---

## [2.0.0] — Diciembre 2026

### Añadido
- **KPIs financieros avanzados**: VAN (Valor Actual Neto) y TIR (Tasa Interna de Retorno) calculados por proyecto y para el portfolio completo mediante bisección numérica (sin dependencias externas)
- **Comparador de escenarios A vs B**: botón "Guardar Escenario A" que fija un snapshot del estado actual; modificar los sliders activa automáticamente la tabla de comparativa con deltas y flechas de tendencia
- **Gráfica SVG nativa**: barras horizontales por proyecto, agrupadas por BU, con visualización simultánea del Escenario A (barra difuminada) y delta numérico en columna derecha
- **Exportación a CSV**: descarga con un clic de todos los datos (proyectos, KPIs, comparativa A vs B, parámetros) en formato UTF-8 con BOM para compatibilidad Excel
- **Semáforo de payback por proyecto**: indicador verde/ámbar/rojo en cada tarjeta de proyecto respecto al payback objetivo configurable
- **Parámetros financieros configurables desde el widget**: WACC (tasa de descuento), payback objetivo en meses, margen neto sobre TTV — antes solo configurables desde SAC Builder
- **Panel de ayuda contextual**: botón `?` en la cabecera que abre un panel lateral con documentación de todas las secciones, KPIs y métodos de scripting
- **Panel de versiones y roadmap**: botón `v2.0.0` en la cabecera que muestra el historial completo y el roadmap planificado
- **SAP logo integrado**: logotipo corporativo SAP en SVG inline en la cabecera del widget
- **Budget Cap integrado en fin-params-bar**: el techo presupuestario ahora se edita en la misma barra de parámetros para mayor coherencia visual

### Nuevos métodos SAC Scripting
- `getProjectVAN(projectId)` → VAN del proyecto en k€
- `getProjectTIR(projectId)` → TIR del proyecto como decimal (0.22 = 22%)
- `getScenarioACapex()` → CAPEX total del Escenario A guardado
- `getTotalVAN()` → VAN total del portfolio
- `getWeightedTIR()` → TIR media ponderada del portfolio

### Nuevas propiedades SAC Builder
- `discountRate` (default 0.08): tasa WACC para VAN/TIR
- `paybackTarget` (default 18): umbral payback objetivo en meses

### Mejorado
- KPI strip ampliado de 4 a 7 tarjetas (segunda fila con VAN, TIR y Escenario A)
- Métricas por proyecto ampliadas de 3 a 5 columnas (añade VAN y TIR individuales)
- Margen neto sobre TTV ahora configurable en tiempo real (antes fijo al 12%)
- Cabecera reorganizada con secciones izquierda/derecha y agrupación visual mejorada
- Responsivo mejorado para anchos < 850px (KPIs en 2 columnas)

---

## [1.0.0] — Enero 2026

### Añadido
- Simulador de 4 proyectos VECI con sliders de unidades/sprints y coste unitario
- 4 KPIs ejecutivos: CAPEX Total, Amortización Mensual P&L, TTV Anual Estimado, Payback Medio Ponderado
- Control de techo presupuestario con barra de progreso dinámica verde/ámbar/rojo
- Restauración a Budget Base (1.400 k€) con un clic
- Integración SAC: eventos `onChange` y `onSyncToSac`
- Métodos SAC Scripting: `getProjectUnits`, `getProjectUnitCost`, `getTotalCapex`, `getLastChangedProjectId`
- Notificaciones toast para feedback de acciones
- Diseño responsive con grid de 2 columnas para tarjetas de proyecto
- Shadow DOM con estilos encapsulados (sin colisión con la Story SAC)

---

## Roadmap

### [2.1.0] — Q1 2027 (Planificado)
- Sparkline mensual de flujo de caja por proyecto
- Modo presentación (pantalla completa, tipografía aumentada para salas de reuniones)
- Tooltips contextuales en cada métrica KPI
- Vida útil por proyecto editable directamente desde la tarjeta del proyecto

### [2.2.0] — Q2 2027 (Planificado)
- Writeback directo a `VECI_FIN_PNL` vía Planning API de SAC
- Comparación con datos reales del ejercicio anterior (via datasource binding)
- Alerta automática a Microsoft Teams / correo si se supera el Budget Cap

### [3.0.0] — H2 2027 (Futuro)
- Modo multi-modelo: VECI_CAPEX + VECI_OPEX en un único widget integrado
- Hasta 5 escenarios simultáneos con nombre libre por el usuario
- Benchmark sectorial de TIR y Payback para turismo & hospitality
- Integración con SAP AI Core para sugerencias automáticas de optimización de inversión

---

[2.0.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/releases/tag/v1.0.0
