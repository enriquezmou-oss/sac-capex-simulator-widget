# Changelog

Todas las versiones notables del **VECI CAPEX Investment Simulator** se documentan aquí.
Formato: [Keep a Changelog](https://keepachangelog.com/es/1.0.0/) · Versionado: [Semantic Versioning](https://semver.org/lang/es/).

---

## [2.1.0] — Diciembre 2026

### Añadido
- **Curvas de flujo de caja acumulado (SVG)**: Gráfica de líneas por proyecto con intervalos de tiempo mensuales, marcador visual del punto de payback (cruce del eje 0) y etiquetas de valor final. Las curvas se vuelven no lineales cuando se activa la tasa de crecimiento de TTV.
- **Matriz de portfolio VAN vs TIR (bubble chart SVG)**: Cada proyecto es una burbuja (tamaño = CAPEX), con línea vertical roja para el WACC y línea horizontal para VAN=0. Permite identificar de un vistazo qué proyectos crean valor por encima del coste de capital.
- **Variable: Crecimiento TTV %/año**: Tasa de crecimiento anual de los ingresos TTV — afecta al cálculo de flujos de caja año a año y hace las curvas más realistas.
- **Variable: Factor de riesgo %**: Haircut sobre el TTV estimado para escenarios conservadores. Reduce proporcionalmente el margen neto sin modificar los sliders.
- **Comparador multi-escenario A/B/C**: Tres slots de guardado (botones A, B, C en la cabecera). Tabla comparativa dinámica con todos los escenarios guardados como columnas y deltas vs. simulación actual coloreados en verde/rojo.
- **Semáforo de criterios de aprobación (Investment Gateways)**: Cada tarjeta de proyecto muestra automáticamente APROBADO (verde), REVISAR (ámbar) o EXCEDE LÍMITE (rojo) según cumpla: TIR > WACC + 5pp y Payback ≤ payback objetivo.
- **Logo SAP corporativo**: Corregido y renderizado correctamente con texto vectorial en azul SAP (`#005BD3`).

### Nuevos métodos SAC Scripting
- `getScenarioBCapex()` → CAPEX total del Escenario B guardado
- `getScenarioCCapex()` → CAPEX total del Escenario C guardado

### Nuevas propiedades SAC Builder
- `growthRate` (default 0): tasa de crecimiento anual del TTV
- `riskFactor` (default 0): factor de riesgo / haircut sobre TTV

### Mejorado
- KPI "Escenario de referencia (A)" ampliado a 3 slots (A, B, C) con estado visual en la cabecera
- Curvas de caja usan crecimiento y factor de riesgo para mayor realismo
- CSV exportado incluye `growthRate` y `riskFactor` como parámetros

---

## [2.0.0] — Diciembre 2026

### Añadido
- **KPIs financieros avanzados**: VAN (Valor Actual Neto) y TIR (Tasa Interna de Retorno) calculados por proyecto y para el portfolio completo mediante bisección numérica (sin dependencias externas)
- **Comparador de escenarios A vs B**: botón "Guardar Escenario A" que fija un snapshot del estado actual; modificar los sliders activa automáticamente la tabla de comparativa con deltas y flechas de tendencia
- **Gráfica SVG nativa**: barras horizontales por proyecto, agrupadas por BU, con visualización simultánea del Escenario A (barra difuminada) y delta numérico en columna derecha
- **Exportación a CSV**: descarga con un clic de todos los datos (proyectos, KPIs, comparativa A vs B, parámetros) en formato UTF-8 con BOM para compatibilidad Excel
- **Semáforo de payback por proyecto**: indicador verde/ámbar/rojo en cada tarjeta de proyecto respecto al payback objetivo configurable
- **Parámetros financieros configurables desde el widget**: WACC (tasa de descuento), payback objetivo en meses, margen neto sobre TTV
- **Panel de ayuda contextual**: botón `?` en la cabecera con documentación de todas las secciones y métodos
- **Panel de versiones y roadmap**: botón de versión en la cabecera con historial completo y roadmap planificado
- **Budget Cap integrado**: el techo presupuestario se edita en la barra de parámetros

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
- **Optimizador automático de cartera**: botón "Ajustar al Budget Cap" que recorta unidades de proyectos con menor índice VAN/CAPEX hasta alcanzar el techo exacto
- **Curva de maduración comercial (Ramp-Up)**: selector Rápida/Estándar/Gradual para simular que una oficina reformada o un motor web no generan el 100% del TTV desde el día 1
- **Selector de perfil de desembolso (Curva S)**: Contado / 3 Hitos Trimestrales / Curva S 6 meses — ajusta la curva de caja y el VAN real según el calendario de pagos
- **Writeback directo a `VECI_FIN_PNL`** vía Planning API de SAC

### [2.3.0] — Q2 2027 (Planificado)
- **Matriz de sensibilidad 2D**: mapa de calor (estacionalidad turística ±15% × retraso en puesta en marcha +1/+2 trimestres) → impacto en VAN Total
- **Banda de confianza (Caso Pesimista / Base / Optimista)**: sombra ±10% en TTV alrededor de la curva principal de cash-flow
- **Desglose CAPEX Físico vs Digital**: indicador donut/barra segmentada con % en Red Física (BU1) vs Transformación Digital (BU3+BU4), comparativa entre escenarios
- **Alerta automática a Microsoft Teams / correo** si se supera el Budget Cap

### [3.0.0] — H2 2027 (Futuro)
- Modo multi-modelo: VECI_CAPEX + VECI_OPEX en un único widget integrado
- Hasta 5 escenarios simultáneos con nombre libre por el usuario
- Benchmark sectorial de TIR y Payback para turismo & hospitality
- Integración con SAP AI Core para sugerencias automáticas de optimización de inversión

---

[2.1.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/enriquezmou-oss/sac-capex-simulator-widget/releases/tag/v1.0.0
