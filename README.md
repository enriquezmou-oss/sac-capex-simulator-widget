# VECI CAPEX Investment Simulator

**SAP Analytics Cloud Custom Widget — v2.0.0**

Simulador interactivo de inversiones CAPEX para Viajes El Corte Inglés (VECI), conectado al modelo `VECI_CAPEX` de SAP Analytics Cloud. Permite a directivos y controllers ajustar en tiempo real qué inversiones aprobar y ver al instante su impacto en P&L, caja y retorno financiero.

---

## Características v2.0.0

| Funcionalidad | Descripción |
|---|---|
| **Sliders interactivos** | Unidades/sprints y coste unitario por proyecto en tiempo real |
| **Control presupuestario** | Barra verde/ámbar/rojo vs techo aprobado configurable |
| **KPIs ejecutivos** | CAPEX Total, Amortización Mensual, TTV Anual, Payback Medio |
| **VAN / TIR** | Valor Actual Neto y TIR por proyecto y para el portfolio |
| **Semáforo de payback** | Verde/ámbar/rojo por proyecto vs objetivo configurable |
| **Comparador escenarios A vs B** | Guarda un snapshot y compara deltas automáticamente |
| **Gráfica SVG nativa** | CAPEX por proyecto y BU, sin dependencias externas |
| **Exportación CSV** | Métricas, escenarios y parámetros en un solo archivo |
| **Panel de ayuda** | Documentación contextual accesible desde el widget |
| **Versiones & Roadmap** | Historial de cambios y planificación futura integrados |
| **SAP logo integrado** | Branding corporativo en la cabecera del widget |
| **Parámetros configurables** | WACC, payback objetivo y margen neto sobre TTV |

---

## Proyectos incluidos

| ID | Nombre | BU | Vida útil |
|---|---|---|---|
| `PRJ_FLAGSHIP` | Reforma Oficinas Flagship | BU1 Vacacional | 60 meses |
| `PRJ_CORNER_ECI` | Corners Centros El Corte Inglés | BU1 Vacacional | 60 meses |
| `PRJ_MOTOR_WEB` | Motor Reservas Web / App | BU3 Tour Operadores | 36 meses |
| `PRJ_API_XML` | Integración XML Proveedores | BU4 Banco de Camas | 36 meses |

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

---

## Métodos SAC Scripting

```javascript
// Leer datos del widget en SAC Application Builder
var capexTotal = CapexSimulator_1.getTotalCapex();         // → 1400 k€
var units = CapexSimulator_1.getProjectUnits("PRJ_FLAGSHIP"); // → 4
var cost  = CapexSimulator_1.getProjectUnitCost("PRJ_CORNER_ECI"); // → 45 k€
var van   = CapexSimulator_1.getProjectVAN("PRJ_MOTOR_WEB"); // → k€ VAN
var tir   = CapexSimulator_1.getProjectTIR("PRJ_API_XML");   // → 0.22 (22%)
var vanTotal = CapexSimulator_1.getTotalVAN();              // → VAN portfolio k€
var tirMedia = CapexSimulator_1.getWeightedTIR();          // → TIR ponderada
var scenA    = CapexSimulator_1.getScenarioACapex();       // → CAPEX Escenario A
var lastProj = CapexSimulator_1.getLastChangedProjectId(); // → "PRJ_FLAGSHIP"
```

## Eventos SAC

```javascript
// En el panel de eventos del widget SAC:
CapexSimulator_1.onChange = function() {
  // Se dispara al mover cualquier slider
  var total = CapexSimulator_1.getTotalCapex();
  applicationProxy.getDataSource("VECI_CAPEX").setMemberFilter("CAPEX_SIM", [total]);
};

CapexSimulator_1.onSyncToSac = function() {
  // Leer todos los proyectos y escribir al modelo
  var prjs = ["PRJ_FLAGSHIP", "PRJ_CORNER_ECI", "PRJ_MOTOR_WEB", "PRJ_API_XML"];
  prjs.forEach(function(id) {
    var units = CapexSimulator_1.getProjectUnits(id);
    var cost  = CapexSimulator_1.getProjectUnitCost(id);
    // escribir a planning view VECI_CAPEX...
  });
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

## Licencia

MIT — © 2026 SAP EPM Architecture / Viajes El Corte Inglés
