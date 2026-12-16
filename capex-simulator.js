(function () {
  var VERSION = "4.0.3";
  var VERSION_DATE = "Diciembre 2026";
  var SAC_COLORS = ["#1870A4","#107E3E","#C77300","#6C3B8C","#0A6E6E","#BB0000","#395C7B","#5C2D57"];
  var SAC_GRID   = "#E5E8EB";
  var SAC_AXIS   = "#6B7C8D";
  var SAC_ZERO   = "#8A9BB0";
  var SAC_TEXT   = "#1D2D3E";

  /* ── Helpers ─────────────────────────────────────────────────────────────── */
  function fmt(n, d) {
    return n.toLocaleString("es-ES", {
      minimumFractionDigits: d != null ? d : 0,
      maximumFractionDigits: d != null ? d : 0,
    });
  }
  function calcNPV(cfs, r) {
    return cfs.reduce(function (s, cf, t) { return s + cf / Math.pow(1 + r, t); }, 0);
  }
  function calcIRR(cfs) {
    if (cfs[0] >= 0) return NaN;
    var sumPos = cfs.slice(1).reduce(function (a, b) { return a + b; }, 0);
    if (sumPos <= 0) return NaN;
    var lo = -0.9999, hi = 50;
    if (calcNPV(cfs, lo) * calcNPV(cfs, hi) > 0) return NaN;
    for (var i = 0; i < 300; i++) {
      var mid = (lo + hi) / 2;
      var npvMid = calcNPV(cfs, mid);
      if (Math.abs(npvMid) < 0.0001 || (hi - lo) < 1e-7) return mid;
      if (npvMid * calcNPV(cfs, lo) < 0) hi = mid; else lo = mid;
    }
    return (lo + hi) / 2;
  }
  function niceStep(range, maxTicks) {
    var raw = range / (maxTicks || 5);
    var mag = Math.pow(10, Math.floor(Math.log10(raw)));
    var f = raw / mag;
    var step = f < 1.5 ? mag : f < 3.5 ? 2 * mag : f < 7.5 ? 5 * mag : 10 * mag;
    return step || 1;
  }
  function smoothBezier(pts) {
    if (pts.length < 2) return "";
    var d = "M" + pts[0][0].toFixed(2) + "," + pts[0][1].toFixed(2);
    for (var i = 1; i < pts.length; i++) {
      var p0=pts[Math.max(i-2,0)], p1=pts[i-1], p2=pts[i], p3=pts[Math.min(i+1,pts.length-1)];
      var cp1x=p1[0]+(p2[0]-p0[0])/6, cp1y=p1[1]+(p2[1]-p0[1])/6;
      var cp2x=p2[0]-(p3[0]-p1[0])/6, cp2y=p2[1]-(p3[1]-p1[1])/6;
      d += " C"+cp1x.toFixed(2)+","+cp1y.toFixed(2)+" "+cp2x.toFixed(2)+","+cp2y.toFixed(2)+" "+p2[0].toFixed(2)+","+p2[1].toFixed(2);
    }
    return d;
  }
  function randNorm() {
    var u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }
  function lightenColor(hex, amount) {
    var r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
    r = Math.min(255, r + amount); g = Math.min(255, g + amount); b = Math.min(255, b + amount);
    return "#" + ("0"+r.toString(16)).slice(-2) + ("0"+g.toString(16)).slice(-2) + ("0"+b.toString(16)).slice(-2);
  }

  /* ── SAP logo ─────────────────────────────────────────────────────────────── */
  var SAP_LOGO_SVG = '<svg width="54" height="26" viewBox="0 0 54 26" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="SAP">'
    + '<rect width="54" height="26" rx="4" fill="#005BD3"/>'
    + '<text x="27" y="19" text-anchor="middle"'
    + ' font-family="\'Arial Black\',\'Arial Bold\',Arial,Helvetica,sans-serif"'
    + ' font-size="15" font-weight="900" fill="white" letter-spacing="1.5">SAP</text>'
    + '</svg>';

  /* ── Help content ────────────────────────────────────────────────────────── */
  var HELP_CONTENT = '<h3 style="margin:0 0 14px;font-size:16px;color:#0a2e5c;">Ayuda — VECI CAPEX Simulator v' + VERSION + '</h3>'
    + '<div class="help-section"><div class="help-sec-title">1 · Parámetros financieros</div>'
    + '<ul class="help-list"><li><strong>WACC:</strong> tasa de descuento para VAN/TIR.</li>'
    + '<li><strong>Payback objetivo:</strong> umbral en meses para el semáforo de retorno.</li>'
    + '<li><strong>Margen neto:</strong> % del TTV que se convierte en margen neto.</li>'
    + '<li><strong>Budget Cap:</strong> techo presupuestario aprobado en k€.</li></ul></div>'
    + '<div class="help-section"><div class="help-sec-title">2 · Variables de análisis</div>'
    + '<ul class="help-list"><li><strong>Crec. TTV %/año:</strong> crecimiento anual de los ingresos — curvas no lineales.</li>'
    + '<li><strong>Factor riesgo %:</strong> haircut sobre TTV estimado (escenarios conservadores).</li>'
    + '<li><strong>OPEX recurrente %:</strong> gasto operativo anual inducido como % del CAPEX (ej. 15% IT, 4% obra civil). Impacta directamente sobre el EBITDA.</li></ul></div>'
    + '<div class="help-section"><div class="help-sec-title">3 · Rampa de maduración comercial</div>'
    + '<ul class="help-list"><li><strong>Inmediata:</strong> el proyecto genera el 100% del TTV desde el mes 1.</li>'
    + '<li><strong>Estándar (6m):</strong> curva S — crece del 0% al 100% en 6 meses (realista para reformas físicas).</li>'
    + '<li><strong>Gradual (12m):</strong> maduración lenta — adecuada para integraciones IT de alto alcance.</li></ul></div>'
    + '<div class="help-section"><div class="help-sec-title">4 · Escenarios con nombre libre</div>'
    + '<ul class="help-list"><li>Escribe un nombre en el campo de cabecera y pulsa <strong>📌 Guardar</strong> para capturar el estado actual del portfolio.</li>'
    + '<li>Puedes guardar hasta 8 escenarios simultáneos. Haz clic en <strong>✕</strong> en la cabecera de la columna del escenario para eliminarlo.</li>'
    + '<li>Los escenarios aparecen como columnas en la tabla comparativa y el primero guardado aparece como línea discontinua en la curva de caja.</li></ul></div>'
    + '<div class="help-section"><div class="help-sec-title">5 · Gráficas</div>'
    + '<ul class="help-list"><li><strong>Barras CAPEX:</strong> comparativa visual por proyecto y BU.</li>'
    + '<li><strong>Curvas de caja:</strong> flujo acumulado mensual con payback visual, Escenario A en línea discontinua y banda de confianza ±10%.</li>'
    + '<li><strong>Matriz VAN vs TIR:</strong> burbujas de portfolio (tamaño = CAPEX). Línea roja = WACC.</li>'
    + '<li><strong>Donut Físico/Digital:</strong> mix estratégico en tiempo real.</li></ul></div>'
    + '<div class="help-section"><div class="help-sec-title">6 · Resumen Ejecutivo</div>'
    + '<ul class="help-list"><li>Pulsa <strong>Brief</strong> en la cabecera para generar el diagnóstico financiero completo del escenario.</li>'
    + '<li>Copia el texto con un clic para pegarlo en la Story SAC o en el acta del Comité de Inversiones.</li></ul></div>'
    + '<div class="help-section"><div class="help-sec-title">7 · Joule — Asistente IA</div>'
    + '<ul class="help-list">'
    + '<li>Haz clic en el botón <strong>Joule ✦</strong> (esquina superior derecha) para abrir el asistente.</li>'
    + '<li>Configura el modelo en <strong>⚙</strong>. Proveedores compatibles con SAC:<br>'
    + '&nbsp;&nbsp;• <strong>SAP BTP AI Core</strong> — recomendado en entornos corporativos (sin bloqueo CORS)<br>'
    + '&nbsp;&nbsp;• <strong>Google Gemini</strong> — gratuito, funciona desde el navegador (aistudio.google.com/apikey)<br>'
    + '&nbsp;&nbsp;• <strong>Groq</strong> — gratuito, alta velocidad (console.groq.com)<br>'
    + '&nbsp;&nbsp;• <strong>Endpoint personalizado</strong> — cualquier API compatible con OpenAI</li>'
    + '<li><strong>Consultas de análisis:</strong> "¿Cuál es el proyecto con mejor TIR?", "Resumen ejecutivo del portfolio", "¿Qué proyectos superan el payback objetivo?", "ranking por VAN"</li>'
    + '<li><strong>Comandos de escritura:</strong> "crea un proyecto de Tiendas de 400k€", "cambia el WACC a 9%", "desactiva el Motor Web", "guarda este escenario como Plan B", "optimiza la cartera"</li>'
    + '<li>El semáforo (punto junto al campo API Key) indica el estado de la conexión: ⚫ sin config · 🟡 verificando · 🟢 OK · 🔴 error.</li>'
    + '</ul></div>';

  /* ── Changelog ───────────────────────────────────────────────────────────── */
  var CHANGELOG_CONTENT = '<h3 style="margin:0 0 14px;font-size:16px;color:#0a2e5c;">Versiones &amp; Roadmap</h3>'
    + '<div class="cl-version cl-current"><div class="cl-ver-header">'
    + '<span class="cl-badge cl-badge-current">Actual</span>'
    + '<span class="cl-ver-num">v' + VERSION + '</span>'
    + '<span class="cl-ver-date">' + VERSION_DATE + '</span></div>'
    + '<ul class="cl-list">'
    + '<li>&#10003; <strong>Joule AI</strong> — asistente en lenguaje natural integrado (análisis + comandos de escritura)</li>'
    + '<li>&#10003; <strong>SAP BTP AI Core</strong> — proveedor nativo para SAC (OAuth2 client_credentials, sin bloqueo CORS)</li>'
    + '<li>&#10003; Google Gemini y Groq — proveedores gratuitos compatibles con SAC</li>'
    + '<li>&#10003; Semáforo de conexión LLM con verificación automática y manual</li>'
    + '<li>&#10003; Simulación Monte Carlo probabilística (P10/P50/P90, prob. VAN&gt;0)</li>'
    + '<li>&#10003; Análisis de sensibilidad Tornado (top-6 parámetros vs VAN)</li>'
    + '<li>&#10003; Heatmap de riesgo por proyecto (TIR vs Payback)</li>'
    + '<li>&#10003; Gantt interactivo con cronograma de desembolso</li>'
    + '<li>&#10003; Puente P&amp;L — impacto en VECI_FIN_PNL por Unidad de Negocio</li>'
    + '<li>&#10003; Comparador multi-escenario con nombre libre (hasta 8) y tabla de deltas</li>'
    + '<li>&#10003; Semáforo Investment Gateway por proyecto (TIR vs WACC+5pp, Payback vs objetivo)</li>'
    + '<li>&#10003; Resumen Ejecutivo auto-generado con copia al portapapeles</li>'
    + '<li>&#10003; Estudio comparativo de algoritmos de forecasting (8 modelos, ranking MAPE)</li>'
    + '</ul></div>'
    + '<div class="cl-version"><div class="cl-ver-header">'
    + '<span class="cl-ver-num">v2.0.0</span><span class="cl-ver-date">Diciembre 2026</span></div>'
    + '<ul class="cl-list">'
    + '<li>&#10003; KPIs VAN/TIR por proyecto y portfolio</li>'
    + '<li>&#10003; Gráfica barras CAPEX por BU (SVG)</li>'
    + '<li>&#10003; Comparador escenarios A vs B</li>'
    + '<li>&#10003; Exportación CSV, semáforo payback, parámetros WACC/margen/payback</li>'
    + '</ul></div>'
    + '<div style="margin-top:16px;padding-top:14px;border-top:2px solid #0070f2;">'
    + '<div style="font-size:14px;font-weight:700;color:#0a2e5c;margin-bottom:10px;">ROADMAP</div>'
    + '<div class="cl-version"><div class="cl-ver-header">'
    + '<span class="cl-badge cl-badge-planned">Planificado</span>'
    + '<span class="cl-ver-num">v4.1.0</span><span class="cl-ver-date">Q1 2027</span></div>'
    + '<ul class="cl-list">'
    + '<li>&#9711; Writeback directo a VECI_FIN_PNL vía Planning API de SAC</li>'
    + '<li>&#9711; Matriz de sensibilidad 2D: estacionalidad turística x retraso puesta en marcha</li>'
    + '<li>&#9711; Sugerencias automáticas de optimización de cartera via Joule</li>'
    + '</ul></div>'
    + '<div class="cl-version"><div class="cl-ver-header">'
    + '<span class="cl-badge cl-badge-future">Futuro</span>'
    + '<span class="cl-ver-num">v5.0.0</span><span class="cl-ver-date">H2 2027</span></div>'
    + '<ul class="cl-list">'
    + '<li>&#9711; Modo multi-modelo: VECI_CAPEX + VECI_OPEX en un único widget</li>'
    + '<li>&#9711; Integración con Planning API para propuestas de inversión directas</li>'
    + '</ul></div></div>';

  /* ── Template ────────────────────────────────────────────────────────────── */
  var template = document.createElement("template");
  template.innerHTML = `
    <style>
      :host { display:block; position:relative; font-family:'72','Segoe UI',Roboto,Helvetica,Arial,sans-serif; color:#1d2d3e; background:#f5f7fa; box-sizing:border-box; height:100%; overflow-y:auto; padding:16px; }
      * { box-sizing:border-box; }

      /* Header */
      .header-bar { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; background:linear-gradient(135deg,#0a2e5c 0%,#14488a 100%); color:#fff; padding:12px 16px; border-radius:10px; margin-bottom:10px; box-shadow:0 2px 8px rgba(10,46,92,0.15); gap:10px; }
      .header-left { display:flex; align-items:center; gap:12px; }
      .header-title h2 { margin:0; font-size:16px; font-weight:700; }
      .header-title p  { margin:2px 0 0; font-size:11px; color:#bfd8f8; }
      .header-right { display:flex; gap:5px; align-items:center; flex-wrap:wrap; }
      .ver-badge { font-size:10px; font-weight:700; padding:3px 8px; background:rgba(255,255,255,0.15); border-radius:10px; color:#d8ebff; cursor:pointer; border:none; transition:background 0.15s; }
      .ver-badge:hover { background:rgba(255,255,255,0.25); }
      .btn-optimize { font-size:11px; font-weight:700; padding:3px 10px; background:#bb0000; color:#fff; border:none; border-radius:10px; cursor:pointer; margin-left:8px; transition:background 0.15s; display:none; }
      .btn-optimize:hover { background:#990000; }

      /* ── Animaciones ── */
      @keyframes kpiPop { 0%{transform:scale(1)} 40%{transform:scale(1.06)} 100%{transform:scale(1)} }
      .kpi-value { transition:color 0.2s; }
      .kpi-anim  { animation:kpiPop 0.28s ease-out; }
      @keyframes cfDraw { from{stroke-dashoffset:1} to{stroke-dashoffset:0} }
      .cf-draw { stroke-dasharray:1; animation:cfDraw 0.65s cubic-bezier(0.4,0,0.2,1) forwards; }
      .btn { border:none; border-radius:6px; padding:7px 12px; font-size:11px; font-weight:600; cursor:pointer; transition:all 0.15s; }
      .btn-icon { width:32px; height:32px; border-radius:6px; display:flex; align-items:center; justify-content:center; font-size:15px; border:none; cursor:pointer; transition:background 0.15s; background:rgba(255,255,255,0.15); color:#fff; }
      .btn-icon:hover { background:rgba(255,255,255,0.28); }
      .btn-reset  { background:rgba(255,255,255,0.12); color:#fff; border:1px solid rgba(255,255,255,0.25); }
      .btn-reset:hover  { background:rgba(255,255,255,0.22); }
      .btn-sync   { background:#0070f2; color:#fff; box-shadow:0 2px 6px rgba(0,112,242,0.35); }
      .btn-sync:hover   { background:#005ecb; }
      .btn-export { background:rgba(255,255,255,0.08); color:#cce0ff; border:1px solid rgba(255,255,255,0.18); }
      .btn-export:hover { background:rgba(255,255,255,0.18); }
      .btn-brief  { background:rgba(255,200,0,0.18); color:#ffe9a0; border:1px solid rgba(255,200,0,0.3); }
      .btn-brief:hover  { background:rgba(255,200,0,0.28); }

      /* Scenario slots */
      .scen-label { font-size:10px; color:#bfd8f8; font-weight:600; letter-spacing:0.5px; }
      .scen-grp { display:flex; gap:4px; align-items:center; }
      .scen-name-input { width:92px; padding:0 7px; height:26px; border:1.5px solid rgba(255,255,255,0.3); border-radius:5px; background:rgba(255,255,255,0.08); color:#e0eeff; font-size:11px; outline:none; }
      .scen-name-input::placeholder { color:rgba(224,238,255,0.4); }
      .scenario-comment-input { width:110px; padding:0 7px; height:26px; border:1.5px solid rgba(255,255,255,0.22); border-radius:5px; background:rgba(255,255,255,0.05); color:#c8d8ea; font-size:10px; outline:none; font-style:italic; }
      .scenario-comment-input::placeholder { color:rgba(200,216,234,0.35); }
      .btn-slot { min-width:28px; height:28px; border-radius:5px; font-size:11px; font-weight:700; border:1px solid rgba(255,255,255,0.3); background:rgba(255,255,255,0.1); color:#e0eeff; cursor:pointer; transition:all 0.15s; padding:0 9px; }
      .btn-slot:hover { background:rgba(255,255,255,0.22); }
      .scen-del-btn { background:none; border:none; color:#bb0000; font-size:12px; cursor:pointer; padding:0 2px; vertical-align:middle; line-height:1; }
      .scen-edit-btn { background:none; border:none; cursor:pointer; font-size:11px; color:#64748b; padding:0 3px; opacity:0.7; transition:opacity 0.15s; vertical-align:middle; }
      .scen-edit-btn:hover { opacity:1; color:#005BD3; }
      .scen-edit-banner { display:none; background:#eff6ff; border:1px solid #bfdbfe; border-radius:6px; padding:6px 10px; font-size:11px; color:#1e40af; margin-bottom:8px; }

      /* Fin params bar */
      .fin-params-bar { display:flex; gap:11px; align-items:flex-start; flex-wrap:wrap; background:#fff; border:1px solid #d9e0e8; border-radius:8px; padding:8px 14px; margin-bottom:10px; font-size:12px; }
      .fin-params-bar label { display:flex; flex-direction:column; gap:2px; color:#3b4a5c; font-weight:600; white-space:nowrap; }
      .param-row { display:flex; align-items:center; gap:5px; }
      .param-hint { font-size:9.5px; color:#8899aa; font-weight:400; line-height:1.2; max-width:90px; white-space:normal; }
      .param-input { width:60px; padding:3px 7px; border:1px solid #b0bec5; border-radius:5px; font-weight:700; text-align:right; color:#0a2e5c; font-size:12px; }
      .param-input:focus { outline:2px solid #0070f2; border-color:transparent; }
      .param-sep { color:#d9e0e8; font-size:18px; align-self:center; }
      .analysis-badge { background:#e8f2ff; color:#0070f2; font-size:9.5px; font-weight:700; padding:1px 7px; border-radius:8px; white-space:nowrap; align-self:center; }
      .cap-limit-wrap { display:flex; align-items:center; gap:5px; font-size:12px; color:#3b4a5c; font-weight:600; }
      .cap-limit-input { width:70px; padding:2px 7px; border:1.5px solid #0070f2; border-radius:5px; font-weight:700; text-align:right; color:#0a2e5c; font-size:12px; background:#f0f8ff; }

      /* Ramp-up pills */
      .ramp-grp { display:flex; gap:3px; }
      .pill-btn { padding:3px 9px; border-radius:12px; font-size:10.5px; font-weight:700; border:1px solid #c8d5e0; background:#f4f7fa; color:#5b6b7c; cursor:pointer; transition:all 0.15s; }
      .pill-btn.active { background:#0070f2; border-color:#0070f2; color:#fff; box-shadow:0 1px 4px rgba(0,112,242,0.3); }
      .pill-btn:hover:not(.active) { background:#e8f2ff; border-color:#0070f2; color:#0070f2; }

      /* KPI strips */
      .kpi-strip  { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:10px; }
      .kpi-strip-3 { grid-template-columns:repeat(3,1fr); }
      .kpi-card { background:#fff; border:1px solid #d9e0e8; border-radius:8px; padding:11px 13px; border-top:3px solid #0070f2; }
      .kpi-card.teal    { border-top-color:#008282; }
      .kpi-card.navy    { border-top-color:#0a2e5c; }
      .kpi-card.gold    { border-top-color:#d98200; }
      .kpi-card.emerald { border-top-color:#107e3e; }
      .kpi-card.purple  { border-top-color:#6b2d8b; }
      .kpi-card.slate   { border-top-color:#5b6b7c; }
      .kpi-label { font-size:10.5px; text-transform:uppercase; color:#5b6b7c; font-weight:600; margin-bottom:3px; }
      .kpi-value { font-size:19px; font-weight:700; color:#0a2e5c; }
      .kpi-sub   { font-size:10.5px; color:#5b6b7c; margin-top:2px; }
      .kpi-mix   { margin-top:5px; }
      .kpi-mix-bar { width:100%; height:7px; border-radius:4px; overflow:hidden; background:#e9eef3; display:flex; }
      .mix-seg-f { height:100%; background:#14488a; transition:width 0.35s; }
      .mix-seg-d { height:100%; background:#008282; transition:width 0.35s; }
      .mix-labels { display:flex; justify-content:space-between; font-size:9px; color:#8899aa; margin-top:2px; }

      /* Budget cap */
      .budget-cap-box { background:#fff; border:1px solid #d9e0e8; border-radius:8px; padding:11px 14px; margin-bottom:10px; }
      .cap-top { display:flex; justify-content:space-between; align-items:center; margin-bottom:7px; font-size:12px; font-weight:600; }
      .progress-track { width:100%; height:11px; background:#e9eef3; border-radius:6px; overflow:hidden; }
      .progress-fill  { height:100%; width:0%; background:#107e3e; transition:width 0.25s, background 0.25s; }
      .progress-fill.warn { background:#d98200; }
      .progress-fill.over { background:#bb0000; }

      /* Chart sections */
      .chart-section  { background:#fff; border:1px solid #E5E8EB; border-radius:8px; padding:14px 16px; margin-bottom:10px; box-shadow:0 1px 4px rgba(0,0,0,0.06); }
      .chart-header   { display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; }
      .chart-title    { font-size:12px; font-weight:700; color:#1D2D3E; letter-spacing:0.01em; }
      .chart-legend   { display:flex; flex-wrap:wrap; gap:14px; margin-top:7px; padding-top:7px; border-top:1px solid #eef2f6; }
      .legend-item    { display:flex; align-items:center; gap:6px; font-size:11px; color:#3b4a5c; }
      .legend-swatch  { width:22px; height:3px; border-radius:2px; flex-shrink:0; }
      .legend-dash    { width:22px; height:0; border-top:2px dashed #aaa; flex-shrink:0; }
      .legend-item    { cursor:pointer; border-radius:4px; padding:2px 4px; transition:background 0.12s; }
      .legend-item:hover { background:#f0f4f8; }
      .legend-del-proj { background:none; border:none; color:#bb0000; cursor:pointer; font-size:11px; padding:0 1px; margin-left:3px; opacity:0.6; }
      .legend-del-proj:hover { opacity:1; }

      /* Chart compact sizing */
      #capexChart, #cfChart, #portfolioChart { max-width:700px; display:block; }

      /* Projection panel */
      .proj-panel { background:#f8fafc; border:1px solid #d9e0e8; border-radius:7px; padding:8px 12px; margin-top:7px; }
      .proj-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:4px; }
      .proj-title { font-size:11px; font-weight:700; color:#3b4a5c; letter-spacing:0.1px; }
      .btn-add-proj { font-size:10.5px; font-weight:600; background:#e8f2ff; color:#0070f2; border:1px solid #c5dcff; border-radius:5px; padding:3px 9px; cursor:pointer; transition:background 0.15s; }
      .btn-add-proj:hover { background:#d0e8ff; }
      .btn-add-proj:disabled { opacity:0.4; cursor:not-allowed; }
      .proj-form { background:#fff; border:1px solid #d9e0e8; border-radius:6px; padding:9px 11px; margin-top:6px; display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
      .proj-form-row { display:flex; align-items:center; gap:5px; flex-wrap:wrap; }
      .proj-name-input { padding:4px 8px; border:1px solid #c0cdd8; border-radius:5px; font-size:11px; width:160px; }
      .proj-name-input:focus { outline:2px solid #0070f2; border-color:transparent; }
      .proj-adj-label { font-size:10.5px; color:#5b6b7c; font-weight:600; white-space:nowrap; }
      .proj-ttv-slider { width:80px; cursor:pointer; }
      .proj-ttv-val { font-size:11px; font-weight:700; color:#0a2e5c; min-width:36px; }
      .proj-colors { display:flex; gap:4px; align-items:center; }
      .col-btn { width:18px; height:18px; border-radius:4px; border:2px solid transparent; cursor:pointer; transition:all 0.12s; }
      .col-btn.active { border-color:#0a2e5c; transform:scale(1.2); }
      .btn-proj-confirm { font-size:10.5px; font-weight:700; background:#0070f2; color:#fff; border:none; border-radius:5px; padding:4px 10px; cursor:pointer; }
      .btn-proj-confirm:hover { background:#005ecb; }
      .btn-proj-cancel { font-size:10.5px; font-weight:600; background:#f0f4f8; color:#5b6b7c; border:1px solid #d9e0e8; border-radius:5px; padding:4px 9px; cursor:pointer; }
      .btn-proj-cancel:hover { background:#e8edf3; }
      .proj-list { display:flex; flex-direction:column; gap:3px; }
      .proj-pill { display:flex; align-items:center; gap:7px; padding:4px 8px; background:#fff; border:1px solid #d9e0e8; border-radius:5px; }
      .proj-pill-swatch { width:12px; height:12px; border-radius:3px; flex-shrink:0; }
      .proj-pill-name { flex:1; font-size:10.5px; font-weight:600; color:#3b4a5c; }
      .proj-pill-adj { font-size:10px; color:#8899aa; }
      .btn-del-proj { background:none; border:none; color:#bb0000; cursor:pointer; font-size:13px; padding:0 2px; opacity:0.55; transition:opacity 0.1s; }
      .btn-del-proj:hover { opacity:1; }

      /* Gateway badge */
      .gateway-badge { font-size:10.5px; font-weight:700; text-align:center; padding:5px 11px; border-radius:5px; margin-top:6px; letter-spacing:0.2px; }
      .gate-ok   { background:#d4f7e4; color:#107e3e; border:1px solid rgba(16,126,62,0.25); }
      .gate-warn { background:#fff8e6; color:#956a00; border:1px solid rgba(213,163,0,0.3); }
      .gate-fail { background:#fde8e8; color:#bb0000; border:1px solid rgba(187,0,0,0.2); }
      .gate-neutral { background:#f0f4f8; color:#8899aa; }

      /* Scenario panel */
      .scenario-panel  { background:#fff; border:1px solid #d9e0e8; border-radius:8px; padding:12px 14px; margin-bottom:10px; }
      .scenario-header { font-size:12.5px; font-weight:700; color:#0a2e5c; margin-bottom:9px; }
      .scenario-table  { width:100%; border-collapse:collapse; font-size:11.5px; }
      .scenario-table th { background:#f0f4f8; color:#3b4a5c; font-weight:700; text-align:left; padding:6px 9px; border-bottom:2px solid #d9e0e8; }
      .scenario-table td { padding:5px 9px; border-bottom:1px solid #eef2f6; }
      .scenario-table tr:last-child td { border-bottom:none; }
      .metric-label { font-weight:600; color:#3b4a5c; }
      .delta-pos  { color:#107e3e; font-weight:700; }
      .delta-neg  { color:#bb0000; font-weight:700; }

      /* P&L Bridge */
      .pl-bridge { background:#fff; border:1px solid #d9e0e8; border-radius:8px; padding:12px 14px; margin-bottom:10px; }
      .pl-bridge-title { font-size:12px; font-weight:700; color:#0a2e5c; margin-bottom:9px; display:flex; justify-content:space-between; align-items:center; }
      .pl-bridge-sub { font-size:10.5px; color:#5b6b7c; font-weight:400; }
      .pl-table { width:100%; border-collapse:collapse; font-size:11.5px; }
      .pl-table th { background:#f0f4f8; color:#3b4a5c; font-weight:700; padding:6px 9px; border-bottom:2px solid #d9e0e8; text-align:right; }
      .pl-table th:first-child { text-align:left; }
      .pl-table td { padding:5px 9px; border-bottom:1px solid #eef2f6; text-align:right; }
      .pl-table td:first-child { text-align:left; font-weight:600; color:#3b4a5c; }
      .pl-table tr:last-child td { border-bottom:none; font-weight:700; color:#0a2e5c; background:#f8fafc; }
      .pl-dest { font-size:9px; color:#8899aa; display:block; }

      /* Projects grid */
      .projects-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:12px; margin-bottom:10px; }
      @media (max-width:850px) {
        .kpi-strip  { grid-template-columns:repeat(2,1fr); }
        .kpi-strip-3 { grid-template-columns:repeat(2,1fr); }
        .projects-grid { grid-template-columns:1fr; }
      }
      .prj-card { background:#fff; border:1px solid #d9e0e8; border-radius:9px; padding:13px 14px; transition:box-shadow 0.15s, border-color 0.15s; }
      .prj-card:hover { border-color:#0070f2; box-shadow:0 3px 10px rgba(0,112,242,0.08); }
      .prj-head { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:9px; border-bottom:1px solid #eef2f6; padding-bottom:7px; }
      .prj-title { font-size:13.5px; font-weight:700; color:#0a2e5c; }
      .prj-code  { font-size:10.5px; color:#5b6b7c; margin-top:2px; }
      .bu-badge  { background:#e8f2ff; color:#0070f2; font-size:10.5px; font-weight:700; padding:3px 7px; border-radius:12px; white-space:nowrap; }
      .slider-row { margin-bottom:9px; }
      .slider-label { display:flex; justify-content:space-between; font-size:11.5px; margin-bottom:3px; color:#222b35; }
      .slider-label strong { color:#0070f2; }
      input[type="range"] { width:100%; accent-color:#0070f2; cursor:pointer; }
      .prj-metrics { display:grid; grid-template-columns:repeat(5,1fr); gap:5px; background:#f8fafc; padding:7px 9px; border-radius:6px; margin-top:7px; text-align:center; }
      .m-lbl { font-size:9.5px; color:#5b6b7c; text-transform:uppercase; }
      .m-val { font-size:12px; font-weight:700; color:#0a2e5c; margin-top:1px; }
      .pb-ok   { color:#107e3e; }
      .pb-warn { color:#d98200; }
      .pb-over { color:#bb0000; }

      /* Overlay panels */
      .overlay-panel { display:none; position:absolute; top:0; left:0; right:0; bottom:0; background:rgba(10,46,92,0.55); z-index:100; align-items:flex-start; justify-content:flex-end; padding:16px; }
      .overlay-panel.active { display:flex; }
      .panel-box { background:#fff; border-radius:10px; box-shadow:0 8px 32px rgba(0,0,0,0.25); width:480px; max-width:100%; max-height:calc(100% - 0px); overflow-y:auto; padding:20px 22px; position:relative; }
      .panel-close { position:absolute; top:12px; right:14px; background:none; border:none; font-size:20px; cursor:pointer; color:#5b6b7c; line-height:1; }
      .panel-close:hover { color:#0a2e5c; }
      .help-section { margin-bottom:14px; }
      .help-sec-title { font-size:13px; font-weight:700; color:#0070f2; margin-bottom:6px; }
      .help-list { margin:0; padding-left:18px; font-size:12px; color:#3b4a5c; }
      .help-list li { margin-bottom:4px; }

      /* Brief panel */
      .brief-box { background:#fafbfc; border:1px solid #d9e0e8; border-radius:8px; padding:14px 16px; font-size:12.5px; color:#1d2d3e; line-height:1.65; white-space:pre-wrap; word-break:break-word; font-family:'72','Segoe UI',sans-serif; }
      .btn-copy { margin-top:12px; background:#0070f2; color:#fff; border:none; border-radius:6px; padding:8px 16px; font-size:12px; font-weight:700; cursor:pointer; }
      .btn-copy:hover { background:#005ecb; }

      /* Changelog */
      .cl-version { margin-bottom:14px; padding-bottom:14px; border-bottom:1px solid #eef2f6; }
      .cl-version:last-child { border-bottom:none; }
      .cl-ver-header { display:flex; align-items:center; gap:8px; margin-bottom:7px; }
      .cl-ver-num  { font-size:15px; font-weight:700; color:#0a2e5c; }
      .cl-ver-date { font-size:12px; color:#5b6b7c; }
      .cl-badge { font-size:10px; font-weight:700; padding:2px 8px; border-radius:10px; }
      .cl-badge-current { background:#d4f7e4; color:#107e3e; }
      .cl-badge-planned { background:#e8f2ff; color:#0070f2; }
      .cl-badge-future  { background:#f3e8ff; color:#6b2d8b; }
      .cl-list { margin:0; padding-left:16px; font-size:12px; color:#3b4a5c; }
      .cl-list li { margin-bottom:3px; }
      .cl-current { background:#f8fafc; border-radius:8px; padding:12px 14px; }

      /* ── Theme switcher ── */
      .theme-switcher { display:flex; gap:3px; align-items:center; margin-left:4px; }
      .theme-btn { width:20px; height:20px; border-radius:50%; border:2px solid rgba(255,255,255,0.3); cursor:pointer; transition:all 0.15s; padding:0; }
      .theme-btn.active { border-color:#fff; transform:scale(1.25); }
      .theme-btn:hover:not(.active) { border-color:rgba(255,255,255,0.7); transform:scale(1.1); }

      /* ── Chart expand button ── */
      .btn-expand { background:none; border:1px solid #d0dae5; color:#5b6b7c; font-size:13px; padding:2px 7px; border-radius:5px; cursor:pointer; transition:all 0.12s; margin-left:6px; }
      .btn-expand:hover { background:#e8f2ff; border-color:#0070f2; color:#0070f2; }

      /* ── CF chart controls ── */
      .cf-ctrl-row { display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:8px; }
      .range-pills { display:flex; gap:3px; }
      .range-pill { padding:2px 9px; border-radius:10px; font-size:10.5px; font-weight:600; border:1px solid #c8d5e0; background:#f4f7fa; color:#5b6b7c; cursor:pointer; transition:all 0.13s; }
      .range-pill.active { background:#0070f2; border-color:#0070f2; color:#fff; }
      .range-pill:hover:not(.active) { background:#e8f2ff; border-color:#0070f2; color:#0070f2; }
      .curve-toggle { padding:2px 9px; border-radius:10px; font-size:10.5px; font-weight:600; border:1px solid #c8d5e0; background:#f4f7fa; color:#5b6b7c; cursor:pointer; transition:all 0.13s; }
      .curve-toggle.active { background:#1e293b; border-color:#1e293b; color:#fff; }
      .curve-toggle:hover:not(.active) { background:#f0f4f8; }

      /* ── Heatmap ── */
      .heatmap-section { background:#fff; border:1px solid #E5E8EB; border-radius:8px; padding:12px 14px; margin-bottom:10px; box-shadow:0 1px 4px rgba(0,0,0,0.06); }
      .heatmap-title { font-size:12px; font-weight:700; color:#0a2e5c; margin-bottom:9px; }
      .heatmap-grid { display:grid; grid-template-columns:70px repeat(3,1fr); gap:4px; font-size:11px; }
      .hm-cell { padding:7px 6px; border-radius:5px; text-align:center; font-weight:700; font-size:11px; transition:opacity 0.15s; }
      .hm-label { background:none; color:#5b6b7c; font-weight:600; display:flex; align-items:center; justify-content:flex-end; padding-right:8px; font-size:10.5px; }
      .hm-header { background:#f0f4f8; color:#3b4a5c; font-weight:700; border-radius:5px; padding:5px; text-align:center; font-size:10.5px; }

      /* ── Chart modal ── */
      .chart-modal { position:absolute; top:0; left:0; right:0; bottom:0; background:rgba(5,15,30,0.82); z-index:200; display:flex; align-items:center; justify-content:center; padding:12px; }
      .chart-modal-box { background:#fff; border-radius:10px; box-shadow:0 12px 48px rgba(0,0,0,0.4); width:100%; max-height:100%; overflow:auto; padding:16px; }
      .chart-modal-hdr { display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; }
      .chart-modal-title { font-size:14px; font-weight:700; color:#0a2e5c; }
      .chart-modal-close { background:#f0f4f8; border:1px solid #d9e0e8; color:#5b6b7c; font-size:12px; border-radius:6px; padding:5px 12px; cursor:pointer; font-weight:600; }
      .chart-modal-close:hover { background:#e8f2ff; color:#0070f2; }

      /* ── Scenario toggle (active/inactive) ── */
      .scen-vis-btn { background:none; border:none; font-size:13px; cursor:pointer; padding:0 2px; vertical-align:middle; opacity:0.9; }
      .scen-vis-btn.inactive { opacity:0.3; }

      /* ── Scenario cards (v3.4.0) ── */
      .prj-clone-btn { background:none; border:1px solid #cbd5e1; border-radius:6px; color:#64748b; font-size:11px; cursor:pointer; padding:1px 6px; transition:all 0.12s; margin-left:4px; }
      .prj-clone-btn:hover { border-color:#005BD3; color:#005BD3; }
      .scen-card { background:#fff; border:1px solid #e2e8f0; border-radius:10px; padding:10px 12px; margin-bottom:8px; transition:box-shadow 0.15s; }
      .scen-card:hover { box-shadow:0 2px 8px rgba(0,91,211,0.1); }
      .scen-card-editing { border-color:#005BD3; box-shadow:0 0 0 2px rgba(0,91,211,0.15); }
      .scen-card-top { display:flex; align-items:center; gap:7px; margin-bottom:6px; }
      .scen-card-dot { width:10px; height:10px; border-radius:50%; flex-shrink:0; }
      .scen-card-name { font-weight:600; font-size:11.5px; color:#1e3a5f; flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .scen-card-actions { display:flex; gap:3px; align-items:center; flex-shrink:0; }
      .scen-act-btn { padding:1px 7px; font-size:10px; border-radius:8px; border:1px solid #e2e8f0; background:#f8fafc; color:#64748b; cursor:pointer; transition:all 0.12s; white-space:nowrap; }
      .scen-act-btn:hover { border-color:#005BD3; color:#005BD3; }
      .scen-btn-load { background:#005BD3; color:#fff; border-color:#005BD3; font-weight:600; }
      .scen-btn-load:hover { background:#0047aa; color:#fff; }
      .scen-btn-base { background:#f0fdf4; color:#16a34a; border-color:#bbf7d0; }
      .scen-btn-base:hover { background:#dcfce7; }
      .scen-baseline-badge { background:#16a34a; color:#fff; font-size:9px; border-radius:4px; padding:0 4px; margin-right:3px; }
      .scen-card-kpis { display:grid; grid-template-columns:repeat(4,1fr); gap:4px; margin-bottom:4px; }
      .scen-kpi-cell { text-align:center; background:#f8fafc; border-radius:6px; padding:4px 2px; }
      .scen-kpi-lbl { display:block; font-size:9px; color:#94a3b8; }
      .scen-kpi-num { display:block; font-size:12px; font-weight:700; color:#1e3a5f; }
      .scen-delta { font-size:10px; font-weight:600; }
      .scen-card-comment { font-size:10px; color:#64748b; font-style:italic; margin-top:4px; }
      .scen-card-meta { font-size:9px; color:#cbd5e1; margin-top:3px; }

      /* ── Dark theme ── */
      :host([data-theme="dark"]) { background:#0f172a; color:#e2e8f0; }
      :host([data-theme="dark"]) .header-bar { background:linear-gradient(135deg,#0f172a 0%,#1a2744 100%); box-shadow:0 2px 8px rgba(0,0,0,0.5); }
      :host([data-theme="dark"]) .fin-params-bar { background:#1e293b; border-color:#334155; }
      :host([data-theme="dark"]) .fin-params-bar label { color:#94a3b8; }
      :host([data-theme="dark"]) .param-input { background:#0f172a; border-color:#334155; color:#e2e8f0; }
      :host([data-theme="dark"]) .param-hint { color:#64748b; }
      :host([data-theme="dark"]) .param-sep { color:#334155; }
      :host([data-theme="dark"]) .kpi-card { background:#1e293b; border-color:#334155; }
      :host([data-theme="dark"]) .kpi-value { color:#e2e8f0; }
      :host([data-theme="dark"]) .kpi-label { color:#64748b; }
      :host([data-theme="dark"]) .kpi-sub   { color:#64748b; }
      :host([data-theme="dark"]) .chart-section { background:#1e293b; border-color:#334155; }
      :host([data-theme="dark"]) .chart-title { color:#94a3b8; }
      :host([data-theme="dark"]) .scenario-panel { background:#1e293b; border-color:#334155; }
      :host([data-theme="dark"]) .scenario-header { color:#94a3b8; }
      :host([data-theme="dark"]) .scenario-table th { background:#0f172a; color:#94a3b8; border-bottom-color:#334155; }
      :host([data-theme="dark"]) .scenario-table td { border-bottom-color:#334155; color:#cbd5e1; }
      :host([data-theme="dark"]) .metric-label { color:#94a3b8; }
      :host([data-theme="dark"]) .pl-bridge { background:#1e293b; border-color:#334155; }
      :host([data-theme="dark"]) .pl-bridge-title { color:#94a3b8; }
      :host([data-theme="dark"]) .budget-cap-box { background:#1e293b; border-color:#334155; }
      :host([data-theme="dark"]) .pill-btn { background:#0f172a; border-color:#334155; color:#94a3b8; }
      :host([data-theme="dark"]) .pill-btn.active { background:#0070f2; color:#fff; }
      :host([data-theme="dark"]) .range-pill { background:#0f172a; border-color:#334155; color:#94a3b8; }
      :host([data-theme="dark"]) .range-pill.active { background:#0070f2; color:#fff; }
      :host([data-theme="dark"]) .curve-toggle { background:#0f172a; border-color:#334155; color:#94a3b8; }
      :host([data-theme="dark"]) .curve-toggle.active { background:#e2e8f0; color:#0f172a; }
      :host([data-theme="dark"]) .proj-panel { background:#0f172a; border-color:#334155; }
      :host([data-theme="dark"]) .prj-card { background:#1e293b; border-color:#334155; }
      :host([data-theme="dark"]) .prj-card:hover { border-color:#0070f2; }
      :host([data-theme="dark"]) .prj-title { color:#e2e8f0; }
      :host([data-theme="dark"]) .prj-code { color:#64748b; }
      :host([data-theme="dark"]) .prj-head { border-bottom-color:#334155; }
      :host([data-theme="dark"]) .prj-metrics { background:#0f172a; }
      :host([data-theme="dark"]) .m-val { color:#e2e8f0; }
      :host([data-theme="dark"]) .slider-label { color:#94a3b8; }
      :host([data-theme="dark"]) .heatmap-section { background:#1e293b; border-color:#334155; }
      :host([data-theme="dark"]) .heatmap-title { color:#94a3b8; }
      :host([data-theme="dark"]) .hm-header { background:#0f172a; color:#94a3b8; }
      :host([data-theme="dark"]) .hm-label { color:#64748b; }
      :host([data-theme="dark"]) .btn-expand { border-color:#334155; color:#94a3b8; }
      :host([data-theme="dark"]) .btn-expand:hover { background:#1e293b; }
      :host([data-theme="dark"]) .chart-modal-box { background:#1e293b; }
      :host([data-theme="dark"]) .chart-modal-title { color:#e2e8f0; }
      :host([data-theme="dark"]) .chart-modal-close { background:#0f172a; border-color:#334155; color:#94a3b8; }
      :host([data-theme="dark"]) .progress-track { background:#0f172a; }
      :host([data-theme="dark"]) .cap-limit-input { background:#0f172a; border-color:#334155; color:#e2e8f0; }

      /* ── VECI Corporate theme ── */
      :host([data-theme="veci"]) { background:#f0faf4; }
      :host([data-theme="veci"]) .header-bar { background:linear-gradient(135deg,#006837 0%,#107e3e 100%); }
      :host([data-theme="veci"]) .kpi-value { color:#006837; }
      :host([data-theme="veci"]) .chart-title { color:#006837; }
      :host([data-theme="veci"]) .scenario-header { color:#006837; }
      :host([data-theme="veci"]) .delta-pos { color:#107e3e; }
      :host([data-theme="veci"]) .btn-sync { background:#107e3e; }
      :host([data-theme="veci"]) .pill-btn.active { background:#107e3e; border-color:#107e3e; }
      :host([data-theme="veci"]) .range-pill.active { background:#107e3e; border-color:#107e3e; }
      .cf-time-controls { margin-bottom:6px; padding:8px 10px; background:#f8fafc; border-radius:8px; border:1px solid #e2e8f0; }
      .cf-presets { display:flex; gap:4px; margin-bottom:6px; flex-wrap:wrap; align-items:center; }
      .cf-preset-btn { padding:2px 9px; border-radius:10px; border:1px solid #cbd5e1; background:#fff; color:#64748b; font-size:10px; cursor:pointer; transition:all 0.15s; }
      .cf-preset-btn:hover, .cf-preset-btn.cf-preset-active { background:#005BD3; color:#fff; border-color:#005BD3; }
      .cf-gran-row { display:flex; align-items:center; gap:6px; margin-bottom:8px; }
      .cf-gran-label { font-size:10px; color:#94a3b8; font-weight:500; }
      .cf-gran-btn { padding:2px 8px; border-radius:8px; border:1px solid #cbd5e1; background:#fff; color:#64748b; font-size:10px; cursor:pointer; transition:all 0.15s; }
      .cf-gran-btn:hover, .cf-gran-btn.cf-gran-active { background:#0f172a; color:#fff; border-color:#0f172a; }
      .cf-range-display { margin-left:auto; font-size:10px; font-weight:600; color:#005BD3; min-width:80px; text-align:right; }
      .cf-slider-wrap { padding:0 4px; }
      .cf-slider-track { position:relative; height:6px; background:#e2e8f0; border-radius:3px; margin:8px 0 4px; }
      .cf-slider-fill { position:absolute; height:100%; background:#005BD3; border-radius:3px; }
      .cf-slider-handle { position:absolute; width:14px; height:14px; background:#fff; border:2px solid #005BD3; border-radius:50%; top:50%; transform:translate(-50%,-50%); cursor:ew-resize; transition:box-shadow 0.1s; box-shadow:0 1px 3px rgba(0,0,0,0.15); }
      .cf-slider-handle:hover, .cf-slider-handle:focus { box-shadow:0 0 0 3px rgba(0,91,211,0.2); outline:none; }
      .cf-slider-ticks { display:flex; justify-content:space-between; font-size:9px; color:#94a3b8; padding:0 0 2px; }
      :host([data-theme="veci"]) .param-input:focus { outline-color:#107e3e; }
      :host([data-theme="veci"]) .analysis-badge { background:#d4f7e4; color:#107e3e; }
      :host([data-theme="veci"]) .heatmap-section { background:#fff; border-color:#b8d8c0; }
      :host([data-theme="veci"]) .heatmap-title { color:#006837; }

      /* Toast */
      .toast { position:absolute; bottom:16px; right:16px; background:#0a2e5c; color:#fff; padding:9px 15px; border-radius:6px; font-size:12px; opacity:0; pointer-events:none; transition:opacity 0.25s; box-shadow:0 4px 12px rgba(0,0,0,0.2); z-index:200; }
      .toast.show { opacity:1; }

      /* ── v2.5.0 Go/No-Go toggle ── */
      .go-row { display:flex; align-items:center; justify-content:space-between; margin-bottom:4px; }
      .go-label { font-size:11px; font-weight:600; color:#5b6b7c; letter-spacing:.4px; }
      .go-toggle { position:relative; display:inline-block; width:36px; height:20px; flex-shrink:0; }
      .go-toggle input { opacity:0; width:0; height:0; position:absolute; }
      .go-slider { position:absolute; cursor:pointer; top:0; left:0; right:0; bottom:0; background:#ccc; border-radius:20px; transition:.2s; }
      .go-slider:before { position:absolute; content:""; height:14px; width:14px; left:3px; bottom:3px; background:#fff; border-radius:50%; transition:.2s; }
      .go-toggle input:checked + .go-slider { background:#107e3e; }
      .go-toggle input:checked + .go-slider:before { transform:translateX(16px); }
      .prj-card.prj-disabled { opacity:.45; filter:grayscale(.6); }
      .prj-disabled .gateway-badge { background:#e0e0e0 !important; color:#9e9e9e !important; }

      /* ── v2.5.0 Financing + Schedule controls ── */
      .financing-row { display:flex; align-items:center; gap:10px; margin:5px 0; font-size:11.5px; }
      .financing-row label { display:flex; align-items:center; gap:4px; cursor:pointer; }
      .financing-row input[type="radio"] { margin:0; }
      .proj-schedule { display:flex; align-items:center; gap:8px; margin:4px 0; font-size:11.5px; color:#5b6b7c; }
      .proj-schedule select { font-size:11px; padding:2px 4px; border:1px solid #c5cdd6; border-radius:4px; background:#fff; }

      /* ── v2.5.0 New Project form ── */
      .btn-new-project { margin:10px 0 0 0; padding:7px 16px; background:#14488a; color:#fff; border:none; border-radius:6px; font-size:12.5px; font-weight:600; cursor:pointer; letter-spacing:.3px; }
      .btn-new-project:hover { background:#0d3570; }
      .new-project-form { display:none; background:#f4f7fb; border:1px solid #c5cdd6; border-radius:8px; padding:14px; margin-top:8px; }
      .np-row { display:flex; flex-wrap:wrap; gap:8px; align-items:flex-end; }
      .np-field { display:flex; flex-direction:column; gap:3px; font-size:11.5px; color:#3d4f61; }
      .np-field input, .np-field select { font-size:12px; padding:4px 7px; border:1px solid #c5cdd6; border-radius:4px; background:#fff; width:110px; }
      .np-field.wide input { width:160px; }
      .btn-np-confirm { padding:6px 14px; background:#107e3e; color:#fff; border:none; border-radius:5px; font-size:12px; font-weight:600; cursor:pointer; }
      .btn-np-cancel  { padding:6px 10px; background:#e53935; color:#fff; border:none; border-radius:5px; font-size:12px; cursor:pointer; }

      /* ── v2.5.0 Escudo Fiscal ── */
      .tax-shield-wrap { display:flex; align-items:center; gap:5px; padding:0 4px; font-size:11.5px; color:#3d4f61; }
      .tax-shield-wrap input[type="checkbox"] { margin:0; cursor:pointer; }

      /* ── v2.5.0 Ranking section ── */
      .ranking-section { background:#fff; border:1px solid #E5E8EB; border-radius:10px; padding:14px 16px; margin:10px 0; box-shadow:0 1px 4px rgba(0,0,0,0.06); }
      .ranking-title { font-size:13px; font-weight:700; color:#0a2e5c; margin-bottom:10px; }
      :host([data-theme="dark"]) .ranking-section { background:#1a2535; border-color:#2d3f56; }
      :host([data-theme="dark"]) .ranking-title { color:#e2eaf4; }
      :host([data-theme="veci"]) .ranking-section { background:#f9fdf9; border-color:#b8d8c0; }
      :host([data-theme="veci"]) .ranking-title { color:#006837; }

      /* ── v2.5.0 Tornado section ── */
      .tornado-section { background:#fff; border:1px solid #E5E8EB; border-radius:10px; padding:14px 16px; margin:10px 0; box-shadow:0 1px 4px rgba(0,0,0,0.06); }
      .tornado-title { font-size:13px; font-weight:700; color:#0a2e5c; margin-bottom:10px; }
      :host([data-theme="dark"]) .tornado-section { background:#1a2535; border-color:#2d3f56; }
      :host([data-theme="dark"]) .tornado-title { color:#e2eaf4; }
      :host([data-theme="veci"]) .tornado-section { background:#f9fdf9; border-color:#b8d8c0; }
      :host([data-theme="veci"]) .tornado-title { color:#006837; }

      /* ── v2.5.0 Monte Carlo section ── */
      .montecarlo-section { background:#fff; border:1px solid #E5E8EB; border-radius:10px; padding:14px 16px; margin:10px 0; box-shadow:0 1px 4px rgba(0,0,0,0.06); }
      .montecarlo-title { font-size:13px; font-weight:700; color:#0a2e5c; margin-bottom:10px; }
      .btn-mc-run { padding:7px 16px; background:#14488a; color:#fff; border:none; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer; margin-bottom:10px; }
      .btn-mc-run:hover { background:#0d3570; }
      .mc-percentiles { display:flex; gap:18px; font-size:12px; color:#3d4f61; margin-top:8px; flex-wrap:wrap; }
      .mc-percentiles span { font-weight:600; }
      :host([data-theme="dark"]) .montecarlo-section { background:#1a2535; border-color:#2d3f56; }
      :host([data-theme="dark"]) .montecarlo-title { color:#e2eaf4; }
      :host([data-theme="veci"]) .montecarlo-section { background:#f9fdf9; border-color:#b8d8c0; }
      :host([data-theme="veci"]) .montecarlo-title { color:#006837; }

      /* ── v2.5.0 Gantt section ── */
      .gantt-section { background:#fff; border:1px solid #E5E8EB; border-radius:10px; padding:14px 16px; margin:10px 0; box-shadow:0 1px 4px rgba(0,0,0,0.06); }
      .gantt-title { font-size:13px; font-weight:700; color:#0a2e5c; margin-bottom:10px; }
      :host([data-theme="dark"]) .gantt-section { background:#1a2535; border-color:#2d3f56; }
      :host([data-theme="dark"]) .gantt-title { color:#e2eaf4; }
      :host([data-theme="veci"]) .gantt-section { background:#f9fdf9; border-color:#b8d8c0; }
      :host([data-theme="veci"]) .gantt-title { color:#006837; }

      /* ── v2.7.0 Help buttons + tooltips ── */
      .help-btn { width:18px; height:18px; border-radius:50%; border:1.5px solid #9aaabb; background:transparent; color:#6b7c8d; font-size:9px; font-weight:700; cursor:pointer; padding:0; line-height:1; display:inline-flex; align-items:center; justify-content:center; margin-left:6px; vertical-align:middle; transition:all 0.15s; }
      .help-btn:hover { background:#0070f2; border-color:#0070f2; color:#fff; }
      .help-tooltip { position:absolute; z-index:300; background:#1a2535; color:#e2eaf4; font-size:11px; line-height:1.5; padding:9px 12px; border-radius:7px; max-width:280px; box-shadow:0 4px 16px rgba(0,0,0,0.3); pointer-events:none; opacity:0; transition:opacity 0.18s; }
      .help-tooltip.visible { opacity:1; }
      :host([data-theme="dark"]) .help-btn { border-color:#4a5f74; color:#8899aa; }

      /* ── v2.7.0 Forecast selector ── */
      .forecast-row { display:flex; align-items:center; gap:8px; margin-top:6px; flex-wrap:wrap; }
      .forecast-label { font-size:11px; color:#5b6b7c; font-weight:600; }
      .forecast-select { font-size:11px; padding:3px 7px; border:1px solid #c5cdd6; border-radius:5px; background:#fff; color:#1d2d3e; cursor:pointer; height:26px; }
      .mape-badge { font-size:10px; padding:2px 7px; background:#e8f2ff; color:#14488a; border-radius:10px; font-weight:700; }
      :host([data-theme="dark"]) .forecast-select { background:#1a2535; color:#e2eaf4; border-color:#2d3f56; }
      :host([data-theme="dark"]) .mape-badge { background:#0d1f33; color:#7db8f7; }

      /* ── v2.7.0 MC profile pills ── */
      .mc-profile-row { display:flex; align-items:center; gap:6px; margin-bottom:10px; }
      .mc-profile-pill { padding:4px 12px; border:1.5px solid #c5cdd6; border-radius:12px; background:transparent; font-size:11px; color:#5b6b7c; cursor:pointer; transition:all 0.15s; }
      .mc-profile-pill.active { background:#14488a; border-color:#14488a; color:#fff; }
      .mc-profile-pill[data-profile="pesimista"].active { background:#bb0000; border-color:#bb0000; }
      .mc-profile-pill[data-profile="optimista"].active { background:#107e3e; border-color:#107e3e; }
      .mc-iter-row { display:flex; align-items:center; gap:8px; margin-bottom:10px; font-size:11px; color:#5b6b7c; }
      .mc-iter-input { width:70px; padding:3px 7px; border:1px solid #c5cdd6; border-radius:5px; font-size:11px; }
      .mc-kpi-chips { display:flex; gap:10px; flex-wrap:wrap; margin-top:8px; }
      .mc-kpi-chip { padding:5px 12px; border-radius:8px; font-size:11px; font-weight:700; }
      .mc-kpi-chip.p10 { background:#fce8e8; color:#bb0000; }
      .mc-kpi-chip.p50 { background:#e8f0fb; color:#14488a; }
      .mc-kpi-chip.p90 { background:#e8f7ee; color:#107e3e; }
      .mc-kpi-chip.ppos { background:#f4f6f9; color:#3d4f61; }
      :host([data-theme="dark"]) .mc-profile-pill { border-color:#2d3f56; color:#94a3b8; }
      :host([data-theme="dark"]) .mc-kpi-chip.p10 { background:#2a1a1a; color:#ff6b6b; }
      :host([data-theme="dark"]) .mc-kpi-chip.p50 { background:#0d1f33; color:#7db8f7; }
      :host([data-theme="dark"]) .mc-kpi-chip.p90 { background:#0d2010; color:#6fcf97; }

      /* ── v2.7.0 AI Copilot panel ── */
      .ai-copilot-panel { background:#fff; border:1px solid #dde3ea; border-radius:10px; padding:0; margin:10px 0; overflow:hidden; }
      .ai-copilot-header { display:flex; align-items:center; gap:8px; padding:11px 14px; background:linear-gradient(90deg,#0070f2 0%,#107e3e 100%); color:#fff; cursor:pointer; }
      .ai-copilot-icon { font-size:16px; }
      .ai-copilot-header span { font-size:13px; font-weight:700; flex:1; }
      .ai-toggle-btn { background:transparent; border:none; color:#fff; font-size:14px; cursor:pointer; padding:0 4px; line-height:1; }
      .ai-copilot-body { padding:12px 14px; }
      .ai-messages { max-height:200px; overflow-y:auto; margin-bottom:10px; display:flex; flex-direction:column; gap:7px; }
      .ai-msg { padding:7px 11px; border-radius:8px; font-size:12px; line-height:1.5; max-width:88%; }
      .ai-msg.user { background:#0070f2; color:#fff; align-self:flex-end; border-radius:8px 8px 2px 8px; }
      .ai-msg.assistant { background:#f1f4f9; color:#1d2d3e; align-self:flex-start; border-radius:8px 8px 8px 2px; }
      .ai-input-row { display:flex; gap:7px; margin-bottom:8px; }
      .ai-input { flex:1; padding:7px 10px; border:1.5px solid #c5cdd6; border-radius:7px; font-size:12px; outline:none; }
      .ai-input:focus { border-color:#0070f2; }
      .ai-send-btn { padding:7px 14px; background:#0070f2; color:#fff; border:none; border-radius:7px; font-size:12px; font-weight:600; cursor:pointer; }
      .ai-send-btn:hover { background:#005ecb; }
      .ai-suggestions-row { display:flex; gap:6px; flex-wrap:wrap; }
      .ai-suggestion-pill { padding:4px 10px; border:1px solid #c5cdd6; border-radius:12px; background:transparent; color:#3d4f61; font-size:11px; cursor:pointer; transition:all 0.15s; }
      .ai-suggestion-pill:hover { background:#0070f2; color:#fff; border-color:#0070f2; }
      :host([data-theme="dark"]) .ai-copilot-panel { background:#1a2535; border-color:#2d3f56; }
      :host([data-theme="dark"]) .ai-msg.assistant { background:#0d1a28; color:#e2eaf4; }
      :host([data-theme="dark"]) .ai-input { background:#0d1a28; color:#e2eaf4; border-color:#2d3f56; }
      :host([data-theme="dark"]) .ai-suggestion-pill { border-color:#2d3f56; color:#94a3b8; }

      /* ── v2.7.1 chart context + legend helpers ── */
      .chart-ctx { font-size:11.5px; color:#6B7C8D; margin:0 0 8px 0; line-height:1.5; padding:0 2px; }
      .legend-item { display:flex; align-items:center; gap:5px; font-size:10.5px; color:#5b6b7c; }
      .legend-dot  { width:10px; height:10px; border-radius:50%; flex-shrink:0; }
      .legend-line { width:20px; height:3px; border-radius:2px; flex-shrink:0; }
      .legend-dash { width:20px; border-top:2px dashed; flex-shrink:0; }
      .legend-rect { width:14px; height:10px; border-radius:2px; flex-shrink:0; }
      :host([data-theme="dark"]) .chart-ctx { color:#94a3b8; }
      :host([data-theme="dark"]) .legend-item { color:#94a3b8; }

      /* ── v2.8.0 Joule button in header ── */
      .topbar-joule-btn { width:32px; height:32px; border-radius:50%; background:linear-gradient(135deg,#5B2FBF,#3B1A8A); color:#fff; border:none; font-size:14px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; box-shadow:0 2px 8px rgba(91,47,191,0.45); flex-shrink:0; transition:transform 0.15s; }
      .topbar-joule-btn:hover { transform:scale(1.1); }

      /* ── v2.7.1 Copilot popup ── */
      .copilot-popup { position:fixed; top:52px; right:16px; width:340px; background:#fff; border-radius:14px; box-shadow:0 8px 40px rgba(0,0,0,0.22); z-index:9999; display:flex; flex-direction:column; overflow:hidden; border:1px solid #dde3ea; max-height:min(640px,88vh); }
      .copilot-popup-header { background:linear-gradient(135deg,#005BD3,#107e3e); color:#fff; padding:12px 16px; display:flex; align-items:center; gap:8px; }
      .copilot-icon { font-size:16px; }
      .copilot-title { font-size:13px; font-weight:700; flex:1; }
      .copilot-close { background:transparent; border:none; color:#fff; font-size:14px; cursor:pointer; padding:2px 6px; border-radius:4px; }
      .copilot-close:hover { background:rgba(255,255,255,0.2); }
      .copilot-messages { flex:1; overflow-y:auto; padding:12px; display:flex; flex-direction:column; gap:10px; min-height:200px; max-height:300px; background:#f8fafc; }
      .copilot-msg { max-width:88%; padding:9px 12px; border-radius:10px; font-size:12px; line-height:1.5; }
      .copilot-msg.user { background:#005BD3; color:#fff; align-self:flex-end; border-radius:10px 10px 2px 10px; }
      .copilot-msg.assistant { background:#fff; color:#1d2d3e; align-self:flex-start; border:1px solid #e2e8f0; border-radius:10px 10px 10px 2px; }
      .copilot-msg svg { display:block; margin-top:8px; border-radius:6px; overflow:hidden; }
      .copilot-suggestions { display:flex; flex-wrap:wrap; gap:5px; padding:8px 12px; background:#fff; border-top:1px solid #edf0f4; }
      .copilot-pill { font-size:10.5px; padding:4px 10px; border-radius:20px; border:1px solid #c5d0de; background:#f1f5f9; color:#3b4a5c; cursor:pointer; transition:all 0.15s; }
      .copilot-pill:hover { background:#005BD3; color:#fff; border-color:#005BD3; }
      .copilot-input-row { display:flex; gap:6px; padding:10px 12px; border-top:1px solid #edf0f4; background:#fff; }
      .copilot-input { flex:1; border:1px solid #c5d0de; border-radius:7px; padding:7px 10px; font-size:12px; outline:none; }
      .copilot-input:focus { border-color:#005BD3; }
      .copilot-send { background:#005BD3; color:#fff; border:none; border-radius:7px; padding:7px 12px; font-size:13px; cursor:pointer; }
      /* ── v3.8.0 Advanced params ── */
      .fin-params-advanced { display:none; flex-wrap:wrap; gap:12px; align-items:flex-start; padding:10px 14px 12px; background:#F7F9FA; border-top:1px solid #E5E8EB; border-bottom:1px solid #E5E8EB; }
      .fin-params-advanced.open { display:flex; }
      .btn-adv-params { background:transparent; border:1px solid #C5D0DE; border-radius:7px; padding:4px 12px; font-size:11px; color:#6B7C8D; cursor:pointer; white-space:nowrap; }
      .btn-adv-params:hover { background:#EFF6FF; border-color:#0070F2; color:#0070F2; }
      .adv-param-group { display:flex; flex-direction:column; gap:3px; }
      .adv-param-group label { font-size:10px; color:#6B7C8D; font-weight:600; }
      .adv-param-group .param-hint { font-size:9.5px; color:#94a3b8; }
      .adv-param-input { width:68px; border:1px solid #C5D0DE; border-radius:5px; padding:4px 7px; font-size:12px; }
      .adv-param-sep { width:1px; background:#E5E8EB; align-self:stretch; margin:0 4px; }
      .prj-adv-toggle { background:transparent; border:1px solid #C5D0DE; border-radius:5px; padding:3px 10px; font-size:10.5px; color:#6B7C8D; cursor:pointer; margin-top:4px; }
      .prj-adv-toggle:hover { border-color:#0070F2; color:#0070F2; }
      .prj-adv-panel { display:none; background:#F7F9FA; border:1px solid #E5E8EB; border-radius:6px; padding:10px; margin-top:6px; }
      .prj-adv-panel.open { display:flex; flex-wrap:wrap; gap:10px; }
      .prj-adv-field { display:flex; flex-direction:column; gap:3px; }
      .prj-adv-field label { font-size:10px; color:#6B7C8D; font-weight:600; }
      .prj-adv-field input { border:1px solid #C5D0DE; border-radius:5px; padding:4px 7px; font-size:12px; width:80px; }
      .prj-adv-hint { font-size:9.5px; color:#94a3b8; }
      :host([data-theme="dark"]) .fin-params-advanced { background:#0f172a; border-color:#334155; }
      :host([data-theme="dark"]) .adv-param-input { background:#1e293b; color:#e2e8f0; border-color:#334155; }
      :host([data-theme="dark"]) .prj-adv-panel { background:#0f172a; border-color:#334155; }
      :host([data-theme="dark"]) .prj-adv-field input { background:#1e293b; color:#e2e8f0; border-color:#334155; }
      .copilot-settings-btn { background:transparent; border:none; color:rgba(255,255,255,0.75); font-size:14px; cursor:pointer; padding:3px 7px; border-radius:5px; line-height:1; }
      .copilot-settings-btn:hover { background:rgba(255,255,255,0.18); color:#fff; }
      .joule-model-badge { font-size:9px; background:rgba(255,255,255,0.18); border-radius:10px; padding:2px 7px; color:rgba(255,255,255,0.9); white-space:nowrap; max-width:70px; overflow:hidden; text-overflow:ellipsis; }
      .joule-cfg-panel { padding:14px 14px 10px; background:#f8fafc; border-top:1px solid #edf0f4; font-size:11.5px; overflow-y:auto; max-height:calc(min(640px,88vh) - 62px); }
      .joule-cfg-panel label { display:block; color:#64748b; margin-bottom:3px; font-size:11px; }
      .joule-cfg-select { width:100%; border:1px solid #c5d0de; border-radius:6px; padding:6px 8px; font-size:11.5px; margin-bottom:8px; background:#fff; }
      .joule-cfg-input { width:100%; border:1px solid #c5d0de; border-radius:6px; padding:6px 8px; font-size:11.5px; margin-bottom:8px; box-sizing:border-box; }
      .joule-cfg-free-hint { font-size:10px; color:#0070f2; margin-top:-4px; margin-bottom:8px; }
      .joule-cfg-verify { background:#f1f5f9; color:#0f172a; border:1px solid #c5d0de; border-radius:7px; padding:6px 14px; font-size:11.5px; cursor:pointer; width:100%; margin-bottom:6px; transition:background 0.15s; }
      .joule-cfg-verify:hover { background:#e2e8f0; }
      .joule-key-row { display:flex; gap:6px; align-items:center; margin-bottom:4px; }
      .joule-key-row input { margin-bottom:0 !important; flex:1; }
      .joule-conn-dot { width:11px; height:11px; border-radius:50%; background:#cbd5e1; flex-shrink:0; transition:background 0.3s; cursor:default; }
      .joule-conn-dot[data-s="ok"]       { background:#22c55e; }
      .joule-conn-dot[data-s="checking"] { background:#f59e0b; animation:pulse-dot 0.7s ease-in-out infinite; }
      .joule-conn-dot[data-s="error"]    { background:#ef4444; }
      .joule-conn-status { font-size:10px; color:#64748b; margin-bottom:8px; min-height:13px; }
      @keyframes pulse-dot { 0%,100%{opacity:1} 50%{opacity:0.35} }
      .joule-cfg-save { background:#005BD3; color:#fff; border:none; border-radius:7px; padding:7px 18px; font-size:12px; cursor:pointer; width:100%; }
      .joule-cfg-save:hover { background:#004ba0; }
      :host([data-theme="dark"]) .joule-cfg-panel { background:#1e293b; border-color:#334155; }
      :host([data-theme="dark"]) .joule-cfg-select, :host([data-theme="dark"]) .joule-cfg-input { background:#0f172a; color:#e2e8f0; border-color:#334155; }
      :host([data-theme="dark"]) .copilot-popup { background:#1e293b; border-color:#334155; }
      :host([data-theme="dark"]) .copilot-messages { background:#0f172a; }
      :host([data-theme="dark"]) .copilot-msg.assistant { background:#1e293b; color:#e2e8f0; border-color:#334155; }
      :host([data-theme="dark"]) .copilot-suggestions { background:#1e293b; border-color:#334155; }
      :host([data-theme="dark"]) .copilot-input-row { background:#1e293b; border-color:#334155; }
      :host([data-theme="dark"]) .copilot-input { background:#0f172a; color:#e2e8f0; border-color:#334155; }
      :host([data-theme="dark"]) .copilot-pill { background:#334155; color:#94a3b8; border-color:#475569; }
      /* ── v3.7.0 Nav bar ── */
      .sac-nav-bar { display:flex; gap:4px; padding:8px 14px 0; background:#fff; border-bottom:2px solid #E5E8EB; position:sticky; top:0; z-index:200; flex-wrap:wrap; }
      .sac-nav-tab { padding:7px 16px; border:none; background:transparent; font-size:12px; font-weight:500; color:#6B7C8D; cursor:pointer; border-bottom:2px solid transparent; margin-bottom:-2px; white-space:nowrap; transition:color 0.15s, border-color 0.15s; border-radius:0; }
      .sac-nav-tab:hover { color:#0070F2; }
      .sac-nav-tab.active { color:#0070F2; border-bottom-color:#0070F2; font-weight:700; }
      :host([data-theme="dark"]) .sac-nav-bar { background:#1e293b; border-bottom-color:#334155; }
      :host([data-theme="dark"]) .sac-nav-tab { color:#94a3b8; }
      :host([data-theme="dark"]) .sac-nav-tab.active { color:#60a5fa; border-bottom-color:#60a5fa; }
      /* ── v3.7.0 Gantt quickform ── */
      .btn-gantt-addprj { background:#0070F2; color:#fff; border:none; border-radius:7px; padding:5px 14px; font-size:11.5px; font-weight:600; cursor:pointer; }
      .btn-gantt-addprj:hover { background:#005BD3; }
      .gantt-quickform { background:#f8fafc; border:1px solid #DDE3EA; border-radius:8px; padding:14px; margin:10px 0; }
      .gantt-qf-row { display:flex; flex-wrap:wrap; gap:10px; align-items:flex-end; }
      .gantt-qf-field { display:flex; flex-direction:column; gap:3px; }
      .gantt-qf-field label { font-size:10px; color:#6B7C8D; font-weight:600; }
      .gantt-qf-field input, .gantt-qf-field select { border:1px solid #C5D0DE; border-radius:5px; padding:5px 8px; font-size:11.5px; min-width:80px; }
      .gantt-qf-preview { margin-top:10px; padding:8px 12px; background:#EFF6FF; border-radius:6px; font-size:11px; color:#1D2D3E; }
      .gantt-qf-actions { display:flex; gap:8px; margin-top:10px; }
      .btn-gqf-add { background:#107E3E; color:#fff; border:none; border-radius:6px; padding:6px 16px; font-size:12px; font-weight:600; cursor:pointer; }
      .btn-gqf-cancel { background:transparent; color:#6B7C8D; border:1px solid #C5D0DE; border-radius:6px; padding:6px 14px; font-size:12px; cursor:pointer; }
      .svg-chart { width:100%; height:auto; display:block; }
      /* ── v2.8.0 Inline number input ── */
      .section-block { background:#fff; border-radius:10px; padding:16px 18px; margin:0 0 16px; box-shadow:0 1px 4px rgba(0,0,0,0.07); border:1px solid #edf0f4; }
      .section-header { display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:8px; }
      .section-title { font-size:13px; font-weight:700; color:#0a2e5c; margin:0; }
      .btn-secondary { background:#fff; color:#005BD3; border:1px solid #005BD3; border-radius:7px; padding:5px 12px; font-size:12px; cursor:pointer; transition:all 0.15s; }
      .btn-secondary:hover { background:#005BD3; color:#fff; }
      .btn-sm { font-size:11px; padding:4px 10px; }
      .inline-num-input { width:38px; padding:1px 4px; border:1px solid #c5d0de; border-radius:4px; font-size:12px; text-align:center; background:#fff; color:#1d2d3e; }
      .inline-num-input:focus { border-color:#005BD3; outline:none; }
      /* ── v2.8.0 Model Comparison ── */
      .model-compare-table { width:100%; border-collapse:collapse; font-size:12px; margin-top:8px; }
      .model-compare-table th { text-align:left; padding:5px 8px; color:#5b6b7c; font-weight:600; border-bottom:2px solid #e2e8f0; }
      .model-compare-table td { padding:5px 8px; border-bottom:1px solid #f1f5f9; vertical-align:middle; }
      .model-compare-table tr.recommended { background:#f0fdf4; }
      .model-compare-table tr.active-model { font-weight:700; }
      .model-bar-wrap { width:120px; height:10px; background:#e2e8f0; border-radius:5px; display:inline-block; }
      .model-bar { height:10px; border-radius:5px; background:#005BD3; display:block; }
      .model-compare-rec { font-size:12px; color:#107e3e; font-weight:600; margin:8px 0 0 0; }
      .algo-toggle-btn { padding:2px 10px; border-radius:12px; border:1px solid #cbd5e1; background:#f8fafc; color:#64748b; font-size:10.5px; cursor:pointer; transition:all 0.15s; white-space:nowrap; }
      .algo-toggle-btn:hover { border-color:#005BD3; color:#005BD3; }
      .algo-toggle-btn.algo-active { background:#005BD3; color:#fff; border-color:#005BD3; font-weight:600; }
      .algo-row-active { background:#f0f7ff !important; }
      .algo-name-cell { font-size:11px; font-weight:500; color:#1e3a5f; padding:5px 8px; }
      .algo-dev-cell  { padding:5px 8px; }
      .algo-mape-cell { font-size:10.5px; color:#64748b; padding:5px 8px; text-align:center; }
      .star-rec { color:#f59e0b; margin-right:4px; }
      /* ── v3.3.0 Gantt interactive + algo tooltips ── */
      .gantt-kpi-text { font-size:9.5px; fill:#475569; }
      .gantt-kpi-good { fill:#16a34a; font-weight:600; }
      .gantt-kpi-bad  { fill:#dc2626; font-weight:600; }
      #ganttTooltip { position:absolute; background:#1e293b; color:#f1f5f9; padding:8px 12px; border-radius:8px; font-size:11px; line-height:1.6; pointer-events:none; box-shadow:0 4px 16px rgba(0,0,0,0.3); display:none; z-index:999; min-width:200px; max-width:260px; }
      #algoTooltip  { position:absolute; background:#1e293b; color:#f1f5f9; padding:8px 12px; border-radius:8px; font-size:11px; line-height:1.5; pointer-events:none; box-shadow:0 4px 16px rgba(0,0,0,0.3); display:none; z-index:999; max-width:280px; }
      .algo-info-icon { color:#94a3b8; cursor:help; font-size:11px; margin-left:3px; }
      /* Project Explorer panel */
      .prj-explorer-panel { position:absolute; right:0; top:0; width:240px; background:#fff; border:1px solid #e2e8f0; border-radius:10px; box-shadow:0 8px 24px rgba(0,0,0,0.12); z-index:100; font-size:11px; }
      .pex-header { display:flex; justify-content:space-between; align-items:center; padding:8px 12px; background:#005BD3; border-radius:10px 10px 0 0; }
      .pex-title  { color:#fff; font-weight:600; font-size:11.5px; flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .pex-close  { background:none; border:none; color:#fff; font-size:18px; cursor:pointer; padding:0 2px; line-height:1; flex-shrink:0; }
      .pex-body   { padding:10px 12px; }
      .pex-row    { display:flex; align-items:center; gap:6px; margin-bottom:8px; }
      .pex-label  { width:100px; color:#64748b; font-size:10px; flex-shrink:0; }
      .pex-slider { flex:1; height:3px; accent-color:#005BD3; cursor:pointer; }
      .pex-val    { width:36px; text-align:right; font-weight:600; color:#1e3a5f; font-size:10.5px; }
      .pex-kpis   { margin-top:10px; padding-top:10px; border-top:1px solid #f1f5f9; display:grid; grid-template-columns:1fr 1fr; gap:6px; }
      .pex-kpi    { background:#f8fafc; border-radius:6px; padding:5px 7px; }
      .pex-kpi-label { font-size:9px; color:#94a3b8; display:block; }
      .pex-kpi-val   { font-size:13px; font-weight:700; color:#005BD3; display:block; margin-top:1px; }

      /* ── v4.0.3 Collapse / Expand sections ── */
      .btn-collapse-all { font-size:14px; line-height:1; }
      .chart-section.section-collapsed > *:not(.chart-header) { display:none !important; }
      .section-block.section-collapsed > *:not(.section-header) { display:none !important; }
      .gantt-section.section-collapsed > *:not(.gantt-title) { display:none !important; }
      .montecarlo-section.section-collapsed > *:not(.montecarlo-title) { display:none !important; }
      .ranking-section.section-collapsed > *:not(.ranking-title) { display:none !important; }
      .tornado-section.section-collapsed > *:not(.tornado-title) { display:none !important; }
      .heatmap-section.section-collapsed > *:not(.heatmap-title) { display:none !important; }
      .scenario-panel.section-collapsed > *:not(.scenario-header) { display:none !important; }
      .pl-bridge.section-collapsed > *:not(.pl-bridge-title) { display:none !important; }
      .budget-cap-box.section-collapsed > *:not(.cap-top) { display:none !important; }
    </style>

    <!-- Header -->
    <div class="header-bar">
      <div class="header-left">
        <span id="sapLogo" style="display:inline-flex;align-items:center;flex-shrink:0;"></span>
        <div class="header-title">
          <h2>Simulador de Inversiones CAPEX &amp; Retorno Analítico</h2>
          <p>Modelo VECI_CAPEX · Planificación de Oficinas, Corners y Transformación Digital</p>
        </div>
      </div>
      <div class="header-right">
        <span class="scen-label">ESCENARIOS</span>
        <div class="scen-grp">
          <div id="scenEditBanner" class="scen-edit-banner"></div>
          <input type="text" id="scenNameInput" class="scen-name-input" placeholder="Nombre..." maxlength="22"/>
          <input type="text" id="scenCommentInput" class="scenario-comment-input" placeholder="Nota opcional..." maxlength="60"/>
          <button class="btn-slot" id="btnSaveScen" title="Guardar escenario actual">📌 Guardar</button>
        </div>
        <button class="btn btn-brief"  id="btnBrief">Brief</button>
        <button class="btn btn-export" id="btnExportCsv">CSV</button>
        <button class="btn btn-reset"  id="btnReset">Restaurar</button>
        <button class="btn btn-sync"   id="btnSync">Sincronizar SAC</button>
        <div class="theme-switcher" title="Tema visual">
          <button class="theme-btn active" id="themeLight" style="background:#e8f2ff;" title="SAP Horizon Light"></button>
          <button class="theme-btn"        id="themeDark"  style="background:#1e293b;" title="Executive Dark"></button>
          <button class="theme-btn"        id="themeVeci"  style="background:#107e3e;" title="VECI Corporate"></button>
        </div>
        <button class="btn-icon btn-collapse-all" id="btnCollapseAll" title="Colapsar todas las secciones">&#8862;</button>
        <button class="ver-badge" id="btnVersion">v${VERSION}</button>
        <button id="copilotFab" class="topbar-joule-btn" title="Joule &#8212; Asistente IA"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.5 2C13.5 2 13.1 4.9 11.5 6.5C9.9 8.1 7 8.5 7 8.5C7 8.5 9.9 8.9 11.5 10.5C13.1 12.1 13.5 15 13.5 15C13.5 15 13.9 12.1 15.5 10.5C17.1 8.9 20 8.5 20 8.5C20 8.5 17.1 8.1 15.5 6.5C13.9 4.9 13.5 2 13.5 2Z" fill="white"/><path d="M5.5 1C5.5 1 5.2 2.9 4.1 4C3 5.1 1 5.5 1 5.5C1 5.5 3 5.9 4.1 7C5.2 8.1 5.5 10 5.5 10C5.5 10 5.8 8.1 6.9 7C8 5.9 10 5.5 10 5.5C10 5.5 8 5.1 6.9 4C5.8 2.9 5.5 1 5.5 1Z" fill="white" opacity="0.8"/></svg></button>
        <button class="btn-icon"  id="btnHelp">?</button>
      </div>
    </div>

    <!-- Fin params bar -->
    <div class="fin-params-bar">
      <label>WACC
        <div class="param-row"><input type="number" id="discRateInput" class="param-input" value="8" min="1" max="50" step="0.5"/>%</div>
        <span class="param-hint">Coste de capital para VAN/TIR</span>
      </label>
      <span class="param-sep">|</span>
      <label>Payback obj.
        <div class="param-row"><input type="number" id="paybackTargetInput" class="param-input" value="18" min="1" max="120" step="1"/>m</div>
        <span class="param-hint">Meses máx. para semáforo verde</span>
      </label>
      <span class="param-sep">|</span>
      <label>Margen neto
        <div class="param-row"><input type="number" id="netMarginInput" class="param-input" value="12" min="1" max="80" step="0.5"/>%</div>
        <span class="param-hint">% del TTV que se convierte en margen</span>
      </label>
      <span class="param-sep">|</span>
      <label>Budget Cap
        <div class="param-row"><input type="number" id="budgetCapInput" class="param-input" value="1500" step="50" min="100"/>k&#8364;</div>
        <span class="param-hint">Techo presupuestario aprobado</span>
      </label>
      <span class="param-sep">|</span>
      <span class="analysis-badge">Análisis</span>
      <label>Crec. TTV
        <div class="param-row"><input type="number" id="growthRateInput" class="param-input" value="0" min="-20" max="50" step="0.5"/>%/a</div>
        <span class="param-hint">Crecimiento anual de ingresos</span>
      </label>
      <label>Riesgo
        <div class="param-row"><input type="number" id="riskFactorInput" class="param-input" value="0" min="0" max="80" step="1"/>%</div>
        <span class="param-hint">Haircut conservador sobre TTV</span>
      </label>
      <label>OPEX rec.
        <div class="param-row"><input type="number" id="opexRateInput" class="param-input" value="0" min="0" max="50" step="1"/>%</div>
        <span class="param-hint">Gasto operativo anual / CAPEX</span>
      </label>
      <span class="param-sep">|</span>
      <label style="gap:4px;">Maduración
        <div class="ramp-grp">
          <button class="pill-btn active" data-ramp="0"  id="rampBtn0">Inmediata</button>
          <button class="pill-btn"        data-ramp="6"  id="rampBtn6">6m</button>
          <button class="pill-btn"        data-ramp="12" id="rampBtn12">12m</button>
        </div>
        <span class="param-hint">Meses hasta alcanzar el 100% del TTV</span>
      </label>
      <span class="param-sep">|</span>
      <div class="tax-shield-wrap">
        <input type="checkbox" id="taxShieldChk" title="Activa el escudo fiscal IS sobre amortización"/>
        <label for="taxShieldChk" style="cursor:pointer;">Escudo Fiscal IS <input type="number" id="taxShieldRateInput" class="inline-num-input" min="1" max="50" step="1" value="25"/> %</label>
        <span class="param-hint" style="display:block;">Ahorro IS sobre amort. mensual</span>
      </div>
    </div>
    <div style="padding:4px 14px 0;text-align:right;">
      <button class="btn-adv-params" id="btnAdvParams">&#9881; Par&#225;metros avanzados &#9660;</button>
    </div>
    <div class="fin-params-advanced" id="finParamsAdvanced">
      <div class="adv-param-group">
        <label>Inflaci&#243;n anual</label>
        <div><input type="number" id="inflationRateInput" class="adv-param-input" value="0" min="0" max="20" step="0.5"/>%</div>
        <span class="param-hint">Crece OPEX cada a&#241;o</span>
      </div>
      <div class="adv-param-sep"></div>
      <div class="adv-param-group">
        <label>Tipo IS (impuesto)</label>
        <div><input type="number" id="taxRateInput" class="adv-param-input" value="0" min="0" max="50" step="1"/>%</div>
        <span class="param-hint">Tax sobre renta operativa positiva</span>
      </div>
      <div class="adv-param-sep"></div>
      <div class="adv-param-group">
        <label>Valor residual</label>
        <div><input type="number" id="residualValuePctInput" class="adv-param-input" value="0" min="0" max="80" step="5"/>%</div>
        <span class="param-hint">% CAPEX recuperado al fin de vida</span>
      </div>
      <div class="adv-param-sep"></div>
      <div class="adv-param-group">
        <label>Circulante</label>
        <div><input type="number" id="workingCapitalPctInput" class="adv-param-input" value="0" min="0" max="50" step="1"/>%</div>
        <span class="param-hint">% CAPEX como capital circulante</span>
      </div>
      <div class="adv-param-sep"></div>
      <div class="adv-param-group">
        <label>Churn anual</label>
        <div><input type="number" id="churnRateInput" class="adv-param-input" value="0" min="0" max="10" step="0.1"/>%</div>
        <span class="param-hint">Decaimiento mensual de ingresos</span>
      </div>
    </div>

    <!-- KPI strip — 4 executive KPIs -->
    <div class="kpi-strip">
      <div class="kpi-card navy">
        <div class="kpi-label">CAPEX Total Simulado</div>
        <div class="kpi-value" id="kpiTotalCapex">1.400 k&#8364;</div>
        <div class="kpi-sub"  id="kpiCapexDelta">Base Budget: 1.400 k&#8364;</div>
        <div class="kpi-mix">
          <div class="kpi-mix-bar"><div class="mix-seg-f" id="mixSegF" style="width:50%"></div><div class="mix-seg-d" id="mixSegD" style="width:50%"></div></div>
          <div class="mix-labels"><span id="mixLblF">50% Físico</span><span id="mixLblD">50% Digital</span></div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">TCO: Amort. + OPEX Inducido</div>
        <div class="kpi-value" id="kpiTCO">— k&#8364;/a</div>
        <div class="kpi-sub"  id="kpiTCOsub">Impacto total en P&amp;L (anual)</div>
      </div>
      <div class="kpi-card teal">
        <div class="kpi-label">Incremento TTV Anual Est.</div>
        <div class="kpi-value" id="kpiTotalTtv">15.100 k&#8364;</div>
        <div class="kpi-sub"  id="kpiMargenNeto">Margen Neto Est. (12%): 1.812 k&#8364;</div>
      </div>
      <div class="kpi-card gold">
        <div class="kpi-label">Payback Medio Ponderado</div>
        <div class="kpi-value" id="kpiAvgPayback">9,3 meses</div>
        <div class="kpi-sub">Retorno sobre Margen Neto Ajustado</div>
      </div>
    </div>

    <!-- KPI strip — 3 financial KPIs -->
    <div class="kpi-strip kpi-strip-3">
      <div class="kpi-card emerald">
        <div class="kpi-label">VAN Total (@ WACC)</div>
        <div class="kpi-value" id="kpiVanTotal">—</div>
        <div class="kpi-sub"  id="kpiVanSub">Valor Actual Neto del portfolio</div>
      </div>
      <div class="kpi-card purple">
        <div class="kpi-label">TIR Media Ponderada</div>
        <div class="kpi-value" id="kpiTirTotal">—</div>
        <div class="kpi-sub"  id="kpiTirSub">Spread vs WACC</div>
      </div>
      <div class="kpi-card slate">
        <div class="kpi-label">Escenarios Guardados</div>
        <div class="kpi-value" id="kpiScenarios">—</div>
        <div class="kpi-sub"  id="kpiScenarioSub">Guarda un escenario para comparar</div>
      </div>
    </div>

    <!-- Budget progress bar -->
    <div class="budget-cap-box">
      <div class="cap-top">
        <span>Techo Presupuestario:
          <span id="capStatusText" style="color:#107e3e;">Dentro de Presupuesto</span>
          <button class="btn-optimize" id="btnOptimize">⚡ Optimizar al Budget Cap</button>
        </span>
        <span class="cap-limit-wrap">
          Límite: <input type="number" id="capLimitInline" class="cap-limit-input" value="1500" step="50" min="100"/> k€
        </span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" id="capProgressFill"></div>
      </div>
    </div>

    <!-- NAV BAR -->
    <div class="sac-nav-bar" id="sacNavBar">
      <button class="sac-nav-tab active" data-nav="proyectos">Proyectos</button>
      <button class="sac-nav-tab" data-nav="analisis">An&#225;lisis</button>
      <button class="sac-nav-tab" data-nav="planificacion">Planificaci&#243;n</button>
      <button class="sac-nav-tab" data-nav="montecarlo">Monte Carlo</button>
      <button class="sac-nav-tab" data-nav="escenarios">Escenarios</button>
      <button class="sac-nav-tab" data-nav="pnl">P&amp;L</button>
    </div>

    <!-- Projects grid -->
    <div class="projects-grid" id="projectsGrid" data-nav-sec="proyectos"></div>

    <!-- New project button + form -->
    <div style="padding:0 2px;" data-nav-sec="proyectos">
      <button class="btn-new-project" id="btnNewProject">+ Nuevo Proyecto</button>
      <div class="new-project-form" id="newProjectForm">
        <div class="np-row">
          <div class="np-field wide"><span>Nombre</span><input id="npName" type="text" placeholder="Nombre del proyecto" maxlength="40"/></div>
          <div class="np-field"><span>ID</span><input id="npId" type="text" placeholder="PRJ_XXX" maxlength="15"/></div>
          <div class="np-field"><span>BU</span>
            <select id="npBu">
              <option value="BU1">BU1 Vacacional</option>
              <option value="BU3">BU3 Tour Op.</option>
              <option value="BU4">BU4 Banco Camas</option>
              <option value="BU5">BU5 Otros</option>
            </select>
          </div>
          <div class="np-field"><span>Tipo</span>
            <select id="npType">
              <option value="physical">Físico</option>
              <option value="digital">Digital IT</option>
            </select>
          </div>
          <div class="np-field"><span>Coste unit. k€</span><input id="npCost" type="number" value="100" min="1" step="10"/></div>
          <div class="np-field"><span>Vida útil (m)</span><input id="npLife" type="number" value="36" min="12" max="120" step="12"/></div>
          <div class="np-field"><span>TTV/unidad k€</span><input id="npTtv" type="number" value="500" min="1" step="50"/></div>
        </div>
        <div class="np-row" style="margin-top:8px;">
          <button class="btn-np-confirm" id="btnNpConfirm">✓ Añadir</button>
          <button class="btn-np-cancel"  id="btnNpCancel">✕ Cancelar</button>
        </div>
      </div>
    </div>

    <!-- CAPEX bar chart -->
    <div class="chart-section" data-nav-sec="analisis">
      <div class="chart-header">
        <span class="chart-title">CAPEX por Proyecto y Unidad de Negocio (k&#8364;)<button class="help-btn" data-help-id="capex">?</button></span>
        <span>
          <span style="font-size:10.5px;color:#5b6b7c;" id="chartSubtitle"></span>
          <button class="btn-expand" id="btnExpandCapex" title="Pantalla completa">&#10022;</button>
        </span>
      </div>
      <p class="chart-ctx">Cada barra muestra la inversi&#243;n total del proyecto (Unidades &#215; Coste unitario). Las barras difuminadas representan el primer escenario guardado para comparaci&#243;n directa.</p>
      <svg id="capexChart" class="svg-chart" viewBox="0 0 700 172" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;display:block;"></svg>
      <div class="chart-legend" id="capexLegend"></div>
    </div>

    <!-- Cash flow curves -->
    <div class="chart-section" data-nav-sec="analisis">
      <div class="chart-header">
        <span class="chart-title">Curvas de Flujo de Caja Acumulado (k&#8364;)<button class="help-btn" data-help-id="cf">?</button></span>
        <span>
          <button class="btn-expand" id="btnExpandCf" title="Pantalla completa">&#10022;</button>
        </span>
      </div>
      <p class="chart-ctx">El flujo acumulado muestra mes a mes cu&#225;nto ha recuperado la inversi&#243;n. Cuando la curva cruza el eje cero, el proyecto ha alcanzado su payback. Curvas por encima de cero generan valor neto positivo.</p>
      <div class="cf-time-controls">
        <div class="cf-presets">
          <span style="font-size:10px;color:#94a3b8;font-weight:500;margin-right:2px;">Rango:</span>
          <button class="cf-preset-btn" data-start="0" data-end="12">Año 1</button>
          <button class="cf-preset-btn" data-start="12" data-end="24">Año 2</button>
          <button class="cf-preset-btn" data-start="24" data-end="36">Año 3</button>
          <button class="cf-preset-btn" data-start="36" data-end="48">Año 4</button>
          <button class="cf-preset-btn" data-start="48" data-end="60">Año 5</button>
          <button class="cf-preset-btn cf-preset-active" data-start="0" data-end="0">Todo</button>
        </div>
        <div class="cf-gran-row">
          <span class="cf-gran-label">Detalle:</span>
          <button class="cf-gran-btn cf-gran-active" data-gran="M">Mensual</button>
          <button class="cf-gran-btn" data-gran="Q">Trimestral</button>
          <button class="cf-gran-btn" data-gran="A">Anual</button>
          <span class="cf-range-display" id="cfRangeDisplay">M1 – M60</span>
        </div>
        <div class="cf-slider-wrap" id="cfSliderWrap">
          <div class="cf-slider-track" id="cfSliderTrack">
            <div class="cf-slider-fill" id="cfSliderFill"></div>
            <div class="cf-slider-handle cf-handle-left" id="cfHandleLeft" tabindex="0"></div>
            <div class="cf-slider-handle cf-handle-right" id="cfHandleRight" tabindex="0"></div>
          </div>
          <div class="cf-slider-ticks">
            <span>M1</span><span>Año 1</span><span>Año 2</span><span>Año 3</span><span>Año 4</span><span>Año 5</span>
          </div>
        </div>
      </div>
      <div class="cf-ctrl-row">
        <button class="curve-toggle" id="cfTogglePortfolio">+ Portfolio total</button>
        <button class="curve-toggle" id="cfToggleAmort">+ Amortización</button>
      </div>
      <div class="forecast-row">
        <span class="forecast-label">Forecast:</span>
        <select id="forecastSelect">
          <option value="holt_winters">Holt-Winters</option>
          <option value="base">Base lineal</option>
          <option value="damped">Damped trend</option>
          <option value="wma">WMA 3p</option>
          <option value="arima_seas">ARIMA seasonal</option>
          <option value="log_sat">Logístico S</option>
          <option value="exp_aggr">Exp. agresivo</option>
          <option value="ensemble">Ensemble</option>
        </select>
        <span class="mape-badge" id="mapeBadge">MAPE: —</span>
      </div>
      <svg id="cfChart" class="svg-chart" viewBox="0 0 700 185" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;display:block;"></svg>
      <div class="chart-legend" id="cfLegend"></div>
      <!-- Projection panel -->
      <div class="proj-panel" id="projPanel">
        <div class="proj-header">
          <span class="proj-title">Proyecciones personalizadas sobre las curvas de caja</span>
          <button class="btn-add-proj" id="btnAddProj">+ Nueva proyección</button>
        </div>
        <div class="proj-list" id="projList"></div>
        <div class="proj-form" id="projForm" style="display:none;">
          <div class="proj-form-row">
            <input type="text" class="proj-name-input" id="projNameInput" placeholder="Nombre (ej. Optimista)">
          </div>
          <div class="proj-form-row">
            <span class="proj-adj-label">TTV ±%:</span>
            <input type="range" class="proj-ttv-slider" id="projTtvSlider" min="-30" max="30" step="5" value="15">
            <span class="proj-ttv-val" id="projTtvVal">+15%</span>
          </div>
          <div class="proj-form-row">
            <span class="proj-adj-label">Color:</span>
            <div class="proj-colors" id="projColors">
              <button class="col-btn active" data-color="#f59e0b" style="background:#f59e0b;" title="Ámbar"></button>
              <button class="col-btn" data-color="#ef4444" style="background:#ef4444;" title="Coral"></button>
              <button class="col-btn" data-color="#8b5cf6" style="background:#8b5cf6;" title="Violeta"></button>
              <button class="col-btn" data-color="#10b981" style="background:#10b981;" title="Verde"></button>
            </div>
          </div>
          <button class="btn-proj-confirm" id="btnProjConfirm">Añadir</button>
          <button class="btn-proj-cancel" id="btnProjCancel">Cancelar</button>
        </div>
      </div>
    </div>

    <!-- Estudio Comparativo de Modelos -->
    <div class="section-block" id="modelCompareSection" data-nav-sec="analisis">
      <div class="section-header">
        <h3 class="section-title">Estudio Comparativo de Modelos de Forecasting</h3>
        <button id="btnRunComparison" class="btn-secondary btn-sm">&#9654; Ejecutar comparativa</button>
      </div>
      <p class="chart-ctx">Compara los 8 algoritmos de forecasting sobre el horizonte de 24 meses. El algoritmo con menor desviaci&#243;n frente al ensemble se recomienda autom&#225;ticamente.</p>
      <div id="modelCompareResult" style="display:none">
        <div id="modelCompareChart"></div>
        <p class="model-compare-rec" id="modelCompareRec"></p>
      </div>
    </div>

    <!-- Portfolio matrix -->
    <div class="chart-section" data-nav-sec="analisis">
      <div class="chart-header">
        <span class="chart-title">Matriz de Portfolio: VAN vs TIR por Proyecto<button class="help-btn" data-help-id="scenarios">?</button></span>
        <span>
          <span style="font-size:10.5px;color:#5b6b7c;">Tama&#241;o = CAPEX · L&#237;nea roja = WACC</span>
          <button class="btn-expand" id="btnExpandPortfolio" title="Pantalla completa">&#10022;</button>
        </span>
      </div>
      <p class="chart-ctx">Cada burbuja es un proyecto. El eje X muestra la TIR (rentabilidad), el eje Y el VAN (valor creado). El tama&#241;o de la burbuja es proporcional al CAPEX invertido. La l&#237;nea roja marca el WACC — proyectos a su derecha crean valor.</p>
      <svg id="portfolioChart" class="svg-chart" viewBox="0 0 700 200" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;display:block;"></svg>
      <div class="chart-legend" id="portfolioLegend"></div>
    </div>

    <!-- P&L Bridge -->
    <div class="pl-bridge" id="plBridgeSection" data-nav-sec="pnl">
      <div class="pl-bridge-title">
        Puente P&amp;L — Vista Previa del Impacto por Unidad de Negocio
        <span class="pl-bridge-sub">Cifras que se inyectarán al pulsar "Sincronizar SAC"</span>
      </div>
      <div id="plBridgeContainer"></div>
    </div>

    <!-- Scenario comparison -->
    <div class="scenario-panel" id="scenarioPanel" style="display:none;" data-nav-sec="escenarios">
      <div class="scenario-header" id="scenarioHeader">Comparativa de Escenarios</div>
      <div id="scenarioSection" style="margin-bottom:12px;"></div>
      <div id="scenarioTableContainer"></div>
      <div id="scenKpiChartSection" style="display:none;margin-top:16px;">
        <div style="margin-bottom:8px;"><span style="font-weight:600;font-size:12px;color:#3d4f61;">Comparativa visual de KPIs</span><span style="font-size:10.5px;color:#94a3b8;margin-left:8px;">Activa/desactiva escenarios con \u{1F441} para actualizar</span></div>
        <svg id="scenKpiChart" class="svg-chart" viewBox="0 0 700 200" style="width:100%;height:auto;"></svg>
      </div>
    </div>

    <!-- Sensitivity heatmap -->
    <div class="heatmap-section" id="heatmapSection" data-nav-sec="analisis">
      <div class="heatmap-title">Sensibilidad: VAN Portfolio — Demanda TTV × Puesta en Marcha<button class="help-btn" data-help-id="heatmap">?</button></div>
      <p class="chart-ctx">Cada celda simula el VAN del portfolio combinando un nivel de demanda TTV (filas) con un retraso en la puesta en marcha (columnas). Verde = crea valor, rojo = destruye valor. La celda central es el escenario base actual.</p>
      <div id="heatmapContainer"></div>
      <div class="chart-legend" style="margin-top:6px;"><span class="legend-item"><span class="legend-rect" style="background:#107e3e"></span>VAN positivo</span><span class="legend-item" style="margin-left:12px;"><span class="legend-rect" style="background:#ffa726"></span>VAN neutral</span><span class="legend-item" style="margin-left:12px;"><span class="legend-rect" style="background:#bb0000"></span>VAN negativo</span></div>
    </div>

    <!-- Ranking PI & EVA -->
    <div class="ranking-section" id="rankingSection" data-nav-sec="analisis">
      <div class="ranking-title">Ranking de Proyectos — &#205;ndice de Rentabilidad (PI) &amp; EVA</div>
      <p class="chart-ctx">PI (&#205;ndice de Rentabilidad) = VAN / CAPEX. PI &gt; 0 crea valor por euro invertido. EVA = (TIR &#8722; WACC) &#215; CAPEX mide el valor econ&#243;mico a&#241;adido. Proyectos ordenados de mayor a menor PI.</p>
      <svg id="rankingChart" class="svg-chart" viewBox="0 0 700 160" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;display:block;"></svg>
      <div class="chart-legend" style="margin-top:6px;"><span class="legend-item"><span class="legend-rect" style="background:#107e3e"></span>PI positivo (crea valor)</span><span class="legend-item" style="margin-left:12px;"><span class="legend-rect" style="background:#bb0000"></span>PI negativo (destruye valor)</span></div>
    </div>

    <!-- Tornado Chart -->
    <div class="tornado-section" id="tornadoSection" data-nav-sec="analisis">
      <div class="tornado-title">An&#225;lisis de Sensibilidad — Tornado Chart (&#177;10% por par&#225;metro)<button class="help-btn" data-help-id="tornado">?</button></div>
      <p class="chart-ctx">Sensibilidad del VAN portfolio a una variaci&#243;n de &#177;10% en cada par&#225;metro. Las barras m&#225;s largas indican los drivers de mayor riesgo. Izquierda = impacto negativo (&#8722;10%), derecha = impacto positivo (+10%).</p>
      <svg id="tornadoChart" class="svg-chart" viewBox="0 0 700 200" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;display:block;"></svg>
      <div class="chart-legend" style="margin-top:6px;"><span class="legend-item"><span class="legend-rect" style="background:#107e3e"></span>+10% (optimista)</span><span class="legend-item" style="margin-left:12px;"><span class="legend-rect" style="background:#bb0000"></span>&#8722;10% (pesimista)</span><span class="legend-item" style="margin-left:12px;"><span class="legend-dash" style="border-color:#3b4a5c"></span>Valor base VAN</span></div>
    </div>

    <!-- Monte Carlo -->
    <div class="montecarlo-section" id="montecarloSection" data-nav-sec="montecarlo">
      <div class="montecarlo-title">Simulaci&#243;n Monte Carlo — VAN Portfolio (hasta 10.000 iteraciones)<button class="help-btn" data-help-id="montecarlo">?</button></div>
      <p class="chart-ctx">Distribuci&#243;n del VAN portfolio sobre iteraciones con perturbaci&#243;n gaussiana. P10/P50/P90 marcan los percentiles de riesgo. P(VAN&gt;0) indica la probabilidad de que el portfolio cree valor.</p>
      <div class="mc-profile-row">
        <span style="font-size:11px;color:#5b6b7c;font-weight:600;">Perfil:</span>
        <button class="mc-profile-pill" data-profile="pesimista">Pesimista</button>
        <button class="mc-profile-pill active" data-profile="base">Base</button>
        <button class="mc-profile-pill" data-profile="optimista">Optimista</button>
      </div>
      <div class="mc-iter-row">
        <span>Iteraciones:</span>
        <input type="number" class="mc-iter-input" id="mcIterInput" value="1000" min="100" max="10000" step="100"/>
      </div>
      <button class="btn-mc-run" id="btnMcRun">▶ Ejecutar Simulación</button>
      <svg id="montecarloChart" class="svg-chart" viewBox="0 0 700 160" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;display:block;"></svg>
      <div class="mc-percentiles" id="mcPercentiles"></div>
      <div class="mc-kpi-chips" id="mcKpiChips"></div>
      <div class="chart-legend" style="margin-top:6px;"><span class="legend-item"><span class="legend-line" style="background:#e53935"></span>P10 (pesimista)</span><span class="legend-item" style="margin-left:12px;"><span class="legend-line" style="background:#005BD3"></span>P50 (mediana)</span><span class="legend-item" style="margin-left:12px;"><span class="legend-line" style="background:#107e3e"></span>P90 (optimista)</span></div>
    </div>

    <!-- Mini-Gantt + Despliegue -->
    <div class="gantt-section" id="ganttSection" style="position:relative" data-nav-sec="planificacion">
      <div class="gantt-title">
        Planificaci&#243;n — Inicio y Perfil de Desembolso por Proyecto
        <button class="btn-gantt-addprj" id="btnGanttAddPrj">+ Nuevo Proyecto</button>
      </div>
      <p class="chart-ctx">Planificaci&#243;n temporal de cada proyecto. La barra muestra la duraci&#243;n de vida &#250;til desde el mes de inicio. La zona sombreada indica el periodo de rampa de maduraci&#243;n comercial.</p>
      <!-- Quick-add project form for Gantt -->
      <div class="gantt-quickform" id="ganttQuickForm" style="display:none;">
        <div class="gantt-qf-row">
          <div class="gantt-qf-field"><label>Nombre</label><input id="gqfName" type="text" placeholder="Nombre proyecto" maxlength="40"/></div>
          <div class="gantt-qf-field"><label>ID</label><input id="gqfId" type="text" placeholder="PRJ_XXX" maxlength="15"/></div>
          <div class="gantt-qf-field"><label>BU</label>
            <select id="gqfBu">
              <option value="BU1">BU1 Vacacional</option>
              <option value="BU3">BU3 Tour Op.</option>
              <option value="BU4">BU4 Banco Camas</option>
              <option value="BU5">BU5 Otros</option>
            </select>
          </div>
          <div class="gantt-qf-field"><label>Mes inicio</label><input id="gqfStart" type="number" value="1" min="1" max="60" step="1"/></div>
          <div class="gantt-qf-field"><label>Coste k&#8364;</label><input id="gqfCost" type="number" value="100" min="1" step="10"/></div>
          <div class="gantt-qf-field"><label>Vida (m)</label><input id="gqfLife" type="number" value="36" min="12" max="120" step="12"/></div>
          <div class="gantt-qf-field"><label>TTV k&#8364;</label><input id="gqfTtv" type="number" value="500" min="1" step="50"/></div>
        </div>
        <div class="gantt-qf-preview" id="gqfPreview"></div>
        <div class="gantt-qf-actions">
          <button class="btn-gqf-add" id="btnGqfAdd">&#10003; A&#241;adir Proyecto</button>
          <button class="btn-gqf-cancel" id="btnGqfCancel">&#215; Cancelar</button>
        </div>
      </div>
      <svg id="ganttChart" class="svg-chart" viewBox="0 0 700 160" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;display:block;"></svg>
      <div class="chart-legend" style="margin-top:6px;"><span class="legend-item"><span class="legend-rect" style="background:#005BD3;opacity:0.7"></span>Vida &#250;til</span><span class="legend-item" style="margin-left:12px;"><span class="legend-rect" style="background:#ffa726;opacity:0.5"></span>Rampa comercial</span></div>
      <div id="ganttTooltip"></div>
      <div id="prjExplorer" class="prj-explorer-panel" style="display:none">
        <div class="pex-header">
          <span id="pexName" class="pex-title"></span>
          <button id="pexClose" class="pex-close">&#215;</button>
        </div>
        <div class="pex-body">
          <div class="pex-row"><label class="pex-label">Mes inicio</label><input type="range" id="pexStartM" min="0" max="24" step="1" class="pex-slider"/><span id="pexStartMVal" class="pex-val"></span></div>
          <div class="pex-row"><label class="pex-label">Vida &#250;til (m)</label><input type="range" id="pexLife" min="12" max="60" step="6" class="pex-slider"/><span id="pexLifeVal" class="pex-val"></span></div>
          <div class="pex-row"><label class="pex-label">Rampa (global)</label><input type="range" id="pexRamp" min="0" max="12" step="6" class="pex-slider"/><span id="pexRampVal" class="pex-val"></span></div>
          <div class="pex-row"><label class="pex-label">Unidades</label><input type="range" id="pexUnits" min="1" max="20" step="1" class="pex-slider"/><span id="pexUnitsVal" class="pex-val"></span></div>
          <div class="pex-kpis" id="pexKpis"></div>
        </div>
      </div>
    </div>

    <!-- AI Copilot popup panel -->
    <div id="copilotPopup" class="copilot-popup" style="display:none">
      <div class="copilot-popup-header">
        <span class="copilot-icon">&#9830;</span>
        <span class="copilot-title">Joule</span>
        <span id="jouleBadgeModel" class="joule-model-badge"></span>
        <button id="copilotSettingsBtn" class="copilot-settings-btn" title="Configurar modelo IA">&#9881;</button>
        <button id="copilotClose" class="copilot-close">&#10005;</button>
      </div>
      <div id="copilotMessages" class="copilot-messages"></div>
      <div id="jouleCfgPanel" class="joule-cfg-panel" style="display:none">
        <label>Proveedor IA</label>
        <select id="jouleCfgProvider" class="joule-cfg-select">
          <option value="none">Sin IA externa (solo an&#225;lisis local)</option>
          <option value="btp">&#128311; SAP BTP AI Core &#8212; recomendado en SAC</option>
          <option value="groq">&#127381; Groq &mdash; gratis (Llama 3)</option>
          <option value="gemini">&#10024; Google Gemini &mdash; gratis</option>
          <option value="custom">Endpoint personalizado</option>
        </select>
        <div id="jouleCfgBtpHint" class="joule-cfg-free-hint" style="display:none">&#10003; <b>Mejor opci&#243;n para SAC</b> &mdash; usa dominios SAP de confianza (sin bloqueo CORS)</div>
        <div id="jouleCfgGroqHint" class="joule-cfg-free-hint" style="display:none">&#10003; Funciona desde el navegador &mdash; API key gratuita en <b>console.groq.com</b> &#8599;</div>
        <div id="jouleCfgGeminiHint" class="joule-cfg-free-hint" style="display:none">&#10003; Funciona desde el navegador &mdash; API key gratuita en <b>aistudio.google.com/apikey</b> &#8599;</div>
        <label id="jouleCfgKeyLabel">API Key / Client ID</label>
        <div class="joule-key-row">
          <input type="password" id="jouleCfgKey" class="joule-cfg-input" placeholder="sk-..."/>
          <div id="jouleCfgDot" class="joule-conn-dot" title="Estado de conexi&#243;n"></div>
        </div>
        <div id="jouleCfgStatusTxt" class="joule-conn-status"></div>
        <div id="jouleCfgBtpRow" style="display:none">
          <label>Auth URL</label>
          <input type="text" id="jouleCfgBtpAuthUrl" class="joule-cfg-input" placeholder="https://xxx.authentication.eu10.hana.ondemand.com"/>
          <label>Client Secret</label>
          <input type="password" id="jouleCfgBtpSecret" class="joule-cfg-input" placeholder="xxxx-xxxx-xxxx-xxxx$xxxx"/>
          <label>Deployment ID</label>
          <input type="text" id="jouleCfgBtpDeployId" class="joule-cfg-input" placeholder="d0xxxxxxxxxxxxxxxx"/>
        </div>
        <label id="jouleCfgModelLabel" style="display:block">Modelo</label>
        <select id="jouleCfgModel" class="joule-cfg-select">
          <option value="">&#8212; selecciona proveedor primero &#8212;</option>
        </select>
        <div id="jouleCfgEndpointRow" style="display:none">
          <label>Endpoint URL</label>
          <input type="text" id="jouleCfgEndpoint" class="joule-cfg-input" placeholder="https://..."/>
        </div>
        <button id="jouleCfgVerify" class="joule-cfg-verify">&#10003; Verificar conexi&#243;n</button>
        <button id="jouleCfgSave" class="joule-cfg-save">Guardar configuraci&#243;n</button>
      </div>
      <div class="copilot-suggestions">
        <button class="copilot-pill" data-prompt="&#191;Cu&#225;l es el proyecto con mejor TIR?">Mejor TIR</button>
        <button class="copilot-pill" data-prompt="&#191;Qu&#233; proyectos superan el payback objetivo?">Payback OK</button>
        <button class="copilot-pill" data-prompt="Resumen ejecutivo del portfolio">Resumen</button>
        <button class="copilot-pill" data-prompt="&#191;Cu&#225;l es el ranking de proyectos por VAN?">Ranking VAN</button>
      </div>
      <div class="copilot-input-row">
        <input type="text" id="copilotInput" class="copilot-input" placeholder="Pregunta sobre tu portfolio..."/>
        <button id="copilotSend" class="copilot-send">&#9654;</button>
      </div>
    </div>

    <!-- Floating help tooltip -->
    <div class="help-tooltip" id="helpTooltip"></div>

    <!-- Chart modal (full-screen) -->
    <div class="chart-modal" id="chartModal" style="display:none;">
      <div class="chart-modal-box">
        <div class="chart-modal-hdr">
          <span class="chart-modal-title" id="chartModalTitle">Gráfica</span>
          <button class="chart-modal-close" id="chartModalClose">✕ Cerrar</button>
        </div>
        <div id="chartModalBody" style="overflow:auto;"></div>
      </div>
    </div>

    <!-- Help overlay -->
    <div class="overlay-panel" id="helpOverlay">
      <div class="panel-box">
        <button class="panel-close" id="closeHelp">&#10005;</button>
        <div id="helpContent"></div>
      </div>
    </div>

    <!-- Brief overlay -->
    <div class="overlay-panel" id="briefOverlay">
      <div class="panel-box" style="width:540px;">
        <button class="panel-close" id="closeBrief">&#10005;</button>
        <h3 style="margin:0 0 14px;font-size:16px;color:#0a2e5c;">Resumen Ejecutivo — Comité de Inversiones</h3>
        <div class="brief-box" id="briefText">Generando…</div>
        <button class="btn-copy" id="btnCopyBrief">Copiar al portapapeles</button>
      </div>
    </div>

    <!-- Changelog overlay -->
    <div class="overlay-panel" id="changelogOverlay">
      <div class="panel-box">
        <button class="panel-close" id="closeChangelog">&#10005;</button>
        <div id="changelogContent"></div>
      </div>
    </div>

    <div class="toast" id="toastMsg"></div>
  `;

  /* ── Default project data ─────────────────────────────────────────────────── */
  var DEFAULT_PROJECTS = [
    { id:"PRJ_FLAGSHIP",   name:"Reforma Oficinas Flagship",       bu:"BU1", buName:"Vacacional",      buType:"physical", time:"202601", units:4,  maxUnits:15, unitCost:120, maxCost:250, usefulLife:60, ttvPerUnit:800,  enabled:true, startMonth:1, disbProfile:"upfront", financingType:"capex" },
    { id:"PRJ_CORNER_ECI", name:"Corners Centros El Corte Inglés", bu:"BU1", buName:"Vacacional",      buType:"physical", time:"202602", units:10, maxUnits:30, unitCost:45,  maxCost:100, usefulLife:60, ttvPerUnit:450,  enabled:true, startMonth:1, disbProfile:"upfront", financingType:"capex" },
    { id:"PRJ_MOTOR_WEB",  name:"Motor Reservas Web / App",        bu:"BU3", buName:"Tour Operadores", buType:"digital",  time:"202601", units:1,  maxUnits:5,  unitCost:280, maxCost:500, usefulLife:36, ttvPerUnit:5000, enabled:true, startMonth:1, disbProfile:"upfront", financingType:"capex" },
    { id:"PRJ_API_XML",    name:"Integración XML Proveedores",      bu:"BU4", buName:"Banco de Camas",  buType:"digital",  time:"202603", units:2,  maxUnits:10, unitCost:95,  maxCost:200, usefulLife:36, ttvPerUnit:1200, enabled:true, startMonth:1, disbProfile:"upfront", financingType:"capex" }
  ];
  var BU_COLORS  = { "BU1":"#1870A4", "BU2":"#107E3E", "BU3":"#0A6E6E", "BU4":"#6C3B8C", "BU5":"#C77300" };
  var SLOT_COLORS = ["#1870A4","#0A6E6E","#6C3B8C","#C77300","#0d6e44","#9b1c1c","#1e3a8a","#854d0e"];
  function getBuColor(bu, customBUs) {
    if (customBUs && customBUs[bu]) return customBUs[bu].color;
    return BU_COLORS[bu] || "#64748b";
  }
  function getBuName(bu, customBUs) {
    if (customBUs && customBUs[bu]) return customBUs[bu].name;
    var names = { BU1:"Vacacional", BU3:"Tour Operadores", BU4:"Banco de Camas", BU5:"Otros" };
    return names[bu] || bu;
  }
  var ALGO_COLORS = { base:"#64748b", holt_winters:"#f59e0b", damped:"#8b5cf6", wma:"#06b6d4", arima_seas:"#ec4899", log_sat:"#10b981", exp_aggr:"#ef4444", ensemble:"#3b82f6" };
  var ALGO_DESC   = { base:"Base lineal", holt_winters:"Holt-Winters", damped:"Amortiguado", wma:"Media Móvil (WMA)", arima_seas:"ARIMA Estacional", log_sat:"Saturación Log.", exp_aggr:"Exponencial Agresivo", ensemble:"Ensemble" };
  var ALGO_EXPLAIN = {
    base:        "Proyección lineal simple. Extiende la tendencia histórica en línea recta. Útil como referencia base, pero no captura estacionalidad.",
    holt_winters:"Suavizado exponencial triple. Modela nivel + tendencia + estacionalidad. Ideal para datos con patrones cíclicos repetitivos.",
    damped:      "Holt-Winters amortiguado. Reduce progresivamente la tendencia a largo plazo. Más conservador que HW para horizontes extensos.",
    wma:         "Media móvil ponderada. Da más peso a los datos recientes. Simple y robusto, bueno cuando la tendencia es estable.",
    arima_seas:  "ARIMA estacional (SARIMA). Modela autocorrelaciones y estacionalidad multiplicativa. Preciso pero sensible a outliers.",
    log_sat:     "Curva logística de saturación. Modela crecimiento que se frena al acercarse a un techo máximo (p.ej. penetración de mercado).",
    exp_aggr:    "Crecimiento exponencial agresivo. Asume aceleración continua. Apropiado solo en fases iniciales de alto crecimiento.",
    ensemble:    "Media ponderada de todos los algoritmos. Reduce el sesgo individual de cada modelo. Recomendado para decisiones con alta incertidumbre."
  };

  /* ── Web Component ───────────────────────────────────────────────────────── */
  class VeciCapexSimulatorV2 extends HTMLElement {
    constructor() {
      super();
      this._shadowRoot = this.attachShadow({ mode:"open" });
      this._shadowRoot.appendChild(template.content.cloneNode(true));
      this._props = { budgetCap:1500, netMarginRate:0.12, discountRate:0.08, paybackTarget:18, growthRate:0, riskFactor:0, opexRate:0, rampUpMonths:0, taxShield:false, inflationRate:0, taxRate:0, residualValuePct:0, workingCapitalPct:0, churnRate:0 };
      this._projects = JSON.parse(JSON.stringify(DEFAULT_PROJECTS));
      this._scenarios = [];
      this._customBUs = {};
      this._editingScenIdx = -1;
      this._projections = [];
      this._activeProj = { name:"", ttvMult:1.15, color:"#f59e0b" };
      this._prevKpis = {};
      this._lastChangedProjectId = "PRJ_FLAGSHIP";
      this._allSectionsCollapsed = false;
      this._baseCapex = DEFAULT_PROJECTS.reduce(function(a,p){return a+p.units*p.unitCost;},0);
      this._totals = {};
      this._theme = "light";
      this._cfRange = 60;
      this._cfRangeStart = 0;
      this._cfRangeEnd   = 0;
      this._cfGranularity = "M";
      this._cfSliderInited = false;
      this._jouleLlmCfg = { provider: "none", apiKey: "", model: "", endpoint: "" };
      this._cfShowPortfolio = false;
      this._cfShowAmort = false;
      this._forecastMethod = "holt_winters";
      this._mcProfile = "base";
      this._mcP10 = 0; this._mcP50 = 0; this._mcP90 = 0;
      this._mcProbPos = 0; this._mcProbPayback = 0; this._forecastMAPE = 0;
      this._taxShieldRate = 0.25;
      this._recommendedForecastMethod = "";
      this._modelCompareResults = [];
      this._comparedMethods = [];
      this._shadowRoot.getElementById("sapLogo").innerHTML = SAP_LOGO_SVG;
      this._shadowRoot.getElementById("helpContent").innerHTML = HELP_CONTENT;
      this._shadowRoot.getElementById("changelogContent").innerHTML = CHANGELOG_CONTENT;
      this._bindEvents();
      this._render();
      this._runModelComparison(); // run once to auto-select recommended algorithm
    }

    onCustomWidgetBeforeUpdate(c) { this._props = Object.assign({}, this._props, c); }
    onCustomWidgetAfterUpdate(c) {
      var self = this; // BUG11 FIX: capture 'this' for use inside forEach callbacks
      if (c.budgetCap !== undefined) { this._shadowRoot.getElementById("budgetCapInput").value = c.budgetCap; this._shadowRoot.getElementById("capLimitInline").value = c.budgetCap; }
      if (c.discountRate !== undefined)   this._shadowRoot.getElementById("discRateInput").value = (c.discountRate*100).toFixed(1);
      if (c.paybackTarget !== undefined)  this._shadowRoot.getElementById("paybackTargetInput").value = c.paybackTarget;
      if (c.netMarginRate !== undefined)  this._shadowRoot.getElementById("netMarginInput").value = (c.netMarginRate*100).toFixed(1);
      if (c.growthRate !== undefined)     this._shadowRoot.getElementById("growthRateInput").value = (c.growthRate*100).toFixed(1);
      if (c.riskFactor !== undefined)     this._shadowRoot.getElementById("riskFactorInput").value = (c.riskFactor*100).toFixed(0);
      if (c.opexRate !== undefined)       this._shadowRoot.getElementById("opexRateInput").value = (c.opexRate*100).toFixed(0);
      if (c.rampUpMonths !== undefined) {
        var sr = this._shadowRoot;
        [0,6,12].forEach(function(v) {
          var btn = sr.getElementById("rampBtn"+v);
          if (btn) btn.classList.toggle("active", v===c.rampUpMonths);
        });
      }
      if (c.forecastMethod !== undefined) { this._forecastMethod = c.forecastMethod; }
      // v3.8.0 advanced props
      var advInputs = {
        inflationRate: "inflationRateInput", taxRate: "taxRateInput",
        residualValuePct: "residualValuePctInput", workingCapitalPct: "workingCapitalPctInput",
        churnRate: "churnRateInput"
      };
      var sr2 = this._shadowRoot;
      Object.keys(advInputs).forEach(function(key) {
        if (c[key] !== undefined) {
          self._props[key] = c[key];
          var el = sr2.getElementById(advInputs[key]);
          if (el) el.value = (c[key] * 100).toFixed(1);
        }
      });
      this._recalculate();
    }

    _bindEvents() {
      var self = this;
      var $ = function (id) { return self._shadowRoot.getElementById(id); };

      $("budgetCapInput").addEventListener("input",     function(e){ self._props.budgetCap = Number(e.target.value)||1500; $("capLimitInline").value = self._props.budgetCap; self._recalculate(); });
      $("capLimitInline").addEventListener("input",     function(e){ self._props.budgetCap = Number(e.target.value)||1500; $("budgetCapInput").value = self._props.budgetCap; self._recalculate(); });
      $("discRateInput").addEventListener("input",      function(e){ self._props.discountRate = (Number(e.target.value)||8)/100; self._recalculate(); });
      $("paybackTargetInput").addEventListener("input", function(e){ self._props.paybackTarget = Number(e.target.value)||18; self._recalculate(); });
      $("netMarginInput").addEventListener("input",     function(e){ self._props.netMarginRate = (Number(e.target.value)||12)/100; self._recalculate(); });
      $("growthRateInput").addEventListener("input",    function(e){ self._props.growthRate = (Number(e.target.value)||0)/100; self._recalculate(); });
      $("riskFactorInput").addEventListener("input",    function(e){ self._props.riskFactor = (Number(e.target.value)||0)/100; self._recalculate(); });
      $("opexRateInput").addEventListener("input",      function(e){ self._props.opexRate = (Number(e.target.value)||0)/100; self._recalculate(); });

      /* Ramp-up pills */
      [0,6,12].forEach(function(v) {
        self._shadowRoot.getElementById("rampBtn" + v).addEventListener("click", function() {
          self._props.rampUpMonths = v;
          [0,6,12].forEach(function(x){ self._shadowRoot.getElementById("rampBtn"+x).classList.toggle("active", x===v); });
          self._recalculate();
        });
      });

      $("btnReset").addEventListener("click", function(){
        self._projects = JSON.parse(JSON.stringify(DEFAULT_PROJECTS));
        self._render(); self._showToast("Escenario restaurado a Budget Base (1.400 k€)");
        self._dispatchSacEvent("onChange");
      });
      $("btnSync").addEventListener("click", function(){
        self._showToast("Sincronizando 4 proyectos con VECI_CAPEX…");
        self._dispatchSacEvent("onSyncToSac");
      });
      $("btnExportCsv").addEventListener("click",    function(){ self._exportToCSV(); });
      $("btnBrief").addEventListener("click",        function(){ self._openBrief(); });
      $("btnCopyBrief").addEventListener("click",    function(){ self._copyBrief(); });
      $("closeBrief").addEventListener("click",      function(){ $("briefOverlay").classList.remove("active"); });
      $("briefOverlay").addEventListener("click",    function(e){ if(e.target===$("briefOverlay")) $("briefOverlay").classList.remove("active"); });
      $("btnHelp").addEventListener("click",         function(){ $("helpOverlay").classList.toggle("active"); });
      $("closeHelp").addEventListener("click",       function(){ $("helpOverlay").classList.remove("active"); });
      $("helpOverlay").addEventListener("click",     function(e){ if(e.target===$("helpOverlay")) $("helpOverlay").classList.remove("active"); });
      $("btnVersion").addEventListener("click",      function(){ $("changelogOverlay").classList.toggle("active"); });
      $("closeChangelog").addEventListener("click",  function(){ $("changelogOverlay").classList.remove("active"); });
      $("changelogOverlay").addEventListener("click",function(e){ if(e.target===$("changelogOverlay")) $("changelogOverlay").classList.remove("active"); });

      $("btnOptimize").addEventListener("click", function(){ self._autoOptimize(); });

      $("btnSaveScen").addEventListener("click", function(){
        var name = ($("scenNameInput").value||"").trim() || ("Escenario "+(self._scenarios.length+1));
        self._saveScenario(name);
      });

      /* Projection panel */
      $("btnAddProj").addEventListener("click", function(){
        if (self._projections.length >= 4) { self._showToast("Máximo 4 proyecciones simultáneas"); return; }
        $("projForm").style.display = "";
        $("projNameInput").value = "";
        $("projTtvSlider").value = "15";
        $("projTtvVal").textContent = "+15%";
        self._activeProj = { name:"", ttvMult:1.15, color:"#f59e0b" };
        var colBtns = self._shadowRoot.querySelectorAll("#projColors .col-btn");
        colBtns.forEach(function(b,i){ b.classList.toggle("active",i===0); });
      });
      $("projTtvSlider").addEventListener("input", function(e){
        var val = Number(e.target.value);
        $("projTtvVal").textContent = (val>=0?"+":"")+val+"%";
        self._activeProj.ttvMult = 1 + val/100;
      });
      self._shadowRoot.querySelectorAll("#projColors .col-btn").forEach(function(btn){
        btn.addEventListener("click", function(){
          self._shadowRoot.querySelectorAll("#projColors .col-btn").forEach(function(b){ b.classList.remove("active"); });
          btn.classList.add("active");
          self._activeProj.color = btn.dataset.color;
        });
      });
      $("btnProjConfirm").addEventListener("click", function(){
        var name = ($("projNameInput").value||"").trim() || ("Proyección "+(self._projections.length+1));
        self._activeProj.name = name;
        self._activeProj.id = "proj_"+Date.now();
        self._projections.push(JSON.parse(JSON.stringify(self._activeProj)));
        $("projForm").style.display = "none";
        self._recalculate();
      });
      $("btnProjCancel").addEventListener("click", function(){
        $("projForm").style.display = "none";
      });

      /* Legend hover – highlight/dim curves (event delegation) */
      var legendEl = self._shadowRoot.getElementById("cfLegend");
      legendEl.addEventListener("mouseover", function(e){
        var item = e.target.closest("[data-di]");
        if (!item) return;
        var di = Number(item.dataset.di);
        var total = self._cfHoverData ? self._cfHoverData.curves.length : 4;
        for (var i=0; i<total; i++){
          var isMine = (i===di);
          ["cfCurvePath","cfCurveArea","cfCurveBand"].forEach(function(prefix){
            var el = self._shadowRoot.getElementById(prefix+i);
            if (el) el.setAttribute("opacity", isMine?"1":"0.12");
          });
        }
      });
      legendEl.addEventListener("mouseleave", function(){
        var total = self._cfHoverData ? self._cfHoverData.curves.length : 4;
        for (var i=0; i<total; i++){
          ["cfCurvePath","cfCurveArea","cfCurveBand"].forEach(function(prefix){
            var el = self._shadowRoot.getElementById(prefix+i);
            if (el) el.removeAttribute("opacity");
          });
        }
      });
      /* Legend delete projection (event delegation) */
      legendEl.addEventListener("click", function(e){
        var delBtn = e.target.closest(".legend-del-proj");
        if (!delBtn) return;
        e.stopPropagation();
        self._projections = self._projections.filter(function(p){ return p.id!==delBtn.dataset.id; });
        self._recalculate();
      });

      /* Theme switcher */

      /* ── v4.0.3 Collapse / Expand all sections ── */
      $("btnCollapseAll").addEventListener("click", function() {
        self._allSectionsCollapsed = !self._allSectionsCollapsed;
        var collapsibles = self._shadowRoot.querySelectorAll(
          ".chart-section, .section-block, .gantt-section, .montecarlo-section, " +
          ".ranking-section, .tornado-section, .heatmap-section, .scenario-panel, " +
          ".pl-bridge, .budget-cap-box"
        );
        collapsibles.forEach(function(el) {
          el.classList.toggle("section-collapsed", self._allSectionsCollapsed);
        });
        this.textContent = self._allSectionsCollapsed ? "\u229e" : "\u2862";
        this.title = self._allSectionsCollapsed
          ? "Expandir todas las secciones"
          : "Colapsar todas las secciones";
      });
      $("themeLight").addEventListener("click", function(){ self._applyTheme("light"); });
      $("themeDark").addEventListener("click",  function(){ self._applyTheme("dark"); });
      $("themeVeci").addEventListener("click",  function(){ self._applyTheme("veci"); });


      /* CF curve toggles */
      $("cfTogglePortfolio").addEventListener("click", function(){
        self._cfShowPortfolio = !self._cfShowPortfolio;
        this.classList.toggle("active", self._cfShowPortfolio);
        self._recalculate();
      });
      $("cfToggleAmort").addEventListener("click", function(){
        self._cfShowAmort = !self._cfShowAmort;
        this.classList.toggle("active", self._cfShowAmort);
        self._recalculate();
      });

      /* Chart expand (full-screen modal) */
      $("btnExpandCf").addEventListener("click",         function(){ self._openModal("cfChart",        "Curvas de Flujo de Caja Acumulado (k€)"); });
      $("btnExpandCapex").addEventListener("click",      function(){ self._openModal("capexChart",      "CAPEX por Proyecto y Unidad de Negocio (k€)"); });
      if ($("btnExpandPortfolio")) $("btnExpandPortfolio").addEventListener("click", function(){ self._openModal("portfolioChart", "Matriz VAN vs TIR — Portfolio (k€)"); });

      /* Modal close */
      $("chartModalClose").addEventListener("click", function(){
        $("chartModal").style.display = "none";
        $("chartModalBody").innerHTML = "";
      });
      $("chartModal").addEventListener("click", function(e){
        if (e.target === $("chartModal")) {
          $("chartModal").style.display = "none";
          $("chartModalBody").innerHTML = "";
        }
      });

      /* Scenario visibility toggle + delete — event delegation on comparison panel */
      self._shadowRoot.getElementById("scenarioPanel").addEventListener("click", function(e){
        var visBtn = e.target.closest(".scen-vis-btn");
        if (visBtn) {
          e.stopPropagation();
          var idx = Number(visBtn.dataset.idx);
          if (self._scenarios[idx]) {
            self._scenarios[idx].active = !self._scenarios[idx].active;
            self._renderScenarioComparison();
            self._renderCashFlowChart();
            self._renderChart();
          }
          return;
        }
      });

      /* Escudo Fiscal toggle */
      $("taxShieldChk").addEventListener("change", function(){
        self._props.taxShield = this.checked;
        self._recalculate();
      });

      /* Go/No-Go toggle (event delegation on projectsGrid) */
      self._shadowRoot.getElementById("projectsGrid").addEventListener("change", function(e){
        var goChk = e.target.closest(".go-chk");
        var finRadio = e.target.closest(".fin-radio");
        var startSel = e.target.closest(".start-month-sel");
        var disbSel = e.target.closest(".disb-profile-sel");
        if (goChk) {
          var i = Number(goChk.dataset.idx);
          self._projects[i].enabled = goChk.checked;
          var card = self._shadowRoot.querySelector('[data-prjidx="'+i+'"]');
          if (card) card.classList.toggle("prj-disabled", !goChk.checked);
          self._recalculate();
        } else if (finRadio) {
          var i2 = Number(finRadio.dataset.idx);
          self._projects[i2].financingType = finRadio.value;
          self._recalculate();
        } else if (startSel) {
          var i3 = Number(startSel.dataset.idx);
          self._projects[i3].startMonth = Number(startSel.value);
          self._recalculate();
        } else if (disbSel) {
          var i4 = Number(disbSel.dataset.idx);
          self._projects[i4].disbProfile = disbSel.value;
          self._recalculate();
        }
      });

      /* Duplicate project button on card */
      self._shadowRoot.getElementById("projectsGrid").addEventListener("click", function(e) {
        var cloneBtn = e.target.closest(".prj-clone-btn");
        if (cloneBtn) {
          if (self._projects.length >= 8) { self._showToast("Límite de 8 proyectos — elimina uno para duplicar"); return; }
          var prjId = cloneBtn.getAttribute("data-prj-id");
          var origPrj = null;
          self._projects.forEach(function(p) { if (p.id === prjId) origPrj = p; });
          if (!origPrj) return;
          var cl = JSON.parse(JSON.stringify(origPrj));
          cl.id = "PRJ_CLONE" + (self._projects.length + 1);
          cl.name = origPrj.name + " (copia)";
          cl._tir = 0; cl._van = 0; cl._payback = 0;
          self._projects.push(cl);
          self._recalculate();
          self._render();
          self._showToast("Proyecto \"" + cl.name + "\" duplicado");
        }
      });

      /* +Nuevo Proyecto */
      $("btnNewProject").addEventListener("click", function(){
        if (self._projects.length >= 8) { self._showToast("Máximo 8 proyectos"); return; }
        $("newProjectForm").style.display = "block";
      });
      $("btnNpCancel").addEventListener("click", function(){
        $("newProjectForm").style.display = "none";
      });
      $("btnNpConfirm").addEventListener("click", function(){
        var name = $("npName").value.trim() || "Nuevo Proyecto";
        var id = ($("npId").value.trim() || "PRJ_NEW").toUpperCase().replace(/[^A-Z0-9_]/g,"_");
        var buSel = $("npBu").value;
        var buName = { BU1:"Vacacional", BU3:"Tour Operadores", BU4:"Banco de Camas", BU5:"Otros" }[buSel] || buSel;
        var cost = Number($("npCost").value) || 100;
        var life = Number($("npLife").value) || 36;
        var ttv = Number($("npTtv").value) || 500;
        var buType = $("npType").value;
        self._projects.push({
          id: id, name: name, bu: buSel, buName: buName, buType: buType,
          time: "202601", units: 1, maxUnits: 10, unitCost: cost, maxCost: cost * 2.5,
          usefulLife: life, ttvPerUnit: ttv, enabled: true, startMonth: 1,
          disbProfile: "upfront", financingType: "capex"
        });
        $("newProjectForm").style.display = "none";
        $("npName").value = ""; $("npId").value = "";
        self._render();
      });

      /* Monte Carlo run button */
      $("btnMcRun").addEventListener("click", function(){ self._runMonteCarlo(); });

      /* Forecast select */
      $("forecastSelect").addEventListener("change", function(e){
        self._forecastMethod = e.target.value;
        self._calcForecastMAPE();
        self._recalculate();
        self._dispatchSacEvent("onChange");
      });

      /* MC profile pills */
      self._shadowRoot.querySelectorAll(".mc-profile-pill").forEach(function(pill){
        pill.addEventListener("click", function(){
          self._mcProfile = this.dataset.profile;
          self._shadowRoot.querySelectorAll(".mc-profile-pill").forEach(function(p){ p.classList.remove("active"); });
          this.classList.add("active");
        });
      });

      /* Contextual help buttons (event delegation on shadow root) */
      var helpTooltip = $("helpTooltip");
      self._shadowRoot.addEventListener("click", function(e){
        var btn = e.target.closest(".help-btn");
        if (btn) {
          e.stopPropagation();
          var id = btn.dataset.helpId;
          var texts = {
            capex: "Barras CAPEX: cada barra muestra la inversión total por proyecto y su peso sobre el techo. El color indica la BU. Pasa el ratón para ver el detalle.",
            cf: "Curvas de flujo de caja acumulado: muestran el retorno mensual desde el primer desembolso. El cruce de cero marca el Payback. Usa las pills para cambiar el horizonte temporal.",
            montecarlo: "Monte Carlo: simula hasta 10.000 escenarios perturbando margen neto, riesgo y crecimiento. Perfil Base es el caso estándar; Pesimista usa mayor dispersión; Optimista menor. P10/P50/P90 son los percentiles del VAN.",
            tornado: "Tornado: muestra la sensibilidad del VAN portfolio ante variaciones ±10% en cada parámetro global. La barra más larga indica el factor de mayor impacto.",
            scenarios: "Matriz VAN vs TIR: cada burbuja es un proyecto (tamaño = CAPEX). Los proyectos sobre la línea WACC son los que más valor crean. El cuadrante superior-derecho es el ideal.",
            heatmap: "Heatmap 2D: cruza dos factores externos (demanda TTV y retraso de lanzamiento) para ver cómo varía el VAN portfolio. Verde = positivo, rojo = negativo."
          };
          var text = texts[id] || "Sin descripción.";
          var rect = btn.getBoundingClientRect();
          var hostRect = self.getBoundingClientRect();
          helpTooltip.textContent = text;
          helpTooltip.style.top = (rect.bottom - hostRect.top + 6) + "px";
          helpTooltip.style.left = Math.min(rect.left - hostRect.left, hostRect.width - 290) + "px";
          helpTooltip.classList.toggle("visible");
          setTimeout(function(){ helpTooltip.classList.remove("visible"); }, 4000);
          return;
        }
        helpTooltip.classList.remove("visible");
      });

      /* AI Copilot FAB */
      $("copilotFab").addEventListener("click", function(){
        var popup = $("copilotPopup");
        var isOpen = popup.style.display !== "none";
        popup.style.display = isOpen ? "none" : "flex";
        if (!isOpen && $("copilotMessages").children.length === 0) {
          self._copilotAddMessage("assistant", "Hola &#128075; Soy Joule, tu asistente de inversiones. Puedes preguntarme sobre los proyectos del portfolio, TIR, VAN, payback o pedirme un resumen ejecutivo.");
        }
      });
      $("copilotClose").addEventListener("click", function(){ $("copilotPopup").style.display = "none"; });
      $("copilotSend").addEventListener("click", function(){ self._copilotHandleInput(); });
      $("copilotInput").addEventListener("keydown", function(e){ if (e.key === "Enter") self._copilotHandleInput(); });
      self._shadowRoot.querySelectorAll(".copilot-pill").forEach(function(pill){
        pill.addEventListener("click", function(){
          $("copilotInput").value = this.dataset.prompt;
          self._copilotHandleInput();
        });
      });
      self._initJouleCfg();

      /* Tax shield IS rate */
      $("taxShieldRateInput").addEventListener("change", function(){
        var val = parseFloat(this.value);
        if (!isNaN(val) && val >= 1 && val <= 50) {
          self._taxShieldRate = val / 100;
          self._recalculate();
        }
      });

      /* ── v3.8.0 Advanced global params ── */
      $("btnAdvParams").addEventListener("click", function(){
        var panel = $("finParamsAdvanced");
        var open = panel.classList.toggle("open");
        this.innerHTML = open
          ? "&#9881; Par&#225;metros avanzados &#9650;"
          : "&#9881; Par&#225;metros avanzados &#9660;";
      });
      $("inflationRateInput").addEventListener("input",    function(e){ self._props.inflationRate    = (Number(e.target.value)||0)/100; self._recalculate(); });
      $("taxRateInput").addEventListener("input",         function(e){ self._props.taxRate           = (Number(e.target.value)||0)/100; self._recalculate(); });
      $("residualValuePctInput").addEventListener("input",function(e){ self._props.residualValuePct  = (Number(e.target.value)||0)/100; self._recalculate(); });
      $("workingCapitalPctInput").addEventListener("input",function(e){ self._props.workingCapitalPct= (Number(e.target.value)||0)/100; self._recalculate(); });
      $("churnRateInput").addEventListener("input",       function(e){ self._props.churnRate         = (Number(e.target.value)||0)/100; self._recalculate(); });

      /* Model comparison */
      $("btnRunComparison").addEventListener("click", function(){ self._runModelComparison(); });

      /* Nav bar + Gantt quick form */
      self._initNavBar();
      self._initGanttQuickForm();
    }

    _applyTheme(theme) {
      var self = this;
      var $ = function(id){ return self._shadowRoot.getElementById(id); };
      this._theme = theme;
      this.setAttribute("data-theme", theme === "light" ? "" : theme);
      if (theme === "light") this.removeAttribute("data-theme");
      else this.setAttribute("data-theme", theme);
      ["themeLight","themeDark","themeVeci"].forEach(function(id){
        var btn = $(id);
        if (btn) btn.classList.remove("active");
      });
      var activeId = theme === "dark" ? "themeDark" : theme === "veci" ? "themeVeci" : "themeLight";
      var activeBtn = $(activeId);
      if (activeBtn) activeBtn.classList.add("active");
      this._recalculate();
    }

    _tc(light, dark) {
      return this._theme === "dark" ? dark : light;
    }

    _initNavBar() {
      var self = this;
      var tabs = self._shadowRoot.querySelectorAll(".sac-nav-tab");
      tabs.forEach(function(tab) {
        tab.addEventListener("click", function() {
          self._setNavSection(tab.getAttribute("data-nav"));
        });
      });
      self._setNavSection("proyectos");
    }

    _setNavSection(active) {
      var self = this;
      var tabs = self._shadowRoot.querySelectorAll(".sac-nav-tab");
      tabs.forEach(function(tab) {
        tab.classList.toggle("active", tab.getAttribute("data-nav") === active);
      });
      var secs = self._shadowRoot.querySelectorAll("[data-nav-sec]");
      secs.forEach(function(sec) {
        sec.style.display = (sec.getAttribute("data-nav-sec") === active) ? "" : "none";
      });
      /* scenarioPanel only shows in escenarios tab if there are saved scenarios */
      if (active === "escenarios") {
        var sp = self._shadowRoot.getElementById("scenarioPanel");
        if (sp && self._scenarios && self._scenarios.length === 0) {
          sp.style.display = "none";
        }
      }
    }

    _initGanttQuickForm() {
      var self = this;
      var $ = function(id){ return self._shadowRoot.getElementById(id); };
      var toggleForm = function(show) {
        $("ganttQuickForm").style.display = show ? "block" : "none";
      };
      $("btnGanttAddPrj").addEventListener("click", function() {
        toggleForm($("ganttQuickForm").style.display === "none" || $("ganttQuickForm").style.display === "");
        self._gqfUpdatePreview();
      });
      $("btnGqfCancel").addEventListener("click", function() { toggleForm(false); });

      var inputIds = ["gqfName","gqfId","gqfBu","gqfStart","gqfCost","gqfLife","gqfTtv"];
      inputIds.forEach(function(id) {
        var el = $(id);
        if (el) el.addEventListener("input", function() { self._gqfUpdatePreview(); });
        if (el) el.addEventListener("change", function() { self._gqfUpdatePreview(); });
      });

      $("btnGqfAdd").addEventListener("click", function() {
        var name = $("gqfName").value.trim();
        var id   = $("gqfId").value.trim().toUpperCase() || ("PRJ_" + (self._projects.length + 1));
        var bu   = $("gqfBu").value;
        var startM = parseInt($("gqfStart").value, 10) || 1;
        var cost = parseFloat($("gqfCost").value) || 100;
        var life = parseInt($("gqfLife").value, 10) || 36;
        var ttv  = parseFloat($("gqfTtv").value) || 500;
        if (!name) { self._showToast("Introduce un nombre para el proyecto"); return; }
        var units = Math.round(cost / 10) || 1;
        var buMap = { BU1:"Viajes Retail", BU2:"MICE & Empresas", BU3:"Cruceros & Paquetes", BU4:"Digital & Plataformas", BU5:"Inmuebles & Activos" };
        var newPrj = {
          id: id, name: name, bu: bu, buName: buMap[bu] || bu, buType: "physical",
          units: units, unitCost: Math.round(cost / units), usefulLife: life,
          ttvPerUnit: ttv, startMonth: startM, rampUp: Math.min(6, Math.round(life / 6)),
          maxUnits: units * 2, maxCost: Math.round(cost / units) * 3,
          enabled: true, disbProfile: "upfront", financingType: "capex"
        };
        self._projects.push(newPrj);
        self._render();
        self._recalculate();
        toggleForm(false);
        $("gqfName").value = ""; $("gqfId").value = "";
        self._showToast("Proyecto \"" + name + "\" añadido al portfolio");
        /* switch to analisis tab to show charts */
        self._setNavSection("analisis");
      });
    }

    _gqfUpdatePreview() {
      var self = this;
      var $ = function(id){ return self._shadowRoot.getElementById(id); };
      var name  = $("gqfName").value.trim() || "Nuevo Proyecto";
      var cost  = parseFloat($("gqfCost").value) || 100;
      var life  = parseInt($("gqfLife").value, 10) || 36;
      var ttv   = parseFloat($("gqfTtv").value) || 500;
      var start = parseInt($("gqfStart").value, 10) || 1;
      var dr    = self._props.discountRate || 0.08;
      var nm    = self._props.netMarginRate || 0.18;
      var rev   = ttv * nm;
      var npv   = 0;
      for (var m = 1; m <= life; m++) {
        var cf = rev - (m === 1 ? cost : 0);
        npv += cf / Math.pow(1 + dr / 12, m);
      }
      var payback = cost / (rev / 12);
      var preview = $("gqfPreview");
      if (preview) {
        preview.innerHTML =
          "<span><b>" + name + "</b> &nbsp;|&nbsp; " +
          "Inicio: M" + start + " &nbsp;|&nbsp; " +
          "CAPEX: <b>" + fmt(cost, 0) + " k€</b> &nbsp;|&nbsp; " +
          "Vida: " + life + " m &nbsp;|&nbsp; " +
          "VAN estimado: <b style=\"color:" + (npv >= 0 ? "#107E3E" : "#BB0000") + "\">" + (npv >= 0 ? "+" : "") + fmt(npv, 0) + " k€</b> &nbsp;|&nbsp; " +
          "Payback: ~" + fmt(payback, 1) + " m" +
          "</span>";
      }
    }

    _openModal(svgId, title) {
      var self = this;
      var $ = function(id){ return self._shadowRoot.getElementById(id); };
      var srcSvg = $(svgId);
      if (!srcSvg) return;
      var clone = srcSvg.cloneNode(true);
      clone.removeAttribute("id");
      clone.setAttribute("width",  "100%");
      clone.setAttribute("height", "100%");
      clone.style.maxWidth  = "none";
      clone.style.width     = "100%";
      $("chartModalTitle").textContent = title;
      $("chartModalBody").innerHTML = "";
      $("chartModalBody").appendChild(clone);
      $("chartModal").style.display = "flex";
    }

    _renderHeatmap() {
      var self    = this;
      var $       = function(id){ return self._shadowRoot.getElementById(id); };
      var ctr     = $("heatmapContainer");
      if (!ctr) return;

      var ttvMults  = [0.85, 1.00, 1.15];
      var delays    = [0, 3, 6];
      var cells     = [];
      var vanValues = [];

      ttvMults.forEach(function(tm){
        delays.forEach(function(dl){
          var totals = self._calcTotalsWithOverrides(tm, dl);
          vanValues.push(totals.totalVan);
          cells.push({ tm: tm, dl: dl, van: totals.totalVan });
        });
      });

      var minV = Math.min.apply(null, vanValues);
      var maxV = Math.max.apply(null, vanValues);
      var range = maxV - minV || 1;

      function cellColor(v) {
        var t = (v - minV) / range;
        if (self._theme === "dark" || self._theme === "veci") {
          if (t > 0.65) return "#166534";
          if (t > 0.35) return "#854d0e";
          return "#7f1d1d";
        }
        if (t > 0.65) return "#dcfce7";
        if (t > 0.35) return "#fef9c3";
        return "#fee2e2";
      }
      function textColor(v) {
        var t = (v - minV) / range;
        if (self._theme === "dark" || self._theme === "veci") return "#e2e8f0";
        return t > 0.65 ? "#166534" : t > 0.35 ? "#713f12" : "#991b1b";
      }

      var ttvLabels  = ["-15% TTV", "Base TTV", "+15% TTV"];
      var delayLabels = ["Sin retraso", "+3m retraso", "+6m retraso"];

      var html = '<table style="width:100%;border-collapse:collapse;font-size:12px;">';
      html += '<thead><tr><th style="padding:6px 4px;text-align:left;color:'+self._tc("#5b6b7c","#94a3b8")+';">Demanda TTV \\ Puesta en marcha</th>';
      delayLabels.forEach(function(dl){
        html += '<th style="padding:6px 8px;text-align:center;font-weight:600;color:'+self._tc("#1870A4","#93c5fd")+';">'+dl+'</th>';
      });
      html += '</tr></thead><tbody>';

      ttvMults.forEach(function(tm, ri){
        html += '<tr>';
        html += '<td style="padding:6px 4px;font-weight:600;color:'+self._tc("#5b6b7c","#94a3b8")+';">'+ttvLabels[ri]+'</td>';
        delays.forEach(function(dl, ci){
          var cell = cells[ri * delays.length + ci];
          var bg   = cellColor(cell.van);
          var fg   = textColor(cell.van);
          var sign = cell.van >= 0 ? "+" : "";
          html += '<td style="padding:8px;text-align:center;background:'+bg+';border-radius:4px;margin:2px;">'
            + '<div style="font-weight:700;color:'+fg+';">'+sign+Math.round(cell.van)+' k€</div>'
            + '<div style="font-size:10px;color:'+fg+';opacity:0.75;">VAN portfolio</div>'
            + '</td>';
        });
        html += '</tr>';
      });

      html += '</tbody></table>';
      ctr.innerHTML = html;
    }

    _calcTotalsWithOverrides(ttvMult, launchDelay) {
      var self   = this;
      var params = Object.assign({}, this._props);
      /* Scale TTV per unit on each project; delay shifts rampUpMonths to model later start */
      var projects = this._projects.map(function(prj){
        var p = Object.assign({}, prj);
        p.ttvPerUnit = prj.ttvPerUnit * ttvMult;
        p.startDelay = launchDelay;   /* consumed by _buildMonthlyCfs if present */
        return p;
      });
      /* Apply delay by adding it to rampUpMonths (conservative model) */
      var delayedParams = Object.assign({}, params, { rampUpMonths: (params.rampUpMonths || 0) + launchDelay });
      return this._calcTotals(projects, delayedParams);
    }

    _render() {
      var self = this;
      var grid = this._shadowRoot.getElementById("projectsGrid");
      grid.innerHTML = "";
      this._projects.forEach(function(prj, idx){
        var card = document.createElement("div");
        card.className = "prj-card" + (prj.enabled === false ? " prj-disabled" : "");
        card.setAttribute("data-prjidx", idx);
        var isLeasing = prj.financingType === "leasing";
        card.innerHTML = '<div class="prj-head">'
          + '<div><div class="prj-title">'+prj.name+'</div>'
          + '<div class="prj-code">'+prj.id+' · Vida útil: '+prj.usefulLife+'m · '+(prj.buType==="digital"?"🔵 Digital IT":"🏢 Retail Físico")+'</div></div>'
          + '<span class="bu-badge">'+prj.bu+' · '+prj.buName+'</span>'
          + '<button class="prj-clone-btn" data-prj-id="'+prj.id+'" title="Duplicar proyecto">⧉</button></div>'
          /* Go/No-Go toggle */
          + '<div class="go-row">'
          + '<span class="go-label">GO / NO-GO</span>'
          + '<label class="go-toggle"><input type="checkbox" data-idx="'+idx+'" class="go-chk"'+(prj.enabled===false?'':' checked')+'><span class="go-slider"></span></label>'
          + '</div>'
          /* Financing type */
          + '<div class="financing-row">'
          + '<strong style="font-size:11px;color:#5b6b7c;">Financiación:</strong>'
          + '<label><input type="radio" name="fin_'+idx+'" class="fin-radio" data-idx="'+idx+'" value="capex"'+(isLeasing?'':' checked')+'> CAPEX</label>'
          + '<label><input type="radio" name="fin_'+idx+'" class="fin-radio" data-idx="'+idx+'" value="leasing"'+(isLeasing?' checked':'')+'> Renting IT</label>'
          + '</div>'
          /* Schedule: start month + disbursement profile */
          + '<div class="proj-schedule">'
          + '<span>Inicio:</span>'
          + '<select class="start-month-sel" data-idx="'+idx+'">'
          + (function(){ var opts=""; for(var m=1;m<=12;m++) opts+='<option value="'+m+'"'+(prj.startMonth===m?' selected':'')+'>M'+m+'</option>'; return opts; })()
          + '</select>'
          + '<span>Desembolso:</span>'
          + '<select class="disb-profile-sel" data-idx="'+idx+'">'
          + '<option value="upfront"'+(prj.disbProfile==="upfront"?' selected':'')+'>Contado</option>'
          + '<option value="milestones"'+(prj.disbProfile==="milestones"?' selected':'')+'>Hitos 30-40-30</option>'
          + '<option value="scurve"'+(prj.disbProfile==="scurve"?' selected':'')+'>Curva S</option>'
          + '</select>'
          + '</div>'
          /* Sliders */
          + '<div class="slider-row"><div class="slider-label"><span>Unidades / Sprints:</span><strong id="lblUnits_'+idx+'">'+prj.units+' uds</strong></div>'
          + '<input type="range" min="0" max="'+prj.maxUnits+'" step="1" value="'+prj.units+'" data-idx="'+idx+'" data-type="units"/></div>'
          + '<div class="slider-row"><div class="slider-label"><span>Coste unitario:</span><strong id="lblCost_'+idx+'">'+prj.unitCost+' k€</strong></div>'
          + '<input type="range" min="10" max="'+prj.maxCost+'" step="5" value="'+prj.unitCost+'" data-idx="'+idx+'" data-type="cost"/></div>'
          + '<div class="prj-metrics">'
          + '<div><div class="m-lbl">CAPEX</div><div class="m-val" id="mCapex_'+idx+'">0 k€</div></div>'
          + '<div><div class="m-lbl">Amort./mes</div><div class="m-val" id="mAmort_'+idx+'">0,00 k€</div></div>'
          + '<div><div class="m-lbl">Payback</div><div class="m-val" id="mPayback_'+idx+'">— m</div></div>'
          + '<div><div class="m-lbl">VAN</div><div class="m-val" id="mVan_'+idx+'">—</div></div>'
          + '<div><div class="m-lbl">TIR</div><div class="m-val" id="mTir_'+idx+'">—</div></div>'
          + '</div>'
          + '<div class="gateway-badge gate-neutral" id="mGateway_'+idx+'">—</div>'
          + '<button class="prj-adv-toggle" id="advToggle_'+idx+'">&#9881; Avanzado &#9660;</button>'
          + '<div class="prj-adv-panel" id="advPanel_'+idx+'">'
          + '<div class="prj-adv-field"><label>Subvenci&#243;n k&#8364;</label><input type="number" class="prj-adv-grant" data-idx="'+idx+'" value="'+(prj.grantAmount||0)+'" min="0" step="10" title="Reduce el CAPEX efectivo"/><span class="prj-adv-hint">Reduce CAPEX neto</span></div>'
          + '<div class="prj-adv-field"><label>Valor residual k&#8364;</label><input type="number" class="prj-adv-residual" data-idx="'+idx+'" value="'+(prj.residualValue||0)+'" min="0" step="10" title="CF positivo al fin de vida &#250;til"/><span class="prj-adv-hint">Retorno al vencimiento</span></div>'
          + '<div class="prj-adv-field"><label>TTV growth %/a</label><input type="number" class="prj-adv-growth" data-idx="'+idx+'" value="'+(prj.growthRateOverride!==undefined&&prj.growthRateOverride!==null?(prj.growthRateOverride*100).toFixed(1):'')+'" min="-20" max="100" step="0.5" placeholder="Global" title="Anula el crecimiento global para este proyecto"/><span class="prj-adv-hint">Vac&#237;o = usa global</span></div>'
          + '</div>';
        grid.appendChild(card);
      });

      grid.querySelectorAll('input[type="range"]').forEach(function(slider){
        slider.addEventListener("input", function(e){
          var idx = Number(e.target.dataset.idx), type = e.target.dataset.type, val = Number(e.target.value);
          if (type === "units") {
            self._projects[idx].units = val;
            self._shadowRoot.getElementById("lblUnits_" + idx).textContent = val + " uds";
          } else {
            self._projects[idx].unitCost = val;
            self._shadowRoot.getElementById("lblCost_" + idx).textContent = val + " k€";
          }
          self._lastChangedProjectId = self._projects[idx].id;
          self._recalculate();
        });
        slider.addEventListener("change", function(){ self._dispatchSacEvent("onChange"); });
      });
      // ── v3.8.0 Per-project advanced fields ──
      grid.querySelectorAll(".prj-adv-toggle").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var idx = this.id.replace("advToggle_", "");
          var panel = self._shadowRoot.getElementById("advPanel_" + idx);
          if (!panel) return;
          var open = panel.classList.toggle("open");
          this.innerHTML = open ? "&#9881; Avanzado &#9650;" : "&#9881; Avanzado &#9660;";
        });
      });
      grid.querySelectorAll(".prj-adv-grant").forEach(function(inp) {
        inp.addEventListener("input", function() {
          var idx = Number(this.dataset.idx);
          self._projects[idx].grantAmount = Number(this.value) || 0;
          self._recalculate();
        });
      });
      grid.querySelectorAll(".prj-adv-residual").forEach(function(inp) {
        inp.addEventListener("input", function() {
          var idx = Number(this.dataset.idx);
          self._projects[idx].residualValue = Number(this.value) || 0;
          self._recalculate();
        });
      });
      grid.querySelectorAll(".prj-adv-growth").forEach(function(inp) {
        inp.addEventListener("input", function() {
          var idx = Number(this.dataset.idx);
          var val = this.value.trim();
          self._projects[idx].growthRateOverride = val === "" ? null : (Number(val) / 100);
          self._recalculate();
        });
      });
      this._recalculate();
    }

    /* Monthly CFs for chart; annual CFs for NPV/IRR */
    _buildMonthlyCfs(prj, params) {
      var p = params || this._props;
      /* v3.8.0: grant reduces effective capex; growthRateOverride per-project */
      var grant = prj.grantAmount || 0;
      var capex = Math.max(0, (prj.units * prj.unitCost) - grant);
      var g = (prj.growthRateOverride !== undefined && prj.growthRateOverride !== null)
        ? prj.growthRateOverride : (p.growthRate || 0);
      var inflationRate     = p.inflationRate     || 0;
      var taxRate           = p.taxRate           || 0;
      var residualValuePct  = p.residualValuePct  || 0;
      var workingCapitalPct = p.workingCapitalPct || 0;
      var churnRate         = p.churnRate         || 0;
      var residualVal = (prj.residualValue && prj.residualValue > 0)
        ? prj.residualValue : (capex * residualValuePct);
      var wcAmount = capex * workingCapitalPct;

      var baseMonthlyCF = (prj.units * prj.ttvPerUnit * (1 - (p.riskFactor||0)) * (p.netMarginRate||0.12)) / 12;
      var rm = Math.max(0, p.rampUpMonths||0);
      var monthlyOpex = capex * (p.opexRate||0) / 12;
      var amortMonth = prj.usefulLife > 0 ? capex / prj.usefulLife : 0;
      var taxShieldMonth = (p.taxShield && prj.financingType !== "leasing") ? amortMonth * this._taxShieldRate : 0;
      var startM = Math.max(0, (prj.startMonth || 1) - 1);
      var totalMonths = startM + prj.usefulLife;

      /* Disbursement profile: how capex flows out in month 0..startM */
      var disbMonths = startM + 1;
      var disburse = [];
      var disb = prj.disbProfile || "upfront";
      if (disb === "milestones" && disbMonths >= 3) {
        var dArr = new Array(disbMonths).fill(0);
        dArr[0] = capex * 0.30;
        dArr[Math.floor(disbMonths / 2)] = capex * 0.40;
        dArr[disbMonths - 1] = capex * 0.30;
        disburse = dArr;
      } else if (disb === "scurve" && disbMonths >= 2) {
        var dArr2 = [];
        var sTotal = 0;
        for (var si = 0; si < disbMonths; si++) {
          var sVal = Math.pow(Math.sin(Math.PI * (si + 0.5) / disbMonths), 2);
          dArr2.push(sVal); sTotal += sVal;
        }
        disburse = dArr2.map(function(v){ return capex * v / sTotal; });
      } else {
        var dArr3 = new Array(disbMonths).fill(0);
        dArr3[0] = capex;
        disburse = dArr3;
      }

      var months = [];
      var leaseMonthly = prj.financingType === "leasing" ? (capex * 1.20 / prj.usefulLife) : 0;

      for (var m = 0; m <= totalMonths; m++) {
        var capexOut = m < disburse.length ? disburse[m] : 0;
        if (prj.financingType === "leasing") capexOut = 0;
        if (m <= startM) {
          var preOut = capexOut;
          if (m === 0 && wcAmount > 0) preOut += wcAmount;
          months.push(-preOut);
        } else {
          var opMonths = m - startM;
          var year = Math.floor((opMonths - 1) / 12);
          var mult;
          if (this._forecastMethod === "base" || !this._forecastMethod) {
            var ramp = rm > 0 ? Math.min(1, opMonths / rm) : 1;
            mult = Math.pow(1 + g, year) * ramp;
          } else {
            var mults = this._forecastMultipliers(totalMonths - startM, rm, g, this._forecastMethod);
            mult = mults[opMonths - 1] !== undefined ? mults[opMonths - 1] : mults[mults.length - 1];
          }
          var churnMult = churnRate > 0 ? Math.pow(1 - churnRate, year) : 1;
          var inflatedOpex = monthlyOpex * Math.pow(1 + inflationRate, year);
          var grossCF = baseMonthlyCF * mult * churnMult - inflatedOpex + taxShieldMonth - leaseMonthly;
          var incomeTax = (taxRate > 0 && grossCF > 0) ? grossCF * taxRate : 0;
          var cf = grossCF - incomeTax;
          if (m === totalMonths) cf += residualVal + wcAmount;
          months.push(cf - capexOut);
        }
      }
      return months;
    }
    _buildCfs(prj, params) {
      var monthly = this._buildMonthlyCfs(prj, params);
      var startM = Math.max(0, (prj.startMonth || 1) - 1);
      /* Year 0: sum all pre-operational months (capex disbursements + WC injection) */
      var year0 = 0;
      for (var pi = 0; pi <= startM; pi++) year0 += (monthly[pi] || 0);
      var annual = [year0];
      var years = Math.round(prj.usefulLife / 12);
      for (var y = 0; y < years; y++) {
        var sum = 0;
        for (var mo = 1; mo <= 12; mo++) {
          var idx = startM + y * 12 + mo;
          if (idx < monthly.length) sum += monthly[idx];
        }
        annual.push(sum);
      }
      return annual;
    }

    _calcPaybackMonths(prj, params) {
      var monthly = this._buildMonthlyCfs(prj, params);
      var cum = [monthly[0]];
      for (var i = 1; i < monthly.length; i++) cum.push(cum[cum.length-1] + monthly[i]);
      for (var pi = 1; pi < cum.length; pi++) {
        if (cum[pi-1] < 0 && cum[pi] >= 0) return pi - cum[pi-1] / (cum[pi] - cum[pi-1]);
      }
      return 0;
    }

    _forecastMultipliers(nMonths, rampUpMonths, growthRate, method) {
      var rm = Math.max(0, rampUpMonths || 0);
      var g = growthRate || 0;
      var mults = [];
      var phi = 0.92;

      /* base multiplier helper (ramp + annual growth) */
      function baseMultAt(m) {
        var year = Math.floor((m - 1) / 12);
        var ramp = rm > 0 ? Math.min(1, m / rm) : 1;
        return Math.pow(1 + g, year) * ramp;
      }

      if (method === "holt_winters") {
        /* Additive Holt-Winters seeded from base ramp, alpha=0.3 beta=0.1 */
        var alpha = 0.3, beta = 0.1;
        var seedLen = Math.max(rm, 3);
        var l = baseMultAt(1), b = (baseMultAt(2) - baseMultAt(1));
        for (var i = 0; i < seedLen; i++) {
          var obs = baseMultAt(i + 1);
          var lPrev = l, bPrev = b;
          l = alpha * obs + (1 - alpha) * (lPrev + bPrev);
          b = beta * (l - lPrev) + (1 - beta) * bPrev;
        }
        for (var m = 0; m < nMonths; m++) {
          mults.push(Math.min(1.5, Math.max(0, l + b)));
          var obs2 = baseMultAt(m + 1);
          var lPrev2 = l;
          l = alpha * obs2 + (1 - alpha) * (lPrev2 + b);
          b = beta * (l - lPrev2) + (1 - beta) * b;
        }
      } else if (method === "damped") {
        for (var m2 = 0; m2 < nMonths; m2++) {
          var ramp2 = rm > 0 ? Math.min(1, (m2 + 1) / rm) : 1;
          var dampRate = g * Math.pow(phi, m2);
          var year2 = Math.floor(m2 / 12);
          var dampG = 0;
          for (var k = 0; k <= year2; k++) dampG += g * Math.pow(phi, k);
          mults.push(Math.min(1.4, Math.max(0, ramp2 * Math.pow(1 + dampG / Math.max(1, year2 + 1), year2))));
        }
      } else if (method === "wma") {
        /* Warm up with base, then 3-period WMA */
        var history = [baseMultAt(1), baseMultAt(2), baseMultAt(3)];
        for (var m3 = 0; m3 < nMonths; m3++) {
          var prev3 = history.slice(-3);
          while (prev3.length < 3) prev3.unshift(prev3[0] || 0);
          var wma = (prev3[0] * 1 + prev3[1] * 2 + prev3[2] * 3) / 6;
          var out = Math.min(1.5, Math.max(0, wma));
          mults.push(out);
          history.push(out);
        }
      } else if (method === "arima_seas") {
        for (var m4 = 0; m4 < nMonths; m4++) {
          var base4 = baseMultAt(m4 + 1);
          var seas = 1 + 0.12 * Math.sin(2 * Math.PI * (m4 - 2) / 12);
          mults.push(Math.max(0, base4 * seas));
        }
      } else if (method === "log_sat") {
        var target = 1.3, k = 0.15;
        for (var m5 = 0; m5 < nMonths; m5++) {
          var sat = target / (1 + Math.exp(-k * (m5 - rm - 12)));
          mults.push(Math.max(0, sat));
        }
      } else if (method === "exp_aggr") {
        for (var m6 = 0; m6 < nMonths; m6++) {
          var ramp6 = rm > 0 ? Math.min(1, (m6 + 1) / rm) : 1;
          var v6 = m6 < 24 ? ramp6 * Math.exp(g * 2 * (m6 + 1) / 12) : mults[23] + (m6 - 23) * g / 12;
          mults.push(Math.min(2.0, Math.max(0, v6)));
        }
      } else if (method === "ensemble") {
        var hw = this._forecastMultipliers(nMonths, rampUpMonths, growthRate, "holt_winters");
        var da = this._forecastMultipliers(nMonths, rampUpMonths, growthRate, "damped");
        var wm = this._forecastMultipliers(nMonths, rampUpMonths, growthRate, "wma");
        var ar = this._forecastMultipliers(nMonths, rampUpMonths, growthRate, "arima_seas");
        var ls = this._forecastMultipliers(nMonths, rampUpMonths, growthRate, "log_sat");
        for (var me = 0; me < nMonths; me++) {
          mults.push((hw[me] + da[me] + wm[me] + ar[me] + ls[me]) / 5);
        }
      } else {
        for (var mb = 0; mb < nMonths; mb++) mults.push(baseMultAt(mb + 1));
      }
      return mults;
    }

    _calcForecastMAPE() {
      if (this._forecastMethod === "base") { this._forecastMAPE = 0; this._updateMAPEBadge(); return; }
      var nMonths = 24;
      var rm = this._props.rampUpMonths || 0;
      var g = this._props.growthRate || 0;
      /* actuals = base multipliers for 24 months */
      var actual = [];
      for (var i = 0; i < nMonths; i++) {
        var year = Math.floor(i / 12);
        var ramp = rm > 0 ? Math.min(1, (i + 1) / rm) : 1;
        actual.push(Math.pow(1 + g, year) * ramp);
      }
      var forecast = this._forecastMultipliers(nMonths, rm, g, this._forecastMethod);
      var mapeSum = 0;
      for (var j = 0; j < nMonths; j++) {
        if (actual[j] > 0.001) mapeSum += Math.abs((actual[j] - forecast[j]) / actual[j]);
      }
      this._forecastMAPE = Math.round(mapeSum / nMonths * 1000) / 10;
      this._updateMAPEBadge();
    }

    _updateMAPEBadge() {
      var badge = this._shadowRoot.getElementById("mapeBadge");
      if (!badge) return;
      badge.textContent = this._forecastMAPE > 0 ? ("MAPE: " + this._forecastMAPE + "%") : "MAPE: Base";
    }
    _recalculate() {
      var self = this;
      var dr = this._props.discountRate, target = this._props.paybackTarget;
      var totalCapex = 0, totalAmort = 0, totalTtv = 0, totalVan = 0, totalOpex = 0;
      var physicalCapex = 0, digitalCapex = 0;
      var wTirNum = 0, wTirDen = 0;

      this._projects.forEach(function(prj, idx){
        var isEnabled = prj.enabled !== false;
        var card = self._shadowRoot.querySelector('[data-prjidx="'+idx+'"]');
        if (card) card.classList.toggle("prj-disabled", !isEnabled);

        var capex = isEnabled ? prj.units * prj.unitCost : 0;
        var amort = (isEnabled && prj.usefulLife > 0) ? capex / prj.usefulLife : 0;
        var ttv = isEnabled ? prj.units * prj.ttvPerUnit : 0;
        var cfs = isEnabled ? self._buildCfs(prj) : [-0];
        var year1CF = cfs.length > 1 ? cfs[1] : 0;
        var payback = capex > 0 ? self._calcPaybackMonths(prj) : 0;
        var van = capex > 0 ? calcNPV(cfs, dr) : 0;
        var tir = (capex > 0 && year1CF > 0) ? calcIRR(cfs) : NaN;
        var opexAnn = capex * self._props.opexRate;
        prj._tir = tir; prj._payback = payback; prj._van = van;

        totalCapex += capex; totalAmort += amort; totalTtv += ttv; totalVan += van; totalOpex += opexAnn;
        if (prj.buType === "physical") physicalCapex += capex; else digitalCapex += capex;
        if (!isNaN(tir) && capex > 0) { wTirNum += tir * capex; wTirDen += capex; }

        var pbCls = payback === 0 ? "" : payback <= target ? "pb-ok" : payback <= target * 1.35 ? "pb-warn" : "pb-over";
        self._shadowRoot.getElementById("mCapex_"   + idx).textContent = fmt(capex) + " k€";
        self._shadowRoot.getElementById("mAmort_"   + idx).textContent = fmt(amort, 2) + " k€";
        self._shadowRoot.getElementById("mPayback_" + idx).innerHTML   = '<span class="' + pbCls + '">' + (payback > 0 ? fmt(payback,1) + " m" : "— m") + '</span>';
        self._shadowRoot.getElementById("mVan_"     + idx).textContent = capex > 0 ? (van >= 0 ? "+" : "") + fmt(van,0) + " k€" : "—";
        self._shadowRoot.getElementById("mTir_"     + idx).textContent = !isNaN(tir) ? fmt(tir*100,1) + "%" : "—";

        /* Gateway */
        var gw = self._shadowRoot.getElementById("mGateway_" + idx);
        if (gw) {
          if (capex === 0) {
            gw.textContent = "Sin inversión asignada"; gw.className = "gateway-badge gate-neutral";
          } else {
            var gOk1 = !isNaN(tir) && tir > dr + 0.05;
            var gOk2 = payback > 0 && payback <= target;
            var fails = [];
            if (!gOk1) fails.push(!isNaN(tir) ? "TIR " + fmt(tir*100,1) + "% ≤ WACC+" + fmt((dr+0.05)*100,0) + "pp" : "TIR no calculable");
            if (!gOk2) fails.push(payback > 0 ? "Payback " + fmt(payback,1) + "m > " + target + "m" : "Payback no calculable");
            if (gOk1 && gOk2) {
              gw.textContent = "✓ APROBADO — TIR y Payback superan criterios";
              gw.className = "gateway-badge gate-ok";
            } else if (!gOk1 && !gOk2) {
              gw.textContent = "✗ EXCEDE LÍMITE — " + fails.join(" · ");
              gw.className = "gateway-badge gate-fail";
            } else {
              gw.textContent = "⚠ REVISAR — " + fails.join(" · ");
              gw.className = "gateway-badge gate-warn";
            }
          }
        }
      });

      var nmGross = totalTtv * this._props.netMarginRate * (1 - this._props.riskFactor);
      var nm = nmGross - totalOpex;
      var wPayback = 0, wPaybackDen = 0;
      this._projects.forEach(function(prj) {
        if (prj.enabled === false) return;
        var capex = prj.units * prj.unitCost;
        if (capex > 0) { var pb = self._calcPaybackMonths(prj); if (pb > 0) { wPayback += pb * capex; wPaybackDen += capex; } }
      });
      wPayback = wPaybackDen > 0 ? wPayback / wPaybackDen : 0;
      var wTir = wTirDen > 0 ? wTirNum / wTirDen : NaN;
      var delta = totalCapex - (this._baseCapex || 1400);
      var physPct = totalCapex > 0 ? Math.round(physicalCapex / totalCapex * 100) : 50;
      var digPct  = 100 - physPct;
      var tcoAnn = (totalAmort * 12) + totalOpex;

      this._shadowRoot.getElementById("kpiTotalCapex").textContent = fmt(totalCapex) + " k€";
      this._shadowRoot.getElementById("kpiCapexDelta").textContent = delta === 0 ? "En línea con Budget Base" : (delta > 0 ? "+" : "") + fmt(delta) + " k€ vs Budget Base";
      this._shadowRoot.getElementById("mixSegF").style.width = physPct + "%";
      this._shadowRoot.getElementById("mixSegD").style.width = digPct + "%";
      this._shadowRoot.getElementById("mixLblF").textContent = physPct + "% Físico";
      this._shadowRoot.getElementById("mixLblD").textContent = digPct + "% Digital";
      this._shadowRoot.getElementById("kpiTCOsub").textContent = "Amort. " + fmt(totalAmort*12,0) + " + OPEX " + fmt(totalOpex,0) + " k€";
      this._animateKpi("kpiTotalCapex", totalCapex,  function(v){ return fmt(v)+" k€"; });
      this._animateKpi("kpiTCO",        tcoAnn,      function(v){ return fmt(v,0)+" k€/a"; });
      this._animateKpi("kpiTotalTtv",   totalTtv,    function(v){ return fmt(v)+" k€"; });
      this._animateKpi("kpiAvgPayback", wPayback,    function(v){ return fmt(v,1)+" meses"; });
      this._animateKpi("kpiVanTotal",   totalVan,    function(v){ return totalCapex>0?((v>=0?"+":"")+fmt(v,0)+" k€"):"—"; });
      this._animateKpi("kpiTirTotal",   isNaN(wTir)?null:wTir*100, function(v){ return v===null?("—"):(fmt(v,1)+"%"); });
      this._shadowRoot.getElementById("kpiMargenNeto").textContent = this._props.opexRate > 0
        ? "Margen neto OPEX (" + fmt(this._props.netMarginRate*100,0) + "% − OPEX): " + fmt(nm,0) + " k€"
        : "Margen Neto (" + fmt(this._props.netMarginRate*100,0) + "%): " + fmt(nm,0) + " k€";
      this._shadowRoot.getElementById("kpiVanSub").textContent   = "WACC " + fmt(dr*100,1) + "% · " + (totalVan>=0?"Creación de valor":"Destruye valor");
      this._shadowRoot.getElementById("kpiTirSub").textContent   = !isNaN(wTir) ? "Spread vs WACC: " + (wTir*100>=dr*100?"+":"") + fmt((wTir-dr)*100,1) + " pp" : "Calcula con unidades > 0";

      var cap = this._props.budgetCap || 1500, pct = (totalCapex/cap)*100;
      var fill = this._shadowRoot.getElementById("capProgressFill");
      var stxt = this._shadowRoot.getElementById("capStatusText");
      fill.style.width = Math.min(pct,100) + "%";
      fill.classList.remove("warn","over");
      if (pct > 100) { fill.classList.add("over"); stxt.style.color="#bb0000"; stxt.textContent="EXCESO (+" + fmt(totalCapex-cap) + " k€ · " + pct.toFixed(1) + "%)"; this._shadowRoot.getElementById("btnOptimize").style.display="inline-block"; }
      else if (pct >= 90) { fill.classList.add("warn"); stxt.style.color="#d98200"; stxt.textContent="Cerca del límite (" + pct.toFixed(1) + "%)"; this._shadowRoot.getElementById("btnOptimize").style.display="none"; }
      else { stxt.style.color="#107e3e"; stxt.textContent="Dentro de Presupuesto (" + pct.toFixed(1) + "%)"; this._shadowRoot.getElementById("btnOptimize").style.display="none"; }

      this._totals = { totalCapex, totalAmort, totalTtv, nm, totalVan, weightedTir:wTir, weightedPayback:wPayback, physicalCapex, digitalCapex, physPct, digPct, tcoAnn, totalOpex };

      var self2 = this;
      var savedCount = this._scenarios.length;
      this._shadowRoot.getElementById("kpiScenarios").textContent = savedCount > 0 ? savedCount.toString() : "—";
      this._shadowRoot.getElementById("kpiScenarioSub").textContent = savedCount > 0 ? this._scenarios.map(function(s){return s.name;}).join(", ") : "Guarda un escenario para comparar";

      this._renderChart();
      this._renderCashFlowChart();
      this._renderPortfolioMatrix();
      this._renderPLBridge();
      this._renderHeatmap();
      this._renderRanking();
      this._renderTornado();
      this._renderGantt();
      this._calcForecastMAPE();
      if (savedCount > 0) { this._shadowRoot.getElementById("scenarioPanel").style.display=""; this._renderScenarioComparison(); }
      else { this._shadowRoot.getElementById("scenarioPanel").style.display="none"; }
    }

    /* ── v2.5.0 Ranking PI & EVA ── */
    _renderRanking() {
      var self = this;
      var svg = this._shadowRoot.getElementById("rankingChart");
      if (!svg) return;
      var W=700, H=160, labelW=170, rightPad=20, barArea=W-labelW-rightPad-10;
      var dr = this._props.discountRate;
      var items = [];
      this._projects.forEach(function(prj){
        if (prj.enabled === false) return;
        var capex = prj.units * prj.unitCost;
        if (capex <= 0) return;
        var cfs = self._buildCfs(prj);
        var van = calcNPV(cfs, dr);
        var tir = (cfs.length > 1 && cfs[1] > 0) ? calcIRR(cfs) : NaN;
        var pi = van / capex;
        var eva = !isNaN(tir) ? (tir - dr) * capex : NaN;
        items.push({ name: prj.name, capex: capex, pi: pi, eva: eva, color: BU_COLORS[prj.bu] || "#555" });
      });
      items.sort(function(a,b){ return b.pi - a.pi; });
      var rowH = items.length > 0 ? Math.min(36, Math.max(20, (H - 30) / items.length)) : 36;
      var newH = 30 + items.length * rowH;
      svg.setAttribute("viewBox", "0 0 "+W+" "+newH);
      var maxAbsPI = Math.max.apply(null, items.map(function(x){ return Math.abs(x.pi); }).concat([0.5]));
      var midX = labelW + barArea * maxAbsPI / (2 * maxAbsPI);
      var defs = [
        '<linearGradient id="rkPosGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#107E3E"/><stop offset="100%" stop-color="#34D399"/></linearGradient>',
        '<linearGradient id="rkNegGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#BB0000"/><stop offset="100%" stop-color="#F87171"/></linearGradient>'
      ];
      var parts = ['<defs>'+defs.join("")+'</defs>'];
      parts.push('<text x="'+labelW+'" y="14" font-size="10" fill="#94a3b8" text-anchor="end" font-family="\'72\',sans-serif">PI = VAN/CAPEX</text>');
      parts.push('<line x1="'+midX+'" y1="18" x2="'+midX+'" y2="'+(newH-5)+'" stroke="#cbd5e1" stroke-width="1"/>');
      items.forEach(function(it, i){
        var y = 24 + i * rowH;
        var bw = Math.abs(it.pi) / (2*maxAbsPI) * barArea;
        var bx = it.pi >= 0 ? midX : midX - bw;
        var evaStr = !isNaN(it.eva) ? (it.eva >= 0 ? "+" : "") + fmt(it.eva, 0) + " k€ EVA" : "EVA N/D";
        var barColor = it.pi >= 0 ? "#059669" : "#dc2626";
        var gradId = it.pi >= 0 ? "rkPosGrad" : "rkNegGrad";
        var barY = y + 3, barH2 = rowH - 8;
        /* row separator */
        if (i > 0) parts.push('<line x1="0" y1="'+y+'" x2="'+W+'" y2="'+y+'" stroke="#f1f5f9" stroke-width="0.75"/>');
        /* shadow */
        if (bw > 0) parts.push('<rect x="'+(bx+2).toFixed(1)+'" y="'+(barY+2)+'" width="'+bw.toFixed(1)+'" height="'+barH2+'" rx="3" fill="'+barColor+'" opacity="0.10"/>');
        /* bar */
        if (bw > 0) parts.push('<rect x="'+bx.toFixed(1)+'" y="'+barY+'" width="'+bw.toFixed(1)+'" height="'+barH2+'" fill="url(#'+gradId+')" rx="3"/>');
        /* glass highlight */
        if (bw > 4) parts.push('<rect x="'+(bx+2).toFixed(1)+'" y="'+(barY+1)+'" width="'+(bw-4).toFixed(1)+'" height="'+(barH2/3).toFixed(1)+'" rx="1" fill="white" opacity="0.20"/>');
        /* end dot */
        if (bw > 0) {
          var dotX = it.pi >= 0 ? bx + bw : bx;
          parts.push('<circle cx="'+dotX.toFixed(1)+'" cy="'+(barY+barH2/2)+'" r="3" fill="'+barColor+'" opacity="0.9"/>');
        }
        parts.push('<text x="'+(labelW-6)+'" y="'+(y+rowH/2)+'" font-size="10.5" fill="#1e3a5f" font-weight="600" text-anchor="end" dominant-baseline="middle" font-family="\'72\',sans-serif">'+it.name.substring(0,22)+'</text>');
        parts.push('<text x="'+(bx+(it.pi>=0?bw+6:-6)).toFixed(1)+'" y="'+(y+rowH/2)+'" font-size="10" fill="'+barColor+'" font-weight="600" text-anchor="'+(it.pi>=0?"start":"end")+'" dominant-baseline="middle" font-family="\'72\',sans-serif">PI '+(it.pi>=0?"+":"")+it.pi.toFixed(2)+' · '+evaStr+'</text>');
      });
      if (items.length === 0) parts.push('<text x="350" y="80" font-size="13" fill="#aaa" text-anchor="middle">Sin proyectos activos</text>');
      svg.innerHTML = parts.join("");
    }

    /* ── v2.5.0 Tornado Chart ── */
    _renderTornado() {
      var self = this;
      var svg = this._shadowRoot.getElementById("tornadoChart");
      if (!svg) return;
      var W=700, H=200;
      var dr = this._props.discountRate;
      var baseVan = 0;
      this._projects.forEach(function(prj){
        if (prj.enabled === false) return;
        var cfs = self._buildCfs(prj);
        baseVan += calcNPV(cfs, dr);
      });
      var params = [
        { key:"netMarginRate",  label:"Margen neto",  base:this._props.netMarginRate,  delta:0.1 },
        { key:"discountRate",   label:"WACC",          base:this._props.discountRate,   delta:0.1 },
        { key:"riskFactor",     label:"Factor riesgo", base:this._props.riskFactor,     delta:0.1 },
        { key:"growthRate",     label:"Crec. TTV",     base:this._props.growthRate,     delta:0.1 },
        { key:"opexRate",       label:"OPEX rate",     base:this._props.opexRate,       delta:0.1 }
      ];
      var impacts = params.map(function(par){
        var pHigh = Object.assign({}, self._props);
        var pLow  = Object.assign({}, self._props);
        pHigh[par.key] = par.base * 1.1 + (par.base === 0 ? 0.01 : 0);
        pLow[par.key]  = par.base * 0.9;
        var vanHigh = 0, vanLow = 0;
        self._projects.forEach(function(prj){
          if (prj.enabled === false) return;
          vanHigh += calcNPV(self._buildCfs(prj, pHigh), pHigh.discountRate);
          vanLow  += calcNPV(self._buildCfs(prj, pLow),  pLow.discountRate);
        });
        return { label: par.label, low: vanLow, high: vanHigh, spread: Math.abs(vanHigh - vanLow) };
      });
      impacts.sort(function(a,b){ return b.spread - a.spread; });
      var rowH = Math.min(32, (H - 40) / impacts.length);
      var labelW = 130, rightPad = 80, barArea = W - labelW - rightPad;
      var allVals = impacts.reduce(function(a,x){ return a.concat([x.low, x.high]); }, [baseVan]);
      var minV = Math.min.apply(null, allVals), maxV = Math.max.apply(null, allVals);
      var range = maxV - minV || 1;
      var toX = function(v){ return labelW + (v - minV) / range * barArea; };
      var baseX = toX(baseVan);
      var defs = [
        '<linearGradient id="tornPosGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#1870A4"/><stop offset="100%" stop-color="#5BAEE8"/></linearGradient>',
        '<linearGradient id="tornNegGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#BB0000"/><stop offset="100%" stop-color="#F87171"/></linearGradient>'
      ];
      var parts = ['<defs>'+defs.join("")+'</defs>'];
      /* chart background */
      parts.push('<rect x="'+labelW+'" y="10" width="'+(barArea+rightPad-20)+'" height="'+(H-20)+'" rx="4" fill="#fafbfd" opacity="0.65"/>');
      /* base line */
      parts.push('<line x1="'+baseX.toFixed(1)+'" y1="10" x2="'+baseX.toFixed(1)+'" y2="'+(H-5)+'" stroke="#475569" stroke-width="1.2" stroke-dasharray="4,3"/>');
      /* diamond at top of base line */
      parts.push('<text x="'+baseX.toFixed(1)+'" y="9" font-size="11" fill="#475569" text-anchor="middle" dominant-baseline="auto">&#9830;</text>');
      impacts.forEach(function(it, i){
        var y = 20 + i * rowH;
        var x1 = toX(Math.min(it.low, it.high));
        var x2 = toX(Math.max(it.low, it.high));
        var bw = x2 - x1;
        var isNeg = it.high < it.low;
        var gradId = isNeg ? "tornNegGrad" : "tornPosGrad";
        var barColor = isNeg ? "#dc2626" : "#1a56db";
        var barY = y + 2, barH2 = rowH - 5;
        /* shadow */
        parts.push('<rect x="'+(x1+2).toFixed(1)+'" y="'+(barY+2)+'" width="'+bw.toFixed(1)+'" height="'+barH2+'" rx="3" fill="'+barColor+'" opacity="0.10"/>');
        /* bar */
        parts.push('<rect x="'+x1.toFixed(1)+'" y="'+barY+'" width="'+bw.toFixed(1)+'" height="'+barH2+'" fill="url(#'+gradId+')" rx="3"/>');
        /* glass highlight */
        if (bw > 4) parts.push('<rect x="'+(x1+2).toFixed(1)+'" y="'+(barY+1)+'" width="'+(bw-4).toFixed(1)+'" height="'+(barH2/3).toFixed(1)+'" rx="1" fill="white" opacity="0.20"/>');
        parts.push('<text x="'+(labelW-6)+'" y="'+(y+rowH/2)+'" font-size="10.5" fill="#3d4f61" text-anchor="end" dominant-baseline="middle" font-family="\'72\',sans-serif">'+it.label+'</text>');
        parts.push('<text x="'+(x2+5)+'" y="'+(y+rowH/2)+'" font-size="9.5" fill="'+barColor+'" font-weight="600" dominant-baseline="middle" font-family="\'72\',sans-serif">±'+fmt(it.spread,0)+' k€</text>');
      });
      svg.setAttribute("viewBox", "0 0 "+W+" "+H);
      svg.innerHTML = parts.join("");
    }

    /* ── v2.5.0 Monte Carlo ── */
    _runMonteCarlo() {
      var self = this;
      var iterInput = this._shadowRoot.getElementById("mcIterInput");
      var N = iterInput ? Math.min(10000, Math.max(100, Number(iterInput.value) || 1000)) : 1000;
      var dr = this._props.discountRate;
      var sigmas = {
        pesimista: { nm: 0.20, rf: 0.15, gr: 0.08 },
        base:      { nm: 0.12, rf: 0.10, gr: 0.05 },
        optimista: { nm: 0.07, rf: 0.05, gr: 0.03 }
      };
      var sig = sigmas[this._mcProfile] || sigmas.base;
      var results = [];
      var pbResults = [];
      for (var iter = 0; iter < N; iter++) {
        var pSample = Object.assign({}, self._props);
        pSample.netMarginRate = Math.max(0.01, self._props.netMarginRate * (1 + randNorm() * sig.nm));
        pSample.riskFactor    = Math.max(0,    self._props.riskFactor    + randNorm() * sig.rf);
        pSample.growthRate    = self._props.growthRate + randNorm() * sig.gr;
        var vanTotal = 0;
        var pbTotal = 0;
        var pbCount = 0;
        self._projects.forEach(function(prj){
          if (prj.enabled === false) return;
          var cfs = self._buildCfs(prj, pSample);
          vanTotal += calcNPV(cfs, dr);
          /* BUG2 FIX: use monthly CFs so payback result is in months, not years */
          var monthly2 = self._buildMonthlyCfs(prj, pSample);
          var accum2 = 0, seenNeg = false;
          for (var m2 = 0; m2 < monthly2.length; m2++) {
            accum2 += monthly2[m2];
            if (accum2 < 0) seenNeg = true;
            if (seenNeg && accum2 >= 0) { pbTotal += m2; pbCount++; break; }
          }
        });
        results.push(vanTotal);
        pbResults.push(pbCount > 0 ? pbTotal / pbCount : 999);
      }
      results.sort(function(a,b){ return a-b; });
      pbResults.sort(function(a,b){ return a-b; });
      var p10 = results[Math.floor(N*0.10)];
      var p50 = results[Math.floor(N*0.50)];
      var p90 = results[Math.floor(N*0.90)];
      var pPos = results.filter(function(v){ return v > 0; }).length / N;
      var medianPb = pbResults[Math.floor(N*0.50)];
      var pbTarget2 = self._props.paybackTarget || 18;
      var pPayback = pbResults.filter(function(v){ return v > 0 && v <= pbTarget2; }).length / N;
      this._mcP10 = p10; this._mcP50 = p50; this._mcP90 = p90; this._mcProbPos = pPos;
      this._mcProbPayback = pPayback; this._mcMedianPayback = medianPb;
      this._renderMcHistogram(results, p10, p50, p90, N);
      var pEl = this._shadowRoot.getElementById("mcPercentiles");
      if (pEl) pEl.innerHTML = '<span>P10: <span style="color:#e53935;">'+fmt(p10,0)+' k€</span></span>'
        + '<span>P50: <span style="color:#14488a;">'+fmt(p50,0)+' k€</span></span>'
        + '<span>P90: <span style="color:#107e3e;">'+fmt(p90,0)+' k€</span></span>'
        + '<span>P(VAN &gt; 0): <span style="font-weight:700;">'+fmt(pPos*100,1)+'%</span></span>';
      var chips = this._shadowRoot.getElementById("mcKpiChips");
      if (chips) chips.innerHTML = '<span class="mc-kpi-chip p10">P10: '+fmt(p10,0)+' k€</span>'
        + '<span class="mc-kpi-chip p50">P50: '+fmt(p50,0)+' k€</span>'
        + '<span class="mc-kpi-chip p90">P90: '+fmt(p90,0)+' k€</span>'
        + '<span class="mc-kpi-chip ppos">P(VAN&gt;0): '+fmt(pPos*100,1)+'%</span>';
    }
    _renderMcHistogram(results, p10, p50, p90, N) {
      var svg = this._shadowRoot.getElementById("montecarloChart");
      if (!svg) return;
      var W=700, H=160, bins=40, padL=50, padR=20, padT=15, padB=30;
      var minV = results[0], maxV = results[results.length-1];
      var binW = (maxV - minV) / bins || 1;
      var counts = new Array(bins).fill(0);
      results.forEach(function(v){ var b = Math.min(bins-1, Math.floor((v-minV)/binW)); counts[b]++; });
      var maxCount = Math.max.apply(null, counts);
      var chartW = W - padL - padR, chartH = H - padT - padB;
      var bw = chartW / bins;
      var defs = [], parts = [];
      /* gradient defs */
      defs.push('<linearGradient id="mcPosG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#34D399"/><stop offset="100%" stop-color="#107E3E"/></linearGradient>');
      defs.push('<linearGradient id="mcNegG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F87171"/><stop offset="100%" stop-color="#BB0000"/></linearGradient>');
      parts.push('<defs>'+defs.join("")+'</defs>');
      counts.forEach(function(c, i){
        var x = padL + i * bw;
        var bh = c / maxCount * chartH;
        var y = padT + chartH - bh;
        var v = minV + (i + 0.5) * binW;
        var gradId = v < 0 ? "mcNegG" : "mcPosG";
        parts.push('<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(bw-0.8).toFixed(1)+'" height="'+bh.toFixed(1)+'" fill="url(#'+gradId+')" rx="1.5"/>');
      });
      var xLabel = function(v){ return padL + (v-minV)/(maxV-minV)*chartW; };
      [[p10,"#ef4444","P10"],[p50,"#22c55e","P50"],[p90,"#3b82f6","P90"]].forEach(function(arr){
        var xp = xLabel(arr[0]), col = arr[1], lbl = arr[2];
        /* label background */
        parts.push('<rect x="'+(xp-14).toFixed(1)+'" y="'+(padT-13)+'" width="28" height="12" rx="4" fill="'+col+'" opacity="0.9"/>');
        parts.push('<line x1="'+xp.toFixed(1)+'" y1="'+padT+'" x2="'+xp.toFixed(1)+'" y2="'+(H-padB)+'" stroke="'+col+'" stroke-width="1.5" stroke-dasharray="4,2"/>');
        parts.push('<text x="'+xp.toFixed(1)+'" y="'+(padT-3)+'" font-size="8.5" fill="white" font-weight="700" text-anchor="middle" font-family="\'72\',sans-serif">'+lbl+'</text>');
      });
      var zeroX = xLabel(0);
      if (zeroX >= padL && zeroX <= padL+chartW) {
        parts.push('<line x1="'+zeroX.toFixed(1)+'" y1="'+padT+'" x2="'+zeroX.toFixed(1)+'" y2="'+(H-padB)+'" stroke="#64748b" stroke-width="1.2"/>');
        parts.push('<text x="'+zeroX.toFixed(1)+'" y="'+(H-padB+10)+'" font-size="8" fill="#64748b" text-anchor="middle" font-family="\'72\',sans-serif">0</text>');
      }
      parts.push('<text x="'+(padL+chartW/2)+'" y="'+(H-2)+'" font-size="9" fill="#94a3b8" text-anchor="middle" font-family="\'72\',sans-serif">VAN Portfolio (k€) · '+(N||1000)+' iteraciones Box-Muller</text>');
      svg.setAttribute("viewBox", "0 0 "+W+" "+H);
      svg.innerHTML = parts.join("");
    }

    /* ── v2.8.1 Gantt rediseñado ── */
    _renderGantt() {
      var self = this;
      var svg = this._shadowRoot.getElementById("ganttChart");
      if (!svg) return;
      var W=700, padL=180, padR=20, padT=44, rowH=30, barH=18;
      var active = this._projects.filter(function(p){ return p.enabled !== false && p.units > 0; });
      var H = padT + active.length * rowH + 22;
      var maxEnd = 0;
      active.forEach(function(prj){
        var end = (prj.startMonth || 1) - 1 + (prj.usefulLife || 60);
        if (end > maxEnd) maxEnd = end;
      });
      maxEnd = Math.max(maxEnd, 24);
      var barAreaW = W - padL - padR;
      var toX = function(m){ return padL + m / maxEnd * barAreaW; };

      var parts = [], ganttDefs = [];

      /* Amortización acumulada (polyline en banda superior y=[8,28]) */
      var amortTopY = 8, amortH = 22;
      var totalCapex = 0;
      active.forEach(function(ap){ totalCapex += ap.units * ap.unitCost; });
      if (totalCapex <= 0) totalCapex = 1;
      var amorPts = [];
      for (var am = 0; am <= maxEnd; am += Math.max(1, Math.round(maxEnd/40))) {
        var amortAcc = 0;
        active.forEach(function(ap){
          var sm2 = (ap.startMonth || 1) - 1;
          var elapsed = Math.max(0, am - sm2);
          var monthly = (ap.units * ap.unitCost) / (ap.usefulLife || 60);
          amortAcc += Math.min(elapsed, ap.usefulLife || 60) * monthly;
        });
        var xAm = toX(am);
        var yAm = amortTopY + (1 - Math.min(1, amortAcc / totalCapex)) * amortH;
        amorPts.push(xAm.toFixed(1)+","+yAm.toFixed(1));
      }
      parts.push('<text x="'+(padL-6)+'" y="'+(amortTopY+amortH/2+3)+'" font-size="8" fill="#94a3b8" text-anchor="end">Amort.</text>');
      parts.push('<polyline points="'+amorPts.join(" ")+'" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,3" opacity="0.75"/>');

      /* Grid lines + axis labels */
      for (var gm = 0; gm <= maxEnd; gm += 6) {
        var gx = toX(gm);
        parts.push('<line x1="'+gx.toFixed(1)+'" y1="'+padT+'" x2="'+gx.toFixed(1)+'" y2="'+(H-10)+'" stroke="#e8ecf0" stroke-width="0.7"/>');
        parts.push('<text x="'+gx.toFixed(1)+'" y="'+(H-2)+'" font-size="8" fill="#aaa" text-anchor="middle">M'+gm+'</text>');
      }

      /* Bars per project */
      active.forEach(function(prj, i){
        var yRow = padT + i * rowH;
        var yBar = yRow + (rowH - barH) / 2;
        var sm   = (prj.startMonth || 1) - 1;
        var lifeM = prj.usefulLife || 60;
        var rampM = Math.max(0, self._props.rampUpMonths || 0);
        var paybackM = prj._payback || 0;
        var disbLabel = prj.disbProfile === "milestones" ? "Hitos" : prj.disbProfile === "scurve" ? "Curva S" : "Contado";
        var col  = BU_COLORS[prj.bu] || "#555";

        var xStart   = toX(sm);
        var xLifeEnd = toX(sm + lifeM);
        var xRampEnd = rampM > 0 ? toX(Math.min(sm + rampM, sm + lifeM)) : xStart;
        var xPayback = (paybackM > 0 && paybackM <= lifeM) ? toX(sm + paybackM) : -1;

        /* Full life bar — BU color with gradient */
        var ganttGradId = "ganttG_" + i;
        var colLight = lightenColor(col, 40);
        ganttDefs.push('<linearGradient id="'+ganttGradId+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="'+col+'"/><stop offset="100%" stop-color="'+colLight+'" stop-opacity="0.9"/></linearGradient>');
        /* shadow */
        parts.push('<rect x="'+xStart.toFixed(1)+'" y="'+(yBar+2).toFixed(1)+'" width="'+(xLifeEnd-xStart).toFixed(1)+'" height="'+barH+'" rx="4" fill="'+col+'" opacity="0.12"/>');
        /* main bar — clickable */
        parts.push('<rect class="gantt-bar-rect" data-prj-id="'+prj.id+'" x="'+xStart.toFixed(1)+'" y="'+yBar.toFixed(1)+'" width="'+(xLifeEnd-xStart).toFixed(1)+'" height="'+barH+'" rx="4" fill="url(#'+ganttGradId+')" opacity="0.78" style="cursor:pointer"/>');
        /* glass highlight */
        parts.push('<rect x="'+(xStart+2).toFixed(1)+'" y="'+(yBar+1).toFixed(1)+'" width="'+(Math.max(0,xLifeEnd-xStart-4)).toFixed(1)+'" height="'+(barH*0.42).toFixed(1)+'" rx="2" fill="white" opacity="0.20"/>');

        /* Ramp overlay — amber gradient */
        if (rampM > 0 && xRampEnd > xStart) {
          parts.push('<rect x="'+xStart.toFixed(1)+'" y="'+yBar.toFixed(1)+'" width="'+(xRampEnd-xStart).toFixed(1)+'" height="'+barH+'" rx="4" fill="#ffa726" opacity="0.78"/>');
          parts.push('<rect x="'+(xStart+2).toFixed(1)+'" y="'+(yBar+1).toFixed(1)+'" width="'+(Math.max(0,xRampEnd-xStart-4)).toFixed(1)+'" height="'+(barH*0.42).toFixed(1)+'" rx="2" fill="white" opacity="0.20"/>');
        }

        /* Payback marker */
        if (xPayback > 0) {
          var pbOk = paybackM <= (self._props.paybackTarget || 18);
          var pbCol = pbOk ? "#107e3e" : "#e53935";
          parts.push('<line x1="'+xPayback.toFixed(1)+'" y1="'+(yBar-3)+'" x2="'+xPayback.toFixed(1)+'" y2="'+(yBar+barH+3)+'" stroke="'+pbCol+'" stroke-width="2.5" stroke-dasharray="3,2"/>');
          /* payback badge */
          parts.push('<rect x="'+(xPayback-11).toFixed(1)+'" y="'+(yBar-14).toFixed(1)+'" width="22" height="11" rx="4" fill="'+pbCol+'" opacity="0.9"/>');
          parts.push('<text x="'+xPayback.toFixed(1)+'" y="'+(yBar-5).toFixed(1)+'" font-size="8.5" fill="white" font-weight="700" text-anchor="middle" font-family="sans-serif">M'+Math.round(paybackM)+'</text>');
        }

        /* Start dot — draggable handle */
        parts.push('<circle class="gantt-start-handle" data-prj-id="'+prj.id+'" cx="'+xStart.toFixed(1)+'" cy="'+(yBar+barH/2)+'" r="4.5" fill="'+col+'" stroke="white" stroke-width="1.5" opacity="0.95" style="cursor:ew-resize"/>');

        /* Disb label inside bar */
        parts.push('<text x="'+(xStart+12)+'" y="'+(yBar+barH/2+4)+'" font-size="9" fill="#fff" font-family="sans-serif" font-weight="600">'+disbLabel+'</text>');

        /* Row label */
        parts.push('<text x="'+(padL-8)+'" y="'+(yBar+barH/2+4)+'" font-size="10" fill="'+self._tc("#3d4f61","#cbd5e1")+'" text-anchor="end" font-family="sans-serif">'+prj.name.substring(0,24)+'</text>');

        /* KPI chips inline */
        var tirVal  = prj._tir  || 0;
        var vanVal  = prj._van  || 0;
        var pbVal   = prj._payback || 0;
        var wacc    = self._props.discountRate || 0.08;
        var kpiCol  = tirVal > wacc ? "#16a34a" : "#dc2626";
        var kpiTxt  = "TIR " + (tirVal*100).toFixed(0) + "% · PB " + (pbVal > 0 ? "M"+Math.round(pbVal) : "—") + " · VAN " + (vanVal >= 0 ? "+" : "") + Math.round(vanVal) + "k";
        var kpiX    = xLifeEnd + 6;
        var kpiY    = yBar + barH / 2 + 3.5;
        if (kpiX + 110 > W - 4) { kpiX = Math.max(xStart, xLifeEnd - 115); kpiY = yBar - 4; }
        parts.push('<text x="'+kpiX.toFixed(1)+'" y="'+kpiY.toFixed(1)+'" font-size="8.5" fill="'+kpiCol+'" font-family="sans-serif" font-weight="600">'+kpiTxt+'</text>');
      });

      if (active.length === 0) {
        parts.push('<text x="350" y="80" font-size="13" fill="#aaa" text-anchor="middle">Sin proyectos activos</text>');
      }

      svg.setAttribute("viewBox", "0 0 "+W+" "+H);
      svg.innerHTML = '<defs>'+ganttDefs.join("")+'</defs>'+parts.join("");
      this._initGanttDrag();
    }

    /* ── Gantt drag + tooltip + project explorer ── */
    _initGanttDrag() {
      var self = this;
      var ganttSvg = self._shadowRoot.getElementById("ganttChart");
      if (!ganttSvg) return;
      var W = 700, padL = 180, padR = 20, totalM = 60;

      function xToM(x) { return Math.round(Math.max(0, Math.min(totalM - 1, (x - padL) / (W - padL - padR) * totalM))); }

      /* Drag handles */
      ganttSvg.querySelectorAll(".gantt-start-handle").forEach(function(circle) {
        circle.addEventListener("mousedown", function(eDown) {
          eDown.preventDefault();
          eDown.stopPropagation();
          var prjId = this.getAttribute("data-prj-id");
          var prjObj = null;
          for (var i = 0; i < self._projects.length; i++) {
            if (self._projects[i].id === prjId) { prjObj = self._projects[i]; break; }
          }
          if (!prjObj) return;
          var rect = ganttSvg.getBoundingClientRect();
          var scaleX = W / rect.width;
          function onMove(em) {
            var cx = em.clientX - rect.left;
            var newM = xToM(cx * scaleX);
            prjObj.startMonth = newM + 1;
            self._renderGantt();
          }
          function onUp() {
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onUp);
            self._recalculate();
            self._renderGantt();
            self._renderCashFlowChart();
            self._dispatchSacEvent("onChange");
          }
          document.addEventListener("mousemove", onMove);
          document.addEventListener("mouseup", onUp);
        });
      });

      /* Click bars → open Project Explorer */
      var ganttTooltip = self._shadowRoot.getElementById("ganttTooltip");
      ganttSvg.querySelectorAll(".gantt-bar-rect").forEach(function(rect) {
        rect.addEventListener("click", function() {
          var prjId = this.getAttribute("data-prj-id");
          self._openPrjExplorer(prjId);
        });
        rect.addEventListener("mousemove", function(e) {
          var prjId = this.getAttribute("data-prj-id");
          var prjObj = null;
          for (var i = 0; i < self._projects.length; i++) {
            if (self._projects[i].id === prjId) { prjObj = self._projects[i]; break; }
          }
          if (!prjObj || !ganttTooltip) return;
          var wacc = self._props.discountRate || 0.08;
          var tir  = prjObj._tir || 0;
          var van  = prjObj._van || 0;
          var pb   = prjObj._payback || 0;
          var pbTarget = self._props.paybackTarget || 18;
          var semaforo = (tir > wacc + 0.05 && pb > 0 && pb <= pbTarget) ? "APROBADO ✓" : (tir > wacc ? "REVISAR" : "EXCEDE RIESGO");
          ganttTooltip.innerHTML =
            '<strong style="font-size:12px">'+prjObj.name+'</strong><br>'
            + 'BU: ' + (prjObj.bu || "—") + ' · ' + (prjObj.buType === "digital" ? "Digital IT" : "Físico") + '<br>'
            + 'Inicio: M' + (prjObj.startMonth || 1) + ' · Vida: ' + (prjObj.usefulLife || 60) + 'm · Rampa: ' + (self._props.rampUpMonths || 0) + 'm<br>'
            + 'TIR: <b>' + (tir*100).toFixed(1) + '%</b> · VAN: <b>' + (van>=0?"+":"") + Math.round(van) + 'k€</b> · PB: <b>' + (pb>0?'M'+Math.round(pb):'—') + '</b><br>'
            + '<span style="color:' + ((tir > wacc + 0.05 && pb > 0 && pb <= pbTarget) ? "#86efac" : (tir > wacc ? "#fde68a" : "#fca5a5")) + ';font-weight:700">' + semaforo + '</span>';
          var sRect = self._shadowRoot.getElementById("ganttSection").getBoundingClientRect();
          ganttTooltip.style.left = (e.clientX - sRect.left + 10) + "px";
          ganttTooltip.style.top  = (e.clientY - sRect.top  - 10) + "px";
          ganttTooltip.style.display = "block";
        });
        rect.addEventListener("mouseleave", function() {
          if (ganttTooltip) ganttTooltip.style.display = "none";
        });
      });
    }

    _openPrjExplorer(prjId) {
      var self = this;
      var prj = null;
      for (var i = 0; i < self._projects.length; i++) {
        if (self._projects[i].id === prjId) { prj = self._projects[i]; break; }
      }
      if (!prj) return;
      var panel = self._shadowRoot.getElementById("prjExplorer");
      if (!panel) return;

      var nameEl = self._shadowRoot.getElementById("pexName");
      if (nameEl) nameEl.textContent = prj.name;

      var fields = [
        { slId:"pexStartM",  valId:"pexStartMVal",  get: function(p){ return (p.startMonth || 1) - 1; }, set: function(p,v){ p.startMonth = v + 1; }, fmt: function(v){ return "M"+(v+1); } },
        { slId:"pexLife",    valId:"pexLifeVal",     get: function(p){ return p.usefulLife || 60; },      set: function(p,v){ p.usefulLife = v; },        fmt: function(v){ return v+"m"; } },
        { slId:"pexRamp",    valId:"pexRampVal",     get: function(p){ return self._props.rampUpMonths || 0; }, set: function(p,v){ self._props.rampUpMonths = v; }, fmt: function(v){ return v===0?"Inmediata":v+"m"; } },
        { slId:"pexUnits",   valId:"pexUnitsVal",    get: function(p){ return p.units || 1; },            set: function(p,v){ p.units = v; },             fmt: function(v){ return v+"u"; } }
      ];

      fields.forEach(function(f) {
        var sl  = self._shadowRoot.getElementById(f.slId);
        var val = self._shadowRoot.getElementById(f.valId);
        if (!sl || !val) return;
        var curVal = f.get(prj);
        sl.value = curVal;
        val.textContent = f.fmt(curVal);
        sl.oninput = function() {
          var v = parseInt(this.value, 10);
          f.set(prj, v);
          val.textContent = f.fmt(v);
          self._recalculate();
          self._updatePexKpis(prj);
          self._renderGantt();
          self._renderCashFlowChart();
        };
      });

      self._updatePexKpis(prj);
      panel.style.display = "block";
      var closeBtn = self._shadowRoot.getElementById("pexClose");
      if (closeBtn) closeBtn.onclick = function() { panel.style.display = "none"; };
    }

    _updatePexKpis(prj) {
      var self = this;
      var kpiEl = self._shadowRoot.getElementById("pexKpis");
      if (!kpiEl) return;
      var tir     = prj._tir  || 0;
      var van     = prj._van  || 0;
      var pb      = prj._payback || 0;
      var wacc    = self._props.discountRate || 0.08;
      var capex   = (prj.units || 1) * (prj.unitCost || 100);
      var pbTarget = self._props.paybackTarget || 18;
      var tirColor = tir > wacc ? "#16a34a" : "#dc2626";
      var pbColor  = (pb > 0 && pb <= pbTarget) ? "#16a34a" : "#dc2626";
      kpiEl.innerHTML =
        '<div class="pex-kpi"><span class="pex-kpi-label">TIR</span><span class="pex-kpi-val" style="color:'+tirColor+'">'+(tir*100).toFixed(1)+'%</span></div>'
        + '<div class="pex-kpi"><span class="pex-kpi-label">VAN</span><span class="pex-kpi-val">'+(van>=0?"+":"")+Math.round(van)+'k</span></div>'
        + '<div class="pex-kpi"><span class="pex-kpi-label">Payback</span><span class="pex-kpi-val" style="color:'+pbColor+'">'+(pb>0?'M'+Math.round(pb):'—')+'</span></div>'
        + '<div class="pex-kpi"><span class="pex-kpi-label">CAPEX</span><span class="pex-kpi-val">'+Math.round(capex)+'k</span></div>';
    }

    /* ── CAPEX bar chart ── */
    _renderChart() {
      var self = this;
      var svg = this._shadowRoot.getElementById("capexChart");
      var W=700,labelW=188,rightPad=82,barArea=W-labelW-rightPad;
      var barH=20,rowH=40,topPad=5;
      var H = topPad + this._projects.length * rowH + 20;
      var hasA = !!this._scenarios.filter(function(s){ return s.active !== false; })[0];
      var firstActiveScen = this._scenarios.filter(function(s){ return s.active !== false; })[0];
      var capB = this._projects.map(function(p){ return p.enabled !== false ? p.units*p.unitCost : 0; });
      var capA = hasA ? firstActiveScen.projects.map(function(p){ return p.units*p.unitCost; }) : [];
      var maxVal = Math.max.apply(null, capB.concat(capA).concat([100]));
      var totalCapex = capB.reduce(function(a,v){ return a+v; }, 0);
      var defs = [], out = [];
      var buSeen = {};
      this._projects.forEach(function(prj) {
        if (!buSeen[prj.bu]) {
          buSeen[prj.bu] = true;
          var c = BU_COLORS[prj.bu] || "#555";
          var cLight = lightenColor(c, 35);
          defs.push('<linearGradient id="barGrad_'+prj.bu+'" x1="0" y1="0" x2="1" y2="0">'
            +'<stop offset="0%" stop-color="'+c+'" stop-opacity="1"/>'
            +'<stop offset="55%" stop-color="'+c+'" stop-opacity="0.88"/>'
            +'<stop offset="100%" stop-color="'+cLight+'" stop-opacity="0.95"/>'
            +'</linearGradient>');
        }
      });
      /* chart background */
      defs.push('<linearGradient id="capexChartBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#eef2f8"/></linearGradient>');
      out.push('<rect x="'+labelW+'" y="0" width="'+barArea+'" height="'+H+'" rx="4" fill="url(#capexChartBg)" opacity="0.45"/>');
      /* vertical grid lines at 25%, 50%, 75% */
      [0.25, 0.5, 0.75].forEach(function(pct){
        var gx = labelW + pct * barArea;
        out.push('<line x1="'+gx.toFixed(1)+'" y1="0" x2="'+gx.toFixed(1)+'" y2="'+H+'" stroke="#E5E8EB" stroke-width="0.5" stroke-dasharray="2,3"/>');
      });
      /* Tooltip group for CAPEX bars */
      var tipBg = self._tc("white","#1e293b"), tipBorder = self._tc("#c8d5df","#334155");
      out.push('<g id="capexTip" visibility="hidden" pointer-events="none" transform="translate(0,0)">'
        +'<rect id="capexTipBg" x="0" y="0" width="170" height="52" rx="5" fill="'+tipBg+'" stroke="'+tipBorder+'" stroke-width="0.75" opacity="0.96"/>'
        +'<text id="capexTipName" x="8" y="13" font-size="9.5" font-weight="700" fill="'+self._tc("#0a2e5c","#e2e8f0")+'" font-family="\'72\',sans-serif"> </text>'
        +'<text id="capexTipVal" x="8" y="26" font-size="9" fill="'+self._tc("#3b4a5c","#94a3b8")+'" font-family="\'72\',sans-serif"> </text>'
        +'<text id="capexTipPct" x="8" y="38" font-size="9" fill="'+self._tc("#6b7c8d","#64748b")+'" font-family="\'72\',sans-serif"> </text>'
        +'<text id="capexTipDiff" x="8" y="50" font-size="9" fill="'+self._tc("#6b7c8d","#64748b")+'" font-family="\'72\',sans-serif"> </text>'
        +'</g>');
      this._projects.forEach(function(prj,idx){
        var y=topPad+idx*rowH, color=BU_COLORS[prj.bu]||"#555";
        var wB=(capB[idx]/maxVal)*barArea, wA=hasA?(capA[idx]/maxVal)*barArea:0;
        var shortName = prj.name.length>28?prj.name.substring(0,26)+"…":prj.name;
        /* row separator */
        if (idx > 0) out.push('<line x1="0" y1="'+y+'" x2="'+W+'" y2="'+y+'" stroke="#eef2f8" stroke-width="0.5"/>');
        out.push('<text x="'+(labelW-7)+'" y="'+(y+barH/2+4)+'" text-anchor="end" font-size="11" fill="'+self._tc("#222b35","#e2e8f0")+'" font-family="\'72\',sans-serif">'+shortName+'</text>');
        out.push('<rect x="0" y="'+(y+3)+'" width="34" height="16" rx="8" fill="'+color+'" opacity="0.15"/>');
        out.push('<text x="17" y="'+(y+14)+'" text-anchor="middle" font-size="9" fill="'+color+'" font-weight="700">'+prj.bu+'</text>');
        out.push('<rect x="'+labelW+'" y="'+y+'" width="'+barArea+'" height="'+barH+'" rx="3" fill="'+self._tc("#f0f4f8","#334155")+'"/>');
        if (hasA && wA>0) out.push('<rect x="'+labelW+'" y="'+(y+2)+'" width="'+wA+'" height="'+(barH-4)+'" rx="2" fill="'+color+'" opacity="0.2"/>');
        if (wB>0) {
          /* shadow */
          out.push('<rect x="'+(labelW+2)+'" y="'+(y+2)+'" width="'+wB.toFixed(1)+'" height="'+barH+'" rx="3" fill="'+color+'" opacity="0.08"/>');
          /* main bar with animation */
          out.push('<rect x="'+labelW+'" y="'+y+'" width="'+wB.toFixed(1)+'" height="'+barH+'" rx="3" fill="url(#barGrad_'+prj.bu+')">'
            +'<animate attributeName="width" from="0" to="'+wB.toFixed(1)+'" dur="0.38s" begin="'+(idx*0.07).toFixed(2)+'s" calcMode="spline" keySplines="0.4 0 0.2 1" fill="freeze"/>'
            +'</rect>');
          /* glass highlight */
          if (wB > 6) out.push('<rect x="'+(labelW+2)+'" y="'+(y+1)+'" width="'+(wB-4).toFixed(1)+'" height="'+(barH/3).toFixed(1)+'" rx="1" fill="white" opacity="0.18"/>');
          /* end dot */
          out.push('<circle cx="'+(labelW+wB).toFixed(1)+'" cy="'+(y+barH/2)+'" r="4" fill="'+color+'" opacity="0.9" stroke="white" stroke-width="1"/>');
        }
        out.push('<text x="'+(labelW+wB+10)+'" y="'+(y+barH/2+4)+'" font-size="11" fill="'+color+'" font-weight="600" font-family="\'72\',sans-serif">'+fmt(capB[idx])+' k€</text>');
        if (hasA) {
          var diff=capB[idx]-capA[idx];
          if (diff!==0) { var dc=diff>0?"#bb0000":"#107e3e"; out.push('<text x="'+(W-4)+'" y="'+(y+barH/2+4)+'" text-anchor="end" font-size="10" fill="'+dc+'">'+(diff>0?"+":"")+fmt(diff)+'</text>'); }
        }
        /* Hover zone per row */
        out.push('<rect class="capex-hover-row" data-idx="'+idx+'" x="0" y="'+y+'" width="'+W+'" height="'+rowH+'" fill="transparent" cursor="crosshair" style="pointer-events:all;"/>');
      });
      var legY=H-9;
      out.push('<rect x="'+labelW+'" y="'+(legY-10)+'" width="13" height="10" rx="2" fill="url(#barGrad_BU1)"/>');
      out.push('<text x="'+(labelW+17)+'" y="'+legY+'" font-size="10" fill="'+self._tc("#444","#94a3b8")+'">Simulación actual</text>');
      if (hasA) {
        var scenLabel = firstActiveScen.name;
        out.push('<rect x="'+(labelW+120)+'" y="'+(legY-7)+'" width="13" height="6" rx="2" fill="#aaa" opacity="0.6"/>');
        out.push('<text x="'+(labelW+137)+'" y="'+legY+'" font-size="10" fill="'+self._tc("#444","#94a3b8")+'">'+scenLabel+'</text>');
      }
      svg.innerHTML = '<defs>'+defs.join("")+'</defs>'+out.join("");
      this._shadowRoot.getElementById("chartSubtitle").textContent = hasA ? "Barras difuminadas = "+firstActiveScen.name+" · Columna derecha = Δ vs "+firstActiveScen.name : "";

      /* Dynamic CAPEX legend by BU */
      var capexLegend = this._shadowRoot.getElementById("capexLegend");
      if (capexLegend) {
        var legendItems = [];
        var buSeen2 = {};
        this._projects.forEach(function(prj){
          if (!buSeen2[prj.bu]) {
            buSeen2[prj.bu] = true;
            var c = BU_COLORS[prj.bu] || "#555";
            legendItems.push('<span class="legend-item" style="margin-right:14px;"><span class="legend-dot" style="background:' + c + '"></span>' + prj.bu + ' ' + prj.buName + '</span>');
          }
        });
        capexLegend.innerHTML = legendItems.join("");
      }

      /* Store for tooltip */
      var self = this;
      var capexData = { projects: this._projects, capB: capB, capA: capA, hasA: hasA, totalCapex: totalCapex, labelW: labelW, rowH: rowH, topPad: topPad, W: W, H: H };
      this._attachCapexMouseEvents(capexData);
    }

    /* ── Cash flow curves chart ── */
    _renderCashFlowChart() {
      var self = this;
      var svg = this._shadowRoot.getElementById("cfChart");
      if (!svg) return;
      var W=700,H=185,padL=62,padR=88,padT=14,padB=32;
      var cW=W-padL-padR, cH=H-padT-padB;
      var maxMonthsFull = Math.max.apply(null, this._projects.filter(function(p){ return p.enabled !== false; }).map(function(p){ return p.usefulLife; }).concat([12]));
      var startM = self._cfRangeStart || 0;
      var endMFull = self._cfRangeEnd > 0 ? self._cfRangeEnd : Math.min(maxMonthsFull, 60);
      var maxMonths = endMFull;
      var spanM = maxMonths - startM || 1;

      var projectCurves = this._projects.map(function(prj){
        if (prj.enabled === false) return null;
        var capex = prj.units * prj.unitCost;
        if (capex === 0) return null;
        var monthly = self._buildMonthlyCfs(prj);
        var pts = [monthly[0]];
        for (var m = 1; m <= maxMonths; m++) {
          pts.push(pts[pts.length-1] + (m < monthly.length ? monthly[m] : 0));
        }
        var paybackM = null;
        for (var pm = 1; pm < pts.length; pm++) {
          if (pts[pm - 1] < 0 && pts[pm] >= 0) { paybackM = pm; break; }
        }
        return { prj: prj, pts: pts, capex: capex, paybackM: paybackM };
      }).filter(Boolean);

      var scenOverlayCurves = [];
      self._scenarios.forEach(function(scen) {
        if (scen.active === false) return;
        var sCurves = [];
        scen.projects.forEach(function(sprj) {
          if (sprj.enabled === false) return;
          var capex = sprj.units * sprj.unitCost;
          if (capex === 0) return;
          var smonthly = self._buildMonthlyCfs(sprj, scen.params);
          var spts = [smonthly[0]];
          for (var m = 1; m <= maxMonths; m++) {
            spts.push(spts[spts.length-1] + (m < smonthly.length ? smonthly[m] : 0));
          }
          sCurves.push({ prj: sprj, pts: spts });
        });
        scenOverlayCurves.push({ name: scen.name, color: scen.color, curves: sCurves });
      });

      if (projectCurves.length === 0) {
        svg.innerHTML = '<text x="350" y="92" text-anchor="middle" font-size="13" fill="#8899aa">Sin datos — ajusta los sliders a valores > 0</text>';
        return;
      }

      var allVals = [];
      projectCurves.forEach(function(d){ d.pts.forEach(function(v){ allVals.push(v); }); });
      scenOverlayCurves.forEach(function(scen){ scen.curves.forEach(function(d){ d.pts.forEach(function(v){ allVals.push(v); }); }); });
      /* Include projection extremes in Y range */
      this._projections.forEach(function(proj){
        projectCurves.forEach(function(d){
          var projPrj = JSON.parse(JSON.stringify(d.prj));
          projPrj.ttvPerUnit = projPrj.ttvPerUnit * proj.ttvMult;
          var pMonthly = self._buildMonthlyCfs(projPrj);
          var pPts = [pMonthly[0]];
          for (var m=1; m<=maxMonths; m++) pPts.push(pPts[pPts.length-1]+(m<pMonthly.length?pMonthly[m]:0));
          pPts.forEach(function(v){ allVals.push(v); });
        });
      });
      /* Include portfolio total and amortization ranges if toggled on */
      if (this._cfShowPortfolio) {
        for (var pv=0; pv<=maxMonths; pv++) {
          var pvSum=0; projectCurves.forEach(function(d){ pvSum+=(d.pts[pv]!==undefined?d.pts[pv]:d.pts[d.pts.length-1]); });
          allVals.push(pvSum);
        }
      }
      if (this._cfShowAmort) {
        var tcfA = projectCurves.reduce(function(a,d){ return a+d.capex; }, 0);
        var tuA  = Math.max.apply(null, projectCurves.map(function(d){ return d.prj.usefulLife; }).concat([maxMonths]));
        allVals.push(-(maxMonths * (tuA>0 ? tcfA/tuA : 0)));
      }
      var yMin=Math.min.apply(null,allVals.concat([0])), yMax=Math.max.apply(null,allVals.concat([0]));
      var yRange=(yMax-yMin)||1;
      yMin-=yRange*0.07; yMax+=yRange*0.07; yRange=yMax-yMin;

      var step = niceStep(yRange,5);
      var gStart = Math.ceil(yMin/step)*step;

      function xP(m){ return padL+((m-startM)/spanM)*cW; }
      function yP(v){ return padT+cH-((v-yMin)/yRange)*cH; }
      function toPts(arr){
        var sliced = arr.slice(startM, maxMonths+1);
        return sliced.map(function(v,i){ return [xP(startM+i), yP(v)]; });
      }

      var defs = [], out = [];

      /* Background + zone bands */
      defs.push('<linearGradient id="cfBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fafbfd"/><stop offset="100%" stop-color="#f1f5fa"/></linearGradient>');
      out.push('<rect x="'+padL+'" y="'+padT+'" width="'+cW+'" height="'+cH+'" fill="url(#cfBg)" rx="2"/>');
      /* positive zone (green tint) and negative zone (red tint) */
      var yZero = yP(0);
      if (yZero > padT) out.push('<rect x="'+padL+'" y="'+padT+'" width="'+cW+'" height="'+(yZero-padT).toFixed(1)+'" fill="#f0fdf4" opacity="0.30"/>');
      if (yZero < padT+cH) out.push('<rect x="'+padL+'" y="'+yZero.toFixed(1)+'" width="'+cW+'" height="'+(padT+cH-yZero).toFixed(1)+'" fill="#fff5f5" opacity="0.25"/>');

      /* Gradient defs per project — 4-stop richer gradient */
      projectCurves.forEach(function(d, di) {
        var color = BU_COLORS[d.prj.bu] || "#555";
        defs.push('<linearGradient id="cfGrad'+di+'" gradientUnits="userSpaceOnUse" x1="0" y1="'+padT+'" x2="0" y2="'+(padT+cH)+'">'
          +'<stop offset="0%" stop-color="'+color+'" stop-opacity="0.40"/>'
          +'<stop offset="40%" stop-color="'+color+'" stop-opacity="0.20"/>'
          +'<stop offset="75%" stop-color="'+color+'" stop-opacity="0.08"/>'
          +'<stop offset="100%" stop-color="'+color+'" stop-opacity="0.00"/>'
          +'</linearGradient>');
        defs.push('<linearGradient id="cfBandGrad'+di+'" gradientUnits="userSpaceOnUse" x1="0" y1="'+padT+'" x2="0" y2="'+(padT+cH)+'">'
          +'<stop offset="0%" stop-color="'+color+'" stop-opacity="0.11"/>'
          +'<stop offset="100%" stop-color="'+color+'" stop-opacity="0.01"/>'
          +'</linearGradient>');
      });

      /* Grid lines and Y labels */
      for (var gv=gStart; gv<=yMax+step*0.01; gv+=step) {
        if (gv<yMin-step*0.01) continue;
        var gy=yP(gv), isZ=Math.abs(gv)<step*0.01;
        out.push('<line x1="'+padL+'" y1="'+gy+'" x2="'+(padL+cW)+'" y2="'+gy+'" stroke="'+(isZ?self._tc("#94a3b8","#475569"):self._tc("#eaecf0","#334155"))+'" stroke-width="'+(isZ?1.5:0.75)+'" '+(isZ?'':'stroke-dasharray="4,6"')+' opacity="'+(isZ?1:0.5)+'"/>');
        var yLbl=Math.abs(gv)>=10000?fmt(gv/1000,1)+"M":fmt(gv,0);
        out.push('<text x="'+(padL-5)+'" y="'+(gy+4)+'" text-anchor="end" font-size="9" fill="'+(isZ?self._tc("#3b4a5c","#94a3b8"):self._tc("#9aaabb","#64748b"))+'" font-family="\'72\',sans-serif">'+yLbl+'</text>');
      }

      /* X ticks — adapt step and labels to granularity setting */
      var gran = self._cfGranularity || "M";
      var xTickStep, xLabelFn;
      if (gran === "A") {
        xTickStep = 12;
        xLabelFn = function(m){ return m === startM ? (startM === 0 ? "M1" : "M"+(startM+1)) : "Año "+(Math.round(m/12)); };
      } else if (gran === "Q") {
        xTickStep = 3;
        xLabelFn = function(m){ return m === startM ? (startM === 0 ? "M1" : "M"+(startM+1)) : "Q"+(Math.round(m/3)); };
      } else {
        xTickStep = spanM <= 24 ? 6 : 12;
        xLabelFn = function(m){ return m === 0 ? "0m" : (m % 12 === 0 ? (m/12)+"a" : m+"m"); };
      }
      /* Align ticks to multiples of xTickStep starting from 0 (not startM) */
      var firstTick = startM === 0 ? 0 : Math.ceil(startM / xTickStep) * xTickStep;
      for (var m=firstTick; m<=maxMonths; m+=xTickStep) {
        var mx=xP(m);
        if (mx < padL - 2 || mx > padL + cW + 2) continue;
        out.push('<text x="'+mx+'" y="'+(padT+cH+13)+'" text-anchor="middle" font-size="9" fill="'+self._tc("#9aaabb","#64748b")+'" font-family="\'72\',sans-serif">'+xLabelFn(m)+'</text>');
      }
      out.push('<text x="'+(padL+cW/2)+'" y="'+(H-2)+'" text-anchor="middle" font-size="9.5" fill="'+self._tc("#6b7c8d","#94a3b8")+'" font-family="\'72\',sans-serif">Meses desde la inversión inicial</text>');

      /* Scenario overlays — dashed Bézier for each active scenario */
      scenOverlayCurves.forEach(function(scen){
        scen.curves.forEach(function(d){
          out.push('<path d="'+smoothBezier(toPts(d.pts))+'" fill="none" stroke="'+scen.color+'" stroke-width="1.6" stroke-dasharray="6,4" opacity="0.55" stroke-linecap="round"/>');
        });
        if (scen.curves.length > 0) {
          var lastCurve = scen.curves[scen.curves.length-1];
          var lastPt = lastCurve.pts[lastCurve.pts.length-1];
          var lx = xP(lastCurve.pts.length-1).toFixed(1);
          var ly = yP(lastPt).toFixed(1);
          out.push('<circle cx="'+lx+'" cy="'+ly+'" r="3.5" fill="'+scen.color+'" stroke="white" stroke-width="1.5"/>');
          out.push('<text x="'+(Number(lx)+6)+'" y="'+(Number(ly)+4)+'" font-size="8.5" fill="'+scen.color+'" font-weight="600" font-family="\'72\',sans-serif">'+scen.name.substring(0,12)+'</text>');
        }
      });

      /* Confidence bands — smooth closed Bézier (with IDs for interactive legend) */
      projectCurves.forEach(function(d, di){
        var upper=d.pts.map(function(v){ return v*1.1; });
        var lower=d.pts.map(function(v){ return v*0.9; });
        var upperPts = toPts(upper);
        var lowerPts = toPts(lower).slice().reverse();
        var bandPath = smoothBezier(upperPts) + " " + smoothBezier(lowerPts).replace("M","L") + " Z";
        out.push('<path id="cfCurveBand'+di+'" d="'+bandPath+'" fill="url(#cfBandGrad'+di+')" opacity="1"/>');
      });

      /* Gradient area fills (with IDs) */
      projectCurves.forEach(function(d, di){
        var coordPts = toPts(d.pts);
        var areaPath = smoothBezier(coordPts)
          + " L"+xP(maxMonths).toFixed(2)+","+yP(0).toFixed(2)
          + " L"+padL.toFixed(2)+","+yP(0).toFixed(2)+" Z";
        out.push('<path id="cfCurveArea'+di+'" d="'+areaPath+'" fill="url(#cfGrad'+di+')" opacity="1"/>');
      });

      /* Projection curves (custom user what-if lines) */
      self._projections.forEach(function(proj){
        var projColor = proj.color;
        projectCurves.forEach(function(d){
          var projPrj = JSON.parse(JSON.stringify(d.prj));
          projPrj.ttvPerUnit = projPrj.ttvPerUnit * proj.ttvMult;
          var pMonthly = self._buildMonthlyCfs(projPrj);
          var pPts = [pMonthly[0]];
          for (var pm2=1; pm2<=maxMonths; pm2++) pPts.push(pPts[pPts.length-1]+(pm2<pMonthly.length?pMonthly[pm2]:0));
          out.push('<path d="'+smoothBezier(toPts(pPts))+'" fill="none" stroke="'+projColor+'" stroke-width="1.5" stroke-dasharray="4,2,1,2" opacity="0.75"/>');
        });
      });

      /* Optional: Portfolio total aggregate curve */
      if (self._cfShowPortfolio) {
        var portPts = [];
        for (var pm3=0; pm3<=maxMonths; pm3++) {
          var sum3 = 0;
          projectCurves.forEach(function(d){ sum3 += (d.pts[pm3] !== undefined ? d.pts[pm3] : d.pts[d.pts.length-1]); });
          portPts.push(sum3);
        }
        out.push('<path d="'+smoothBezier(toPts(portPts))+'" fill="none" stroke="'+self._tc("#0a2e5c","#93c5fd")+'" stroke-width="3" stroke-linecap="round" opacity="0.85" stroke-dasharray="none"/>');
        var pLastX = xP(portPts.length-1).toFixed(2), pLastY = yP(portPts[portPts.length-1]).toFixed(2);
        out.push('<text x="'+(Number(pLastX)+5)+'" y="'+(Number(pLastY)-5)+'" font-size="9" fill="'+self._tc("#0a2e5c","#93c5fd")+'" font-weight="700" font-family="\'72\',sans-serif">Total</text>');
      }

      /* Optional: Accumulated amortization curve — sum per-project amort (capex/usefulLife) month by month */
      if (self._cfShowAmort) {
        var amortPts = [];
        for (var am=0; am<=maxMonths; am++) {
          var cumAmort = 0;
          projectCurves.forEach(function(d){
            /* Only accumulate amortization up to the project's own useful life */
            if (am <= d.prj.usefulLife && d.prj.usefulLife > 0) {
              cumAmort += am * (d.capex / d.prj.usefulLife);
            } else if (d.prj.usefulLife > 0) {
              cumAmort += d.capex;  /* fully amortized beyond usefulLife */
            }
          });
          amortPts.push(-cumAmort);
        }
        out.push('<path d="'+smoothBezier(toPts(amortPts))+'" fill="none" stroke="'+self._tc("#C77300","#fb923c")+'" stroke-width="1.5" stroke-dasharray="6,3" opacity="0.65"/>');
        var aLastX = xP(amortPts.length-1).toFixed(2), aLastY = yP(amortPts[amortPts.length-1]).toFixed(2);
        out.push('<text x="'+(Number(aLastX)+5)+'" y="'+(Number(aLastY)+4)+'" font-size="9" fill="'+self._tc("#C77300","#fb923c")+'" font-weight="700" font-family="\'72\',sans-serif">Amort.</text>');
      }

      /* Pre-compute vertical offsets so overlapping payback pills don't collide */
      var pbOffsets = {};
      projectCurves.forEach(function(d, di) {
        if (!d.paybackM || d.paybackM <= 0) return;
        pbOffsets[di] = 0;
        for (var dj = 0; dj < di; dj++) {
          var other = projectCurves[dj];
          if (!other.paybackM || other.paybackM <= 0) continue;
          if (Math.abs(xP(d.paybackM) - xP(other.paybackM)) < 36) {
            pbOffsets[di] = (pbOffsets[dj] || 0) + 14;
          }
        }
      });

      /* Main lines + markers (with IDs for interactive legend) */
      projectCurves.forEach(function(d, di){
        var color=BU_COLORS[d.prj.bu]||"#555";
        var coordPts = toPts(d.pts);
        var bezierPath = smoothBezier(coordPts);
        /* glow layer */
        out.push('<path d="'+bezierPath+'" fill="none" stroke="'+color+'" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0.12"/>');
        /* main line */
        out.push('<path id="cfCurvePath'+di+'" d="'+bezierPath+'" fill="none" stroke="'+color+'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="cf-draw" style="animation-delay:'+(di*0.12).toFixed(2)+'s"/>');
        out.push('<circle cx="'+xP(startM).toFixed(2)+'" cy="'+yP(d.pts[startM] !== undefined ? d.pts[startM] : d.pts[0]).toFixed(2)+'" r="4" fill="'+color+'" stroke="white" stroke-width="1.5"/>');
        if (d.paybackM && d.paybackM <= maxMonths && d.paybackM >= startM && d.paybackM > 0) {
          var pbX = xP(d.paybackM).toFixed(2);
          var yZ  = yP(0).toFixed(2);
          var tx = Number(pbX), ty = Number(yZ);
          /* Triangle marker ▼ on the zero line */
          var triPath = 'M'+(tx-5)+','+(ty-9)+' L'+(tx+5)+','+(ty-9)+' L'+tx+','+(ty-1)+' Z';
          out.push('<path d="'+triPath+'" fill="'+color+'" opacity="0.85"/>');
          if (ty - padT > 20) {
            var pillY = padT + 1 + (pbOffsets[di] || 0);
            out.push('<line x1="'+pbX+'" y1="'+(ty-9)+'" x2="'+pbX+'" y2="'+(pillY+12)+'" stroke="'+color+'" stroke-width="1" stroke-dasharray="3,2" opacity="0.35"/>');
            out.push('<rect x="'+(tx-16).toFixed(1)+'" y="'+pillY+'" width="32" height="12" rx="4" fill="white" opacity="0.92" stroke="'+color+'" stroke-width="0.75"/>');
            out.push('<text x="'+pbX+'" y="'+(pillY+9)+'" font-size="8.5" fill="'+color+'" font-weight="700" text-anchor="middle" font-family="\'72\',sans-serif">'+fmt(d.paybackM,0)+'m</text>');
          }
        }
        var lastV=d.pts[d.pts.length-1], endX=xP(d.pts.length-1).toFixed(2), endY=yP(lastV).toFixed(2);
        out.push('<circle cx="'+endX+'" cy="'+endY+'" r="4.5" fill="'+color+'" stroke="white" stroke-width="1.5"/>');
        out.push('<text x="'+(Number(endX)+6)+'" y="'+(Number(endY)+4)+'" font-size="9" fill="'+color+'" font-weight="700" font-family="\'72\',sans-serif">'+(lastV>=0?"+":"")+fmt(lastV,0)+'</text>');
      });

      /* Multi-algorithm overlay curves (from Estudio Comparativo checkboxes) */
      self._comparedMethods.forEach(function(method) {
        if (method === self._forecastMethod) return;
        var color = ALGO_COLORS[method] || "#888";
        var label = ALGO_DESC[method] || method;
        var savedMethod = self._forecastMethod;
        self._forecastMethod = method;
        var ovPts = [];
        for (var oi = 0; oi <= maxMonths; oi++) ovPts.push(0);
        self._projects.forEach(function(prj) {
          if (prj.enabled === false) return;
          var capex = prj.units * prj.unitCost;
          if (capex === 0) return;
          var monthly = self._buildMonthlyCfs(prj);
          var cum = monthly[0];
          ovPts[0] += cum;
          for (var omi = 1; omi <= maxMonths; omi++) {
            cum += (omi < monthly.length ? monthly[omi] : 0);
            ovPts[omi] += cum;
          }
        });
        self._forecastMethod = savedMethod;
        out.push('<path d="'+smoothBezier(toPts(ovPts))+'" fill="none" stroke="'+color+'" stroke-width="2" stroke-dasharray="8,4" opacity="0.75" stroke-linecap="round"/>');
        var ovEndX = xP(ovPts.length-1).toFixed(2), ovEndY = yP(ovPts[ovPts.length-1]).toFixed(2);
        out.push('<text x="'+(Number(ovEndX)+5)+'" y="'+(Number(ovEndY)-4)+'" font-size="8.5" fill="'+color+'" font-weight="700" font-family="\'72\',sans-serif">'+label+'</text>');
      });

      /* Tooltip SVG layer (always on top) */
      out.push('<line id="cfHairline" x1="100" y1="'+padT+'" x2="100" y2="'+(padT+cH)+'" stroke="#b0c4d4" stroke-width="1" stroke-dasharray="3,2" visibility="hidden" pointer-events="none"/>');
      var tipRowH = 13, tipPadT = 18, tipW = 160, tipH2 = tipPadT + projectCurves.length * tipRowH + 4;
      var tipValLines = projectCurves.map(function(d, di){
        return '<text id="cfTipVal'+di+'" x="8" y="'+(tipPadT+di*tipRowH)+'" font-size="9" font-family="\'72\',sans-serif" fill="'+BU_COLORS[d.prj.bu]+'" font-weight="600"> </text>';
      }).join("");
      out.push('<g id="cfTip" visibility="hidden" pointer-events="none" transform="translate(0,0)">'
        +'<rect id="cfTipBg" x="0" y="0" width="'+tipW+'" height="'+tipH2+'" rx="5" fill="white" stroke="#c8d5df" stroke-width="0.75" opacity="0.96"/>'
        +'<text id="cfTipMonth" x="8" y="13" font-size="9" font-weight="700" fill="#0a2e5c" font-family="\'72\',sans-serif"> </text>'
        +tipValLines
        +'</g>');
      /* Transparent overlay captures mouse events over chart area */
      out.push('<rect id="cfOverlay" x="'+padL+'" y="'+padT+'" width="'+cW+'" height="'+cH+'" fill="transparent" cursor="crosshair" style="pointer-events:all;"/>');

      svg.innerHTML = '<defs>'+defs.join("")+'</defs>'+out.join("");

      /* Store hover data for event handler */
      this._cfHoverData = { curves: projectCurves, padL:padL, padT:padT, cW:cW, cH:cH, W:W, H:H, maxMonths:maxMonths, startM:startM, spanM:spanM, yMin:yMin, yRange:yRange };
      this._attachCfMouseEvents();
      this._cfSliderInited = false;
      this._initCfSlider();

      /* Build legend with payback info + interactive data-di attributes + projection pills */
      var legendEl = this._shadowRoot.getElementById("cfLegend");
      if (legendEl) {
        var legendHtml = projectCurves.map(function(d, di){
          var pbStr = d.paybackM ? " · "+fmt(d.paybackM,0)+"m payback" : "";
          return '<div class="legend-item" data-di="'+di+'" title="'+d.prj.name+(pbStr?pbStr:"")+'">'
            +'<div class="legend-swatch" style="background:'+BU_COLORS[d.prj.bu]+'"></div>'
            +d.prj.name+'<span style="color:#8899aa;font-size:9.5px;margin-left:4px;">'+pbStr+'</span>'
            +'</div>';
        }).join("");
        if (scenOverlayCurves.length) {
          scenOverlayCurves.forEach(function(scen){
            legendHtml += '<div class="legend-item"><div class="legend-dash" style="border-color:'+scen.color+';border-top:2px dashed '+scen.color+';height:0;width:16px;margin-top:8px;"></div><span style="color:'+scen.color+';">'+scen.name+'</span></div>';
          });
        }
        legendHtml += '<div class="legend-item"><div class="legend-swatch" style="background:#cdd9e5;border:none;height:8px;border-radius:3px;opacity:0.6;"></div>Banda confianza ±10%</div>';
        self._projections.forEach(function(proj){
          var sign = proj.ttvMult>=1?"+":"";
          var adj = sign+Math.round((proj.ttvMult-1)*100)+"%";
          legendHtml += '<div class="legend-item" style="cursor:default;">'
            +'<div class="legend-swatch" style="background:'+proj.color+';height:2px;border-top:2px dashed '+proj.color+';"></div>'
            +'<span style="color:'+proj.color+';font-weight:700;">'+proj.name+'</span>'
            +'<span style="color:#8899aa;font-size:9.5px;margin-left:4px;">TTV '+adj+'</span>'
            +'<button class="legend-del-proj" data-id="'+proj.id+'" title="Eliminar proyección">✕</button>'
            +'</div>';
        });
        legendEl.innerHTML = legendHtml;
      }

      /* Projection panel: update "add" button disabled state + list */
      var btnAdd = this._shadowRoot.getElementById("btnAddProj");
      if (btnAdd) btnAdd.disabled = (this._projections.length >= 4);
    }

    /* ── Portfolio matrix ── */
    _renderPortfolioMatrix() {
      var self = this;
      var svg = this._shadowRoot.getElementById("portfolioChart");
      if (!svg) return;
      var W=700,H=200,padL=68,padR=24,padT=18,padB=38;
      var cW=W-padL-padR, cH=H-padT-padB;
      var dr = this._props.discountRate;

      var pts = this._projects.map(function(prj){
        if (prj.enabled === false) return null;
        var capex=prj.units*prj.unitCost; if(capex===0) return null;
        var cfs=self._buildCfs(prj);
        var van=calcNPV(cfs,dr), tir=(cfs.length>1&&cfs[1]>0)?calcIRR(cfs):NaN;
        return { prj: prj, capex: capex, van: van, tir: tir };
      }).filter(Boolean);

      if (!pts.length) { svg.innerHTML='<text x="350" y="100" text-anchor="middle" font-size="13" fill="'+self._tc("#8899aa","#64748b")+'">Sin datos</text>'; return; }

      var validTirs=pts.filter(function(d){return !isNaN(d.tir);}).map(function(d){return d.tir*100;});
      var xMax=validTirs.length>0?Math.max.apply(null,validTirs)*1.25:dr*100*3;
      xMax=Math.max(xMax,dr*100*2,15);
      var vans=pts.map(function(d){return d.van;});
      var yMin=Math.min.apply(null,vans.concat([0])), yMax=Math.max.apply(null,vans.concat([0]));
      var yRange=(yMax-yMin)||1;
      yMin-=yRange*0.22; yMax+=yRange*0.22; yRange=yMax-yMin;
      var maxCapex=Math.max.apply(null,pts.map(function(d){return d.capex;}));

      function xP(t){ return padL+((t-0)/(xMax-0))*cW; }
      function yP(v){ return padT+cH-((v-yMin)/yRange)*cH; }
      function bR(c){ return 9+Math.sqrt(c/maxCapex)*25; }

      var out=[], defs=[], yStep=niceStep(yRange,5), ygS=Math.ceil(yMin/yStep)*yStep;
      /* chart background */
      defs.push('<linearGradient id="portBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#f1f5fa"/></linearGradient>');
      out.push('<rect x="'+padL+'" y="'+padT+'" width="'+cW+'" height="'+cH+'" fill="url(#portBg)" rx="2"/>');
      /* quadrant overlays based on WACC and zero VAN */
      var waccXq = xP(dr*100);
      var vanZeroY = yP(0);
      /* good quadrant: TIR > WACC and VAN > 0 */
      if (waccXq < padL+cW) out.push('<rect x="'+Math.max(padL,waccXq).toFixed(1)+'" y="'+padT+'" width="'+(padL+cW-Math.max(padL,waccXq)).toFixed(1)+'" height="'+(Math.min(padT+cH,vanZeroY)-padT).toFixed(1)+'" fill="#f0fdf4" opacity="0.25"/>');
      /* bad quadrant: TIR < WACC and VAN < 0 */
      if (waccXq > padL) out.push('<rect x="'+padL+'" y="'+Math.min(vanZeroY,padT+cH).toFixed(1)+'" width="'+(Math.min(waccXq,padL+cW)-padL).toFixed(1)+'" height="'+(padT+cH-Math.min(vanZeroY,padT+cH)).toFixed(1)+'" fill="#fff5f5" opacity="0.25"/>');
      for (var yg=ygS; yg<=yMax+yStep*0.01; yg+=yStep) {
        if (yg<yMin-yStep*0.01) continue;
        var yGpos=yP(yg), isY0=Math.abs(yg)<yStep*0.01;
        out.push('<line x1="'+padL+'" y1="'+yGpos+'" x2="'+(padL+cW)+'" y2="'+yGpos+'" stroke="'+(isY0?self._tc("#a0b4c8","#475569"):self._tc("#e9eef3","#334155"))+'" stroke-width="'+(isY0?1.5:1)+'" '+(isY0?'':'stroke-dasharray="4,3"')+'/>');
        out.push('<text x="'+(padL-5)+'" y="'+(yGpos+4)+'" text-anchor="end" font-size="9" fill="'+(isY0?self._tc("#3b4a5c","#94a3b8"):self._tc("#8899aa","#64748b"))+'" font-family="\'72\',sans-serif">'+(Math.abs(yg)>=10000?fmt(yg/1000,1)+"M":fmt(yg,0))+'</text>');
      }
      var xStep=niceStep(xMax,6);
      for (var xg=0; xg<=xMax+xStep*0.01; xg+=xStep) {
        var xGpos=xP(xg); if(xGpos<padL||xGpos>padL+cW) continue;
        out.push('<line x1="'+xGpos+'" y1="'+padT+'" x2="'+xGpos+'" y2="'+(padT+cH+5)+'" stroke="'+self._tc("#e9eef3","#334155")+'" stroke-width="1" stroke-dasharray="4,3"/>');
        out.push('<text x="'+xGpos+'" y="'+(padT+cH+13)+'" text-anchor="middle" font-size="9" fill="'+self._tc("#8899aa","#64748b")+'" font-family="\'72\',sans-serif">'+xg.toFixed(0)+'%</text>');
      }
      var waccX=xP(dr*100);
      if (waccX>=padL&&waccX<=padL+cW) {
        out.push('<line x1="'+waccX+'" y1="'+padT+'" x2="'+waccX+'" y2="'+(padT+cH)+'" stroke="#bb0000" stroke-width="1.5" stroke-dasharray="6,4" opacity="0.75"/>');
        out.push('<text x="'+(waccX+4)+'" y="'+(padT+10)+'" font-size="9" fill="#bb0000" font-weight="700" font-family="\'72\',sans-serif">WACC '+fmt(dr*100,1)+'%</text>');
      }
      out.push('<text x="'+(padL+cW/2)+'" y="'+(H-4)+'" text-anchor="middle" font-size="10" fill="'+self._tc("#5b6b7c","#94a3b8")+'" font-family="\'72\',sans-serif">TIR (%)</text>');
      out.push('<text transform="rotate(-90,'+(padL-50)+','+(padT+cH/2)+')" x="'+(padL-50)+'" y="'+(padT+cH/2+4)+'" text-anchor="middle" font-size="10" fill="'+self._tc("#5b6b7c","#94a3b8")+'" font-family="\'72\',sans-serif">VAN (k€)</text>');

      /* Bubble positions stored for tooltip lookup */
      var bubbles = [];
      pts.forEach(function(d, di){
        var color=BU_COLORS[d.prj.bu]||"#555", r=bR(d.capex);
        var tirPct=!isNaN(d.tir)?d.tir*100:2;
        var bx=Math.max(padL+r,Math.min(padL+cW-r,xP(tirPct)));
        var by=Math.max(padT+r,Math.min(padT+cH-r,yP(d.van)));
        var colLight = lightenColor(color, 55);
        var radGradId = "bubRad_"+di;
        defs.push('<radialGradient id="'+radGradId+'" cx="35%" cy="30%" r="65%">'
          +'<stop offset="0%" stop-color="'+colLight+'" stop-opacity="0.95"/>'
          +'<stop offset="60%" stop-color="'+color+'" stop-opacity="0.90"/>'
          +'<stop offset="100%" stop-color="'+color+'" stop-opacity="0.95"/>'
          +'</radialGradient>');
        /* shadow bubble */
        out.push('<circle cx="'+(bx+2)+'" cy="'+(by+2)+'" r="'+r+'" fill="'+color+'" opacity="0.12"/>');
        /* main bubble */
        out.push('<circle cx="'+bx+'" cy="'+by+'" r="'+r+'" fill="url(#'+radGradId+')" stroke="white" stroke-width="2.5"/>');
        /* specular highlight */
        var specR = (r * 0.30).toFixed(1);
        var specCx = (bx - r*0.22).toFixed(1), specCy = (by - r*0.26).toFixed(1);
        out.push('<circle cx="'+specCx+'" cy="'+specCy+'" r="'+specR+'" fill="white" opacity="0.40"/>');
        out.push('<text x="'+bx+'" y="'+(by-2)+'" text-anchor="middle" font-size="10.5" fill="white" font-weight="700" font-family="\'72\',sans-serif">'+d.prj.bu+'</text>');
        out.push('<text x="'+bx+'" y="'+(by+9)+'" text-anchor="middle" font-size="8.5" fill="white" font-family="\'72\',sans-serif">'+(!isNaN(d.tir)?fmt(d.tir*100,1)+'%':'N/D')+'</text>');
        var shortN=d.prj.name.length>22?d.prj.name.substring(0,20)+"…":d.prj.name;
        out.push('<text x="'+bx+'" y="'+(by+r+11)+'" text-anchor="middle" font-size="9" fill="'+color+'" font-family="\'72\',sans-serif">'+shortN+'</text>');
        out.push('<text x="'+bx+'" y="'+(by+r+21)+'" text-anchor="middle" font-size="8.5" fill="'+self._tc("#8899aa","#64748b")+'" font-family="\'72\',sans-serif">VAN: '+(d.van>=0?"+":"")+fmt(d.van,0)+' k€</text>');
        bubbles.push({ bx:bx, by:by, r:r, prj:d.prj, van:d.van, tir:d.tir, capex:d.capex });
      });

      /* Tooltip SVG layer */
      out.push('<g id="portTip" visibility="hidden" pointer-events="none" transform="translate(0,0)">'
        +'<rect id="portTipBg" x="0" y="0" width="168" height="62" rx="5" fill="'+self._tc("white","#1e293b")+'" stroke="'+self._tc("#c8d5df","#334155")+'" stroke-width="0.75" opacity="0.96"/>'
        +'<text id="portTipName" x="8" y="13" font-size="9.5" font-weight="700" fill="'+self._tc("#0a2e5c","#e2e8f0")+'" font-family="\'72\',sans-serif"> </text>'
        +'<text id="portTipVan" x="8" y="26" font-size="9" fill="#107e3e" font-family="\'72\',sans-serif"> </text>'
        +'<text id="portTipTir" x="8" y="38" font-size="9" fill="#6C3B8C" font-family="\'72\',sans-serif"> </text>'
        +'<text id="portTipCap" x="8" y="50" font-size="9" fill="'+self._tc("#3b4a5c","#94a3b8")+'" font-family="\'72\',sans-serif"> </text>'
        +'<text id="portTipBu" x="8" y="62" font-size="8.5" fill="'+self._tc("#8899aa","#64748b")+'" font-family="\'72\',sans-serif"> </text>'
        +'</g>');
      out.push('<rect id="portOverlay" x="'+padL+'" y="'+padT+'" width="'+cW+'" height="'+cH+'" fill="transparent" cursor="crosshair" style="pointer-events:all;"/>');

      svg.innerHTML='<defs>'+defs.join("")+'</defs>'+out.join("");
      this._portHoverData = { bubbles:bubbles, W:W, H:H, padL:padL, padT:padT, cW:cW, cH:cH };
      this._attachPortMouseEvents();

      /* Dynamic portfolio legend by BU */
      var portLegend = this._shadowRoot.getElementById("portfolioLegend");
      if (portLegend) {
        var portLegItems = [];
        var portBuSeen = {};
        this._projects.forEach(function(prj){
          if (prj.enabled !== false && !portBuSeen[prj.bu]) {
            portBuSeen[prj.bu] = true;
            var c = BU_COLORS[prj.bu] || "#555";
            portLegItems.push('<span class="legend-item" style="margin-right:14px;"><span class="legend-dot" style="background:' + c + '"></span>' + prj.bu + ' ' + prj.buName + '</span>');
          }
        });
        portLegItems.push('<span class="legend-item" style="margin-right:14px;"><span style="display:inline-block;width:14px;height:3px;background:#bb0000;border-radius:2px;vertical-align:middle;margin-right:4px;"></span>WACC</span>');
        portLegItems.push('<span class="legend-item"><span class="legend-item" style="font-size:10px;color:#5b6b7c;">Tama&#241;o burbuja = CAPEX</span></span>');
        portLegend.innerHTML = portLegItems.join("");
      }
    }

    /* ── P&L Bridge waterfall chart ── */
    _renderPLBridge() {
      var self = this;
      var W=700, H=165, padL=28, padR=16, padT=20, padB=52;
      var cW=W-padL-padR, cH=H-padT-padB;

      var buGroups = {};
      this._projects.forEach(function(prj){
        if (prj.enabled === false) return;
        if (!buGroups[prj.bu]) buGroups[prj.bu] = { bu:prj.bu, name:prj.buName, net:0 };
        var capex=prj.units*prj.unitCost;
        var amortAnn=prj.usefulLife>0?(capex/prj.usefulLife)*12:0;
        var marginAnn=prj.units*prj.ttvPerUnit*self._props.netMarginRate*(1-self._props.riskFactor);
        var opexAnn=capex*self._props.opexRate;
        buGroups[prj.bu].net += marginAnn - amortAnn - opexAnn;
      });
      var rows = Object.keys(buGroups).map(function(k){ return buGroups[k]; });
      var totalNet = rows.reduce(function(a,r){ return a+r.net; }, 0);

      var bars = rows.map(function(r){
        return { label:r.bu, sublabel:r.name, value:r.net, color:BU_COLORS[r.bu]||"#555" };
      });
      bars.push({ label:"Total", sublabel:"Portfolio", value:totalNet, isTotal:true, color:"#0a2e5c" });

      var maxVal = Math.max.apply(null, bars.map(function(b){ return Math.abs(b.value); }).concat([1]));
      var yMax = maxVal * 1.22;
      var yMin = Math.min(0, Math.min.apply(null, bars.map(function(b){ return b.value; })) * 1.1);
      var yRange = (yMax - yMin) || 1;

      var slotW = cW / bars.length, barW = Math.floor(slotW * 0.60);
      function yP2(v){ return padT + cH - ((v - yMin) / yRange) * cH; }
      function barCX(i){ return padL + slotW * i + slotW / 2; }

      var defs=[], body=[];
      var yZ = yP2(0);

      /* gridlines + y-axis labels */
      var gstep = niceStep(yMax - yMin, 4);
      var gStart2 = Math.ceil(yMin / gstep) * gstep;
      for (var gv = gStart2; gv <= yMax + gstep * 0.01; gv += gstep) {
        var gy = yP2(gv);
        if (gy < padT - 2 || gy > padT + cH + 2) continue;
        var isZero = Math.abs(gv) < gstep * 0.01;
        body.push('<line x1="'+padL+'" y1="'+gy.toFixed(1)+'" x2="'+(padL+cW)+'" y2="'+gy.toFixed(1)+'" stroke="'+(isZero?self._tc("#b8c8d8","#475569"):self._tc("#eaecf0","#334155"))+'" stroke-width="'+(isZero?"1.5":"0.6")+'" '+(isZero?"":"stroke-dasharray=\"3,5\"")+' opacity="'+(isZero?1:0.5)+'"/>' );
        body.push('<text x="'+(padL-5)+'" y="'+(gy+3.5)+'" text-anchor="end" font-size="8.5" fill="'+self._tc("#9aaabb","#64748b")+'" font-family="\'72\',sans-serif">'+(Math.abs(gv)>=1000?fmt(gv/1000,1)+"k":fmt(gv,0))+'</text>');
      }

      bars.forEach(function(b, i){
        var top2 = Math.max(b.value, 0), bot2 = Math.min(b.value, 0);
        var y1 = yP2(top2), y2 = yP2(bot2);
        var barH = Math.max(3, y2 - y1);
        var color = b.value >= 0 ? b.color : "#bb0000";
        var colLight = lightenColor(color, 45);
        var bx = (barCX(i) - barW / 2).toFixed(1);
        var gradId = "wfG" + i;
        /* vertical gradient: lighter top → full color bottom for positive; inverted for negative */
        if (b.value >= 0) {
          defs.push('<linearGradient id="'+gradId+'" x1="0" y1="0" x2="0" y2="1">'
            +'<stop offset="0%" stop-color="'+colLight+'" stop-opacity="1"/>'
            +'<stop offset="100%" stop-color="'+color+'" stop-opacity="0.95"/>'
            +'</linearGradient>');
        } else {
          defs.push('<linearGradient id="'+gradId+'" x1="0" y1="0" x2="0" y2="1">'
            +'<stop offset="0%" stop-color="'+color+'" stop-opacity="0.95"/>'
            +'<stop offset="100%" stop-color="'+colLight+'" stop-opacity="1"/>'
            +'</linearGradient>');
        }
        /* shadow */
        body.push('<rect x="'+(Number(bx)+2)+'" y="'+(y1+2).toFixed(1)+'" width="'+barW+'" height="'+barH.toFixed(1)+'" rx="5" fill="'+color+'" opacity="0.08"/>');
        /* main bar */
        body.push('<rect x="'+bx+'" y="'+y1.toFixed(1)+'" width="'+barW+'" height="'+barH.toFixed(1)+'" rx="5" fill="url(#'+gradId+')"/>');
        /* glass highlight */
        if (barH > 6) body.push('<rect x="'+(Number(bx)+2)+'" y="'+(y1+1).toFixed(1)+'" width="'+(barW-4)+'" height="'+(barH*0.35).toFixed(1)+'" rx="3" fill="white" opacity="0.20"/>');

        /* value label: above the bar, clamped to padT+12 */
        var sign = b.value >= 0 ? "+" : "";
        var valLabelY = y1 - 7;
        if (valLabelY < padT + 10) valLabelY = padT + 12;
        body.push('<text x="'+barCX(i).toFixed(1)+'" y="'+valLabelY.toFixed(1)+'" text-anchor="middle" font-size="11" font-weight="700" fill="'+color+'" font-family="\'72\',sans-serif">'+sign+fmt(b.value,0)+' k€</text>');

        /* axis labels below the zero line */
        var labelBase = Math.max(yZ, padT + cH) + 14;
        body.push('<text x="'+barCX(i).toFixed(1)+'" y="'+labelBase.toFixed(1)+'" text-anchor="middle" font-size="11" font-weight="700" fill="'+(b.isTotal?self._tc("#0a2e5c","#e2e8f0"):b.color)+'" font-family="\'72\',sans-serif">'+b.label+'</text>');
        body.push('<text x="'+barCX(i).toFixed(1)+'" y="'+(labelBase+13)+'" text-anchor="middle" font-size="9.5" fill="'+self._tc("#6b7c8d","#94a3b8")+'" font-family="\'72\',sans-serif">'+b.sublabel+'</text>');
        body.push('<text x="'+barCX(i).toFixed(1)+'" y="'+(labelBase+25)+'" text-anchor="middle" font-size="8.5" fill="'+self._tc("#9aaabb","#64748b")+'" font-family="\'72\',sans-serif">Margen neto/año</text>');
      });

      var svgEl=this._shadowRoot.getElementById("plBridgeContainer");
      if (svgEl) {
        svgEl.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;display:block;">'
          +'<defs>'+defs.join("")+'</defs>'
          +body.join("")+'</svg>';
      }
    }

    /* ── Executive brief ── */
    _openBrief() {
      var text = this._generateBrief();
      this._shadowRoot.getElementById("briefText").textContent = text;
      this._shadowRoot.getElementById("briefOverlay").classList.add("active");
    }
    _copyBrief() {
      var text = this._shadowRoot.getElementById("briefText").textContent;
      var el = document.createElement("textarea");
      el.value = text; document.body.appendChild(el); el.select();
      document.execCommand("copy"); document.body.removeChild(el);
      this._showToast("Resumen Ejecutivo copiado al portapapeles");
    }
    _generateBrief() {
      var t = this._totals, dr = this._props.discountRate;
      var capLabel = t.totalCapex <= this._props.budgetCap
        ? (this._props.budgetCap - t.totalCapex === 0 ? "ajustado al Budget Cap" : fmt(this._props.budgetCap - t.totalCapex) + " k€ bajo el Budget Cap de " + fmt(this._props.budgetCap) + " k€")
        : "+" + fmt(t.totalCapex - this._props.budgetCap) + " k€ por encima del Budget Cap de " + fmt(this._props.budgetCap) + " k€";

      var rampLabel = this._props.rampUpMonths === 0 ? "inmediata (100% desde mes 1)" : "rampa de maduración de " + this._props.rampUpMonths + " meses";
      var opexNote  = this._props.opexRate > 0 ? "\nEl OPEX recurrente inducido ("+fmt(this._props.opexRate*100,0)+"%/año sobre CAPEX) alcanza "+fmt(t.totalOpex,0)+" k€/año, elevando el TCO total anual a "+fmt(t.tcoAnn,0)+" k€." : "";

      var lines = [
        "RESUMEN EJECUTIVO — VECI CAPEX Investment Simulator v" + VERSION,
        "Fecha: " + new Date().toLocaleDateString("es-ES") + " · Preparado por: SAP Analytics Cloud / VECI_CAPEX",
        "",
        "INVERSIÓN SIMULADA",
        "La simulación actual requiere " + fmt(t.totalCapex) + " k€ de CAPEX total (" + capLabel + "), con un mix estratégico de " + t.physPct + "% Retail Físico (BU1) y " + t.digPct + "% Transformación Digital (BU3/BU4).",
        opexNote,
        "",
        "RETORNO FINANCIERO (WACC " + fmt(dr*100,1) + "%)",
        "• VAN Total @ " + fmt(dr*100,1) + "% WACC: " + (t.totalVan>=0?"+":"") + fmt(t.totalVan,0) + " k€  → " + (t.totalVan>=0?"Creación de valor para VECI":"Destruye valor — revisar hipótesis"),
        "• TIR Media Ponderada: " + (!isNaN(t.weightedTir) ? fmt(t.weightedTir*100,1)+"% (spread vs WACC: "+(t.weightedTir*100>=dr*100?"+":"")+fmt((t.weightedTir-dr)*100,1)+" pp)" : "No calculable"),
        "• Payback Medio Ponderado: " + fmt(t.weightedPayback,1) + " meses (objetivo: " + this._props.paybackTarget + " m)",
        "• TTV Incremental Anual: " + fmt(t.totalTtv) + " k€ → Margen Neto Estimado: " + fmt(t.nm,0) + " k€",
        "• Perfil de desembolso y maduración: " + rampLabel,
      ];

      var self = this;
      var savedSlots = this._scenarios.map(function(s,i){ return s?{s:s,i:i}:null; }).filter(Boolean);
      if (savedSlots.length > 0) {
        lines.push("", "COMPARATIVA CON ESCENARIOS GUARDADOS");
        savedSlots.forEach(function(x) {
          var sc = x.s, tot = self._calcTotals(sc.projects, sc.params);
          var dCap = t.totalCapex - tot.totalCapex, dVan = t.totalVan - tot.totalVan;
          var dTir = !isNaN(t.weightedTir)&&!isNaN(tot.weightedTir)?(t.weightedTir-tot.weightedTir)*100:null;
          lines.push("vs " + sc.name + " (guardado: " + sc.savedAt + "):");
          lines.push("  CAPEX: " + (dCap>0?"+":"") + fmt(dCap) + " k€  ·  VAN: " + (dVan>=0?"+":"") + fmt(dVan,0) + " k€" + (dTir!==null?"  ·  TIR: "+(dTir>=0?"+":"")+fmt(dTir,1)+" pp":""));
        });
      }

      var approved = 0, total = 0;
      this._projects.forEach(function(prj) {
        if (prj.enabled === false) return;
        var capex=prj.units*prj.unitCost; if(capex===0) return; total++;
        var cfs=self._buildCfs(prj);
        var payback = self._calcPaybackMonths(prj);
        var tir=calcIRR(cfs);
        if (!isNaN(tir)&&tir>dr+0.05&&payback>0&&payback<=self._props.paybackTarget) approved++;
      });
      lines.push("", "CRITERIOS DE APROBACIÓN (Investment Gateways)");
      lines.push("• " + approved + " de " + total + " proyectos superan TIR > WACC+" + fmt((dr+0.05)*100,0) + "pp y Payback ≤ " + this._props.paybackTarget + " meses.");
      lines.push("• Presupuesto: " + (t.totalCapex <= this._props.budgetCap ? "✓ Dentro del Budget Cap" : "✗ EXCEDE el Budget Cap en " + fmt(t.totalCapex-this._props.budgetCap) + " k€"));

      return lines.join("\n");
    }

    /* ── v2.8.0 Estudio Comparativo de Modelos ── */
    _runModelComparison() {
      var self = this;
      var methods = ["base","holt_winters","damped","wma","arima_seas","log_sat","exp_aggr","ensemble"];
      var labels = {
        base:"Base lineal", holt_winters:"Holt-Winters", damped:"Amortiguado",
        wma:"Media Móvil (WMA)", arima_seas:"ARIMA Estacional", log_sat:"Saturación Log.",
        exp_aggr:"Exponencial Agresivo", ensemble:"Ensemble (Promedio)"
      };
      var nM = 24;
      var ramp = this._props.rampUpMonths || 0;
      var gr = this._props.growthRate || 0;

      var allMults = {};
      methods.forEach(function(m) {
        allMults[m] = self._forecastMultipliers(nM, ramp, gr, m);
      });

      var refMults = allMults["ensemble"];

      var results = [];
      methods.forEach(function(m) {
        var mults = allMults[m];
        var mapeSum = 0;
        for (var i = 0; i < nM; i++) {
          var ref = refMults[i] || 1;
          mapeSum += Math.abs(mults[i] - ref) / Math.max(0.001, ref);
        }
        var mape = (mapeSum / nM) * 100;
        results.push({ method: m, label: labels[m], mape: mape });
      });

      results.sort(function(a, b) { return a.mape - b.mape; });

      var bestNonEnsemble = null;
      for (var i = 0; i < results.length; i++) {
        if (results[i].method !== "ensemble") { bestNonEnsemble = results[i]; break; }
      }
      this._recommendedForecastMethod = bestNonEnsemble ? bestNonEnsemble.method : results[0].method;
      this._modelCompareResults = results;

      var maxMape = results[results.length - 1].mape || 1;
      var rows = "";
      results.forEach(function(r) {
        var isRec = r.method === self._recommendedForecastMethod;
        var isActive = self._comparedMethods.indexOf(r.method) !== -1;
        var barW = maxMape > 0 ? Math.round((r.mape / maxMape) * 120) : 4;
        var rowClass = isRec ? "recommended" : "";
        if (isActive) rowClass = rowClass ? rowClass + " algo-row-active" : "algo-row-active";
        var star = isRec ? '<span class="star-rec" title="Recomendado">&#9733;</span>' : "";
        var mapeStr = r.mape < 0.1 ? "ref." : r.mape.toFixed(1) + "%";
        var toggleLabel = isActive ? "&#10003; Activo" : "Activar";
        var toggleCls = "algo-toggle-btn" + (isActive ? " algo-active" : "");
        rows += '<tr class="'+rowClass+'">'
          + '<td class="algo-name-cell">'+star+'<span class="algo-name-text" data-method="'+r.method+'" style="cursor:help;border-bottom:1px dotted #94a3b8">'+r.label+'</span>'
          + ' <span class="algo-info-icon" data-method="'+r.method+'">&#8505;</span></td>'
          + '<td class="algo-dev-cell"><span class="model-bar-wrap"><span class="model-bar" style="width:'+barW+'px;background:'+(isRec?"#107e3e":"#005BD3")+'"></span></span></td>'
          + '<td class="algo-mape-cell">'+mapeStr+'</td>'
          + '<td><button class="'+toggleCls+'" data-method="'+r.method+'">'+toggleLabel+'</button></td>'
          + '</tr>';
      });

      var html = '<table class="model-compare-table">'
        + '<thead><tr><th>Algoritmo</th><th>Desviación vs Ensemble</th><th>MAPE</th><th>Activo</th></tr></thead>'
        + '<tbody>' + rows + '</tbody></table>';

      var chartDiv = self._shadowRoot.getElementById("modelCompareChart");
      chartDiv.innerHTML = html;

      var recLabel = labels[self._recommendedForecastMethod] || self._recommendedForecastMethod;
      self._shadowRoot.getElementById("modelCompareRec").textContent =
        "Recomendación automática: " + recLabel + " presenta menor desviación frente al ensemble.";

      if (self._recommendedForecastMethod && self._comparedMethods.length === 0) {
        self._comparedMethods = [self._recommendedForecastMethod];
        self._forecastMethod  = self._recommendedForecastMethod;
        var selAuto = self._shadowRoot.getElementById("forecastSelect");
        if (selAuto) selAuto.value = self._forecastMethod;
        self._calcForecastMAPE();
        self._renderCashFlowChart();
        self._runModelComparison();
        return;
      }

      self._shadowRoot.querySelectorAll(".algo-toggle-btn").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var m = this.getAttribute("data-method");
          var idx = self._comparedMethods.indexOf(m);
          if (idx === -1) {
            self._comparedMethods.push(m);
            if (self._comparedMethods.length === 1) {
              self._forecastMethod = m;
              var sel = self._shadowRoot.getElementById("forecastSelect");
              if (sel) sel.value = m;
              self._calcForecastMAPE();
            }
          } else {
            self._comparedMethods.splice(idx, 1);
            if (self._forecastMethod === m) {
              self._forecastMethod = self._comparedMethods.length > 0 ? self._comparedMethods[0] : "holt_winters";
              var sel2 = self._shadowRoot.getElementById("forecastSelect");
              if (sel2) sel2.value = self._forecastMethod;
              self._calcForecastMAPE();
            }
          }
          self._runModelComparison();
          self._renderCashFlowChart();
          self._dispatchSacEvent("onChange");
        });
      });

      self._shadowRoot.getElementById("modelCompareResult").style.display = "block";

      /* Algo explanation tooltips */
      var algoTooltip = self._shadowRoot.getElementById("algoTooltip");
      if (!algoTooltip) {
        algoTooltip = document.createElement("div");
        algoTooltip.id = "algoTooltip";
        self._shadowRoot.appendChild(algoTooltip);
      }
      self._shadowRoot.querySelectorAll(".algo-name-text, .algo-info-icon").forEach(function(el) {
        el.addEventListener("mouseenter", function() {
          var m = this.getAttribute("data-method");
          if (!ALGO_EXPLAIN[m]) return;
          algoTooltip.textContent = ALGO_EXPLAIN[m];
          algoTooltip.style.display = "block";
        });
        el.addEventListener("mousemove", function(e) {
          var hostRect = self._shadowRoot.host.getBoundingClientRect();
          algoTooltip.style.left = (e.clientX - hostRect.left + 12) + "px";
          algoTooltip.style.top  = (e.clientY - hostRect.top  - 8)  + "px";
        });
        el.addEventListener("mouseleave", function() {
          algoTooltip.style.display = "none";
        });
      });
    }

    /* ── VECI AI Copilot ── */
    _copilotAddMessage(role, html) {
      var msgs = this._shadowRoot.getElementById("copilotMessages");
      if (!msgs) return;
      var div = document.createElement("div");
      div.className = "copilot-msg " + role;
      div.innerHTML = html;
      msgs.appendChild(div);
      msgs.scrollTop = msgs.scrollHeight;
    }

    _copilotHandleInput() {
      var input = this._shadowRoot.getElementById("copilotInput");
      var text = (input.value || "").trim();
      if (!text) return;
      input.value = "";
      this._copilotAddMessage("user", text);
      var self = this;
      var q = text.toLowerCase();
      // 1. Respuesta rápida local (fecha, hora, tiempo, SAC export)
      var fast = this._jouleFastReply(q);
      if (fast) {
        setTimeout(function() { self._copilotAddMessage("assistant", fast); }, 150);
        return;
      }
      // 2. Análisis local del portfolio
      var local = this._answerCopilotQuery(text);
      var isFallback = local && local.indexOf("No tengo ese dato disponible") === 0;
      if (!isFallback) {
        setTimeout(function() { self._copilotAddMessage("assistant", local); }, 320);
        return;
      }
      // 3. LLM externo si está configurado
      var cfg = self._jouleLlmCfg || {};
      if (cfg.provider && cfg.provider !== "none" && cfg.apiKey) {
        var waitId = "joule-wait-" + Date.now();
        self._copilotAddMessage("assistant", '<span id="' + waitId + '" style="color:#94a3b8;font-style:italic;">&#8230; pensando</span>');
        self._callLlmApi(text, function(reply) {
          var el = self._shadowRoot.getElementById(waitId);
          if (el && el.parentElement) el.parentElement.innerHTML = reply;
        }, function(err) {
          var el = self._shadowRoot.getElementById(waitId);
          if (el && el.parentElement) el.parentElement.innerHTML = '<span style="color:#bb0000;">' + err + '</span>';
        });
      } else {
        setTimeout(function() { self._copilotAddMessage("assistant", local); }, 320);
      }
    }

    _copilotBarSvg(items, maxVal, colorFn) {
      var W = 260, barH = 14, rowH = 22, labelW = 90, pad = 8;
      var h = items.length * rowH + 20;
      var parts = ['<svg viewBox="0 0 ' + W + ' ' + h + '" width="260" height="' + h + '" xmlns="http://www.w3.org/2000/svg">'];
      items.forEach(function(item, i) {
        var y = pad + i * rowH;
        var barW = maxVal > 0 ? Math.abs(item.value) / maxVal * (W - labelW - 40) : 2;
        var color = colorFn ? colorFn(item) : "#005BD3";
        var shortLabel = item.label.length > 14 ? item.label.substring(0, 13) + "…" : item.label;
        parts.push('<text x="' + (labelW - 4) + '" y="' + (y + barH / 2 + 4) + '" text-anchor="end" font-size="10" fill="#3b4a5c" font-family="sans-serif">' + shortLabel + '</text>');
        parts.push('<rect x="' + labelW + '" y="' + y + '" width="' + Math.max(2, parseFloat(barW.toFixed(1))) + '" height="' + barH + '" rx="3" fill="' + color + '"/>');
        parts.push('<text x="' + (labelW + barW + 4) + '" y="' + (y + barH / 2 + 4) + '" font-size="9" fill="#6B7C8D" font-family="sans-serif">' + item.formatted + '</text>');
      });
      parts.push('</svg>');
      return parts.join('');
    }

    _findPrjByQuery(qry) {
      var best = null, bestScore = 0;
      this._projects.forEach(function(prj) {
        var nameLow = prj.name.toLowerCase();
        var score = 0;
        nameLow.split(/\s+/).forEach(function(word) {
          if (word.length > 2 && qry.indexOf(word) !== -1) score += 2;
        });
        if (qry.indexOf(prj.id.toLowerCase()) !== -1) score += 10;
        if (score > bestScore || (score === bestScore && best !== null && prj.name.length > best.name.length)) { bestScore = score; best = prj; }
      });
      return bestScore > 0 ? best : null;
    }

    _parseAndExecuteCommand(q) {
      var self = this;

      /* ── 1. CREAR PROYECTO ── */
      var esCrear = q.indexOf("crea") !== -1 || (q.indexOf("nuevo") !== -1 && q.indexOf("proyecto") !== -1) || (q.indexOf("añade") !== -1 && q.indexOf("proyecto") !== -1) || (q.indexOf("agrega") !== -1 && q.indexOf("proyecto") !== -1);
      if (esCrear && (q.indexOf("proyecto") !== -1 || q.indexOf("inversión") !== -1 || q.indexOf("inversion") !== -1)) {
        if (self._projects.length >= 8) return "No puedo crear más proyectos &mdash; el límite es 8. Elimina uno primero.";
        var capexM = q.match(/(\d+(?:[.,]\d+)?)\s*k/);
        var lifeM  = q.match(/(\d+)\s*m(?:eses?)?/);
        var capex  = capexM ? Number(capexM[1].replace(",",".")) : 200;
        var life   = lifeM  ? Number(lifeM[1]) : 36;
        var nameRaw = q.replace(/^.*(?:proyecto\s+(?:de\s+)?|llamado\s+|para\s+|denominado\s+)/i, "");
        nameRaw = nameRaw.replace(/\s+(?:de\s+)?\d[\d.,]*\s*k.*$/i, "").replace(/\s+\d+\s*m(?:eses?)?.*$/i, "").trim();
        if (!nameRaw || nameRaw.length < 2) nameRaw = "Proyecto Joule " + (self._projects.length + 1);
        var name = nameRaw.charAt(0).toUpperCase() + nameRaw.slice(1);
        var id = "PRJ_JOULE" + (self._projects.length + 1);
        var ttvEst = Math.round(capex * 3.5);
        var buIdM = q.match(/\bbu\s*(\d+)\b/i);
        var assignedBu = buIdM ? ("BU" + buIdM[1]) : "BU5";
        var assignedBuName = getBuName(assignedBu, self._customBUs);
        self._projects.push({
          id: id, name: name, bu: assignedBu, buName: assignedBuName, buType: "digital",
          time: "202601", units: 1, maxUnits: 10, unitCost: capex, maxCost: Math.round(capex * 2.5),
          usefulLife: life, ttvPerUnit: ttvEst, enabled: true, startMonth: 1,
          disbProfile: "upfront", financingType: "capex"
        });
        self._render();
        return "&#10003; Proyecto <b>\"" + name + "\"</b> creado &mdash; " + capex + " k&#8364;, vida útil " + life + " meses, TTV estimado " + ttvEst + " k&#8364;/unidad. Puedes ajustar sus parámetros con los sliders.";
      }

      /* ── 2. GUARDAR ESCENARIO ── */
      var esGuardar = (q.indexOf("guarda") !== -1 || q.indexOf("salva") !== -1 || q.indexOf("crea") !== -1) && q.indexOf("escenario") !== -1;
      if (esGuardar) {
        var sNameM = q.match(/(?:como|llamado|nombre\s+es?|titulado)\s+["']?([a-zà-ü0-9\s]+?)["']?\s*$/i);
        var scenName = sNameM ? sNameM[1].trim() : ("Escenario " + (self._scenarios.length + 1));
        scenName = scenName.charAt(0).toUpperCase() + scenName.slice(1);
        self._saveScenario(scenName);
        return "&#10003; Escenario <b>\"" + scenName + "\"</b> guardado con la configuración actual. Puedes compararlo en la sección Comparativa de Escenarios.";
      }

      /* ── 3. CAMBIAR WACC / TASA DE DESCUENTO ── */
      var esWACC = q.indexOf("wacc") !== -1 || q.indexOf("descuento") !== -1 || q.indexOf("tasa de desc") !== -1;
      var esModif = q.indexOf("cambia") !== -1 || q.indexOf("pon") !== -1 || q.indexOf("ajusta") !== -1 || q.indexOf("sube") !== -1 || q.indexOf("baja") !== -1 || q.indexOf(" a ") !== -1 || q.indexOf("al ") !== -1 || q.indexOf("un ") !== -1;
      if (esWACC && esModif) {
        var wM = q.match(/(\d+(?:[.,]\d+)?)\s*%/) || q.match(/(\d+(?:[.,]\d+)?)/);
        if (wM) {
          var wval = Number(wM[1].replace(",","."));
          if (wval > 1) wval = wval / 100;
          self._props.discountRate = Math.min(0.30, Math.max(0.01, wval));
          self._recalculate();
          return "&#10003; WACC actualizado a <b>" + fmt(self._props.discountRate * 100, 1) + "%</b>. VAN y TIR recalculados.";
        }
      }

      /* ── 4. CAMBIAR PRESUPUESTO / BUDGET CAP ── */
      var esBudget = q.indexOf("presupuesto") !== -1 || q.indexOf("budget") !== -1 || q.indexOf("techo") !== -1;
      if (esBudget && esModif) {
        var bM = q.match(/(\d+(?:[.,]\d+)?)/);
        if (bM) {
          var bval = Number(bM[1].replace(",","."));
          self._props.budgetCap = bval;
          self._recalculate();
          return "&#10003; Techo presupuestario actualizado a <b>" + fmt(bval, 0) + " k&#8364;</b>.";
        }
      }

      /* ── 5. CAMBIAR MARGEN NETO ── */
      var esMargen = q.indexOf("margen") !== -1 || q.indexOf("margin") !== -1;
      if (esMargen && esModif) {
        var mM = q.match(/(\d+(?:[.,]\d+)?)\s*%/) || q.match(/(\d+(?:[.,]\d+)?)/);
        if (mM) {
          var mval = Number(mM[1].replace(",","."));
          if (mval > 1) mval = mval / 100;
          self._props.netMarginRate = Math.min(0.60, Math.max(0.01, mval));
          self._recalculate();
          return "&#10003; Margen neto actualizado a <b>" + fmt(self._props.netMarginRate * 100, 1) + "%</b>.";
        }
      }

      /* ── 6. CAMBIAR CRECIMIENTO TTV ── */
      var esCrecim = q.indexOf("crecimiento") !== -1 || (q.indexOf("crece") !== -1 && q.indexOf("ttv") !== -1);
      if (esCrecim && esModif) {
        var grM = q.match(/(\d+(?:[.,]\d+)?)\s*%/) || q.match(/(\d+(?:[.,]\d+)?)/);
        if (grM) {
          var grval = Number(grM[1].replace(",","."));
          if (grval > 1) grval = grval / 100;
          self._props.growthRate = Math.min(0.50, Math.max(0, grval));
          self._recalculate();
          return "&#10003; Tasa de crecimiento TTV actualizada a <b>" + fmt(self._props.growthRate * 100, 1) + "% anual</b>.";
        }
      }

      /* ── 7. CAMBIAR PAYBACK OBJETIVO ── */
      var esPaybackObj = q.indexOf("payback") !== -1 && (q.indexOf("objetivo") !== -1 || q.indexOf("meta") !== -1 || q.indexOf("target") !== -1) && esModif;
      if (esPaybackObj) {
        var pbM = q.match(/(\d+)\s*m(?:eses?)?/);
        if (pbM) {
          var pbval = Number(pbM[1]);
          self._props.paybackTarget = Math.min(60, Math.max(1, pbval));
          self._recalculate();
          return "&#10003; Payback objetivo actualizado a <b>" + pbval + " meses</b>. Los semáforos de proyectos se han recalculado.";
        }
      }

      /* ── 8. DESACTIVAR PROYECTO ── */
      var esDesact = q.indexOf("desactiva") !== -1 || q.indexOf("deshabilita") !== -1 || q.indexOf("excluye") !== -1 || q.indexOf("apaga") !== -1 || q.indexOf("quita") !== -1;
      if (esDesact && q.indexOf("proyecto") !== -1) {
        var matchedD = self._findPrjByQuery(q);
        if (matchedD) {
          matchedD.enabled = false;
          self._recalculate();
          return "&#10003; Proyecto <b>\"" + matchedD.name + "\"</b> desactivado y excluido de los cálculos.";
        }
        return "No he encontrado ese proyecto. Los activos son: " + self._projects.filter(function(p){ return p.enabled !== false; }).map(function(p){ return "<b>"+p.name+"</b>"; }).join(", ") + ".";
      }

      /* ── 9. ACTIVAR PROYECTO ── */
      var esAct = (q.indexOf("activa") !== -1 || q.indexOf("habilita") !== -1 || q.indexOf("incluye") !== -1) && q.indexOf("proyecto") !== -1;
      if (esAct) {
        var matchedA = self._findPrjByQuery(q);
        if (matchedA) {
          matchedA.enabled = true;
          self._recalculate();
          return "&#10003; Proyecto <b>\"" + matchedA.name + "\"</b> activado e incluido en los cálculos.";
        }
        return "No he encontrado ese proyecto. Los desactivados son: " + self._projects.filter(function(p){ return p.enabled === false; }).map(function(p){ return "<b>"+p.name+"</b>"; }).join(", ") + ".";
      }

      /* ── 10. OPTIMIZAR CARTERA ── */
      if (q.indexOf("optim") !== -1 && (q.indexOf("cartera") !== -1 || q.indexOf("portfolio") !== -1 || q.indexOf("presupuesto") !== -1 || q.indexOf("budget") !== -1)) {
        self._autoOptimize();
        return "&#10003; Optimización ejecutada &mdash; proyectos ajustados al techo de <b>" + fmt(self._props.budgetCap, 0) + " k&#8364;</b> por orden de PI (VAN/CAPEX).";
      }

      /* ── 11. EJECUTAR MONTE CARLO ── */
      if ((q.indexOf("monte carlo") !== -1 || q.indexOf("montecarlo") !== -1) && (q.indexOf("ejecuta") !== -1 || q.indexOf("lanza") !== -1 || q.indexOf("corre") !== -1 || q.indexOf("simula") !== -1 || q.indexOf("haz") !== -1)) {
        var profM2 = q.indexOf("pesimista") !== -1 ? "pesimista" : q.indexOf("optimista") !== -1 ? "optimista" : "base";
        self._mcProfile = profM2;
        var runBtn = self._shadowRoot.getElementById("btnMcRun");
        if (runBtn) runBtn.click();
        return "&#9889; Monte Carlo lanzado &mdash; perfil <b>" + profM2 + "</b>. Los resultados P10/P50/P90 aparecerán en la sección Monte Carlo.";
      }

      /* ── 12. ELIMINAR PROYECTO ── */
      var esElim = q.indexOf("elimina") !== -1 || q.indexOf("borra") !== -1 || q.indexOf("suprime") !== -1 || q.indexOf("eliminar") !== -1;
      if (esElim && q.indexOf("proyecto") !== -1) {
        var matchedE = self._findPrjByQuery(q);
        if (matchedE) {
          var matchedEIdx = self._projects.indexOf(matchedE);
          self._projects.splice(matchedEIdx, 1);
          self._render();
          return "&#10003; Proyecto <b>\"" + matchedE.name + "\"</b> eliminado del portfolio.";
        }
        return "No he encontrado ese proyecto para eliminar.";
      }

      /* ── CREAR NUEVA BU ── */
      var esCrearBU = (q.indexOf("crea") !== -1 || q.indexOf("añade") !== -1 || q.indexOf("alta") !== -1 || q.indexOf("nueva bu") !== -1 || q.indexOf("nuevo bu") !== -1) && (q.indexOf(" bu") !== -1 || q.indexOf("business unit") !== -1 || q.indexOf("unidad de negocio") !== -1);
      if (esCrearBU) {
        var buNameM = q.match(/(?:bu\s+|llamada?\s+|denominada?\s+|nombre\s+)([a-zà-ü0-9\s]+?)(?:\s+(?:con|color)|$)/i);
        var buName2 = buNameM ? buNameM[1].trim() : ("BU " + (Object.keys(self._customBUs).length + 6));
        buName2 = buName2.charAt(0).toUpperCase() + buName2.slice(1);
        var existingNums = Object.keys(BU_COLORS).concat(Object.keys(self._customBUs)).map(function(k){ return parseInt(k.replace(/[^0-9]/g,""),10); }).filter(function(n){ return !isNaN(n); });
        var nextId = existingNums.length ? (Math.max.apply(null, existingNums) + 1) : 6;
        var buId = "BU" + nextId;
        var buPalette = ["#e11d48","#7c3aed","#0369a1","#059669","#b45309","#dc2626","#0891b2","#4f46e5"];
        var buColor = buPalette[Object.keys(self._customBUs).length % buPalette.length];
        var colorM = q.match(/color\s+(\w+)/i);
        if (colorM) {
          var colorNames = { rojo:"#e11d48", azul:"#0369a1", verde:"#059669", naranja:"#b45309", morado:"#7c3aed", violeta:"#4f46e5", rosa:"#ec4899", cyan:"#0891b2" };
          buColor = colorNames[colorM[1].toLowerCase()] || buColor;
        }
        self._customBUs[buId] = { name: buName2, color: buColor };
        BU_COLORS[buId] = buColor;
        return "&#10003; Nueva unidad de negocio: <b>" + buId + " &mdash; " + buName2 + "</b> <span style=\"display:inline-block;width:10px;height:10px;border-radius:50%;background:" + buColor + ";margin-left:4px;vertical-align:middle;\"></span><br>Asígnala al crear proyectos: <i>\"crea un proyecto de [nombre] de 300k&#8364; " + buId + "\"</i>";
      }

      /* ── HELPERS PARA EDICIÓN DE PROYECTOS ── */
      function findPrj(qry) { return self._findPrjByQuery(qry); }
      var allPrjNames = self._projects.map(function(p){ return "<b>"+p.name+"</b>"; }).join(", ");

      /* ── A. EDITAR CAPEX DE PROYECTO ── */
      var esCapexPrj = (q.indexOf("capex") !== -1 || q.indexOf("coste") !== -1 || q.indexOf("inversión") !== -1 || q.indexOf("inversion") !== -1) && esModif;
      if (!esCapexPrj && esModif) {
        var soloKM = q.match(/(\d+(?:[.,]\d+)?)\s*k/);
        if (soloKM && q.indexOf("proyecto") === -1 && q.indexOf("escenario") === -1 && q.indexOf("presupuesto") === -1 && q.indexOf("wacc") === -1) esCapexPrj = true;
      }
      if (esCapexPrj) {
        var capexPrjM = q.match(/(\d+(?:[.,]\d+)?)\s*k/);
        if (capexPrjM) {
          var targetPrjC = findPrj(q);
          if (targetPrjC) {
            var newCapex = Number(capexPrjM[1].replace(",","."));
            targetPrjC.unitCost = newCapex;
            targetPrjC.maxCost  = Math.max(targetPrjC.maxCost || 0, Math.round(newCapex * 2));
            self._recalculate();
            self._render();
            return "&#10003; CAPEX de <b>\""+targetPrjC.name+"\"</b> actualizado a <b>"+newCapex+" k&#8364;</b>. TIR, VAN y Payback recalculados.";
          }
          return "No he encontrado el proyecto en tu petición. Proyectos disponibles: " + allPrjNames + ".";
        }
      }

      /* ── B. EDITAR UNIDADES DE PROYECTO ── */
      var esUnidades = (q.indexOf("unidad") !== -1 || q.indexOf("sprint") !== -1) && esModif;
      if (esUnidades) {
        var unidM = q.match(/(\d+)\s*(?:unidades?|sprints?)/);
        if (!unidM) unidM = q.match(/a\s+(\d+)(?:\s+unidades?)?/);
        if (unidM) {
          var targetPrjU = findPrj(q);
          if (targetPrjU) {
            var newUnits = Math.max(1, Math.min(20, parseInt(unidM[1], 10)));
            targetPrjU.units    = newUnits;
            targetPrjU.maxUnits = Math.max(targetPrjU.maxUnits || 1, newUnits);
            self._recalculate();
            self._render();
            return "&#10003; <b>\""+targetPrjU.name+"\"</b> ahora tiene <b>"+newUnits+" unidades</b>. CAPEX total del proyecto: "+(newUnits * (targetPrjU.unitCost||0)).toFixed(0)+" k&#8364;.";
          }
          return "No he encontrado el proyecto. Proyectos disponibles: " + allPrjNames + ".";
        }
      }

      /* ── C. EDITAR MES INICIO DE PROYECTO ── */
      var esStartM = (q.indexOf("mes") !== -1 || q.indexOf(" m") !== -1 || q.indexOf("inicio") !== -1 || q.indexOf("retrasa") !== -1 || q.indexOf("empieza") !== -1 || q.indexOf("inicia") !== -1) && esModif;
      if (esStartM) {
        var startMM = q.match(/(?:mes|m)\s*(\d+)/i);
        if (startMM) {
          var targetPrjS = findPrj(q);
          if (targetPrjS) {
            var newStart = Math.max(1, Math.min(24, parseInt(startMM[1], 10)));
            targetPrjS.startMonth = newStart;
            self._recalculate();
            self._renderGantt();
            self._renderCashFlowChart();
            self._dispatchSacEvent("onChange");
            return "&#10003; <b>\""+targetPrjS.name+"\"</b> ahora empieza en <b>M"+startMM[1]+"</b>. El Gantt y las Curvas CF se han actualizado.";
          }
          return "No he encontrado el proyecto. Proyectos disponibles: " + allPrjNames + ".";
        }
      }

      /* ── D. EDITAR VIDA ÚTIL DE PROYECTO ── */
      var esVida = (q.indexOf("vida") !== -1 || q.indexOf("duración") !== -1 || q.indexOf("duracion") !== -1 || q.indexOf("durará") !== -1) && esModif;
      if (esVida) {
        var vidaM = q.match(/(\d+)\s*m(?:eses?)?/);
        if (vidaM) {
          var targetPrjV = findPrj(q);
          if (targetPrjV) {
            var newLife = Math.max(6, Math.min(120, parseInt(vidaM[1], 10)));
            targetPrjV.usefulLife = newLife;
            if (targetPrjV.lifeMonths !== undefined) targetPrjV.lifeMonths = newLife;
            self._recalculate();
            self._renderGantt();
            self._renderCashFlowChart();
            self._dispatchSacEvent("onChange");
            return "&#10003; Vida útil de <b>\""+targetPrjV.name+"\"</b> actualizada a <b>"+newLife+" meses</b>. TIR y Payback recalculados.";
          }
          return "No he encontrado el proyecto. Proyectos disponibles: " + allPrjNames + ".";
        }
      }

      /* ── E. CAMBIAR BU DE PROYECTO ── */
      var esCambiarBU = (q.indexOf(" bu") !== -1 || q.indexOf("unidad de negocio") !== -1 || q.indexOf("mueve") !== -1 || (q.indexOf("asigna") !== -1 && q.indexOf("proyecto") !== -1));
      if (esCambiarBU) {
        var buDestM = q.match(/\bbu\s*(\d+)\b/i);
        if (buDestM) {
          var targetPrjBU = findPrj(q);
          if (targetPrjBU) {
            var newBuId = "BU" + buDestM[1];
            targetPrjBU.bu     = newBuId;
            targetPrjBU.buName = getBuName(newBuId, self._customBUs);
            self._recalculate();
            self._render();
            return "&#10003; <b>\""+targetPrjBU.name+"\"</b> reasignado a <b>"+newBuId+" &mdash; "+targetPrjBU.buName+"</b>.";
          }
          return "No he encontrado el proyecto. Proyectos disponibles: " + allPrjNames + ".";
        }
      }

      /* ── F. RENOMBRAR PROYECTO ── */
      var esRenombrar = (q.indexOf("renombra") !== -1 || q.indexOf("llama al") !== -1 || q.indexOf("llama el") !== -1 || (q.indexOf("nombre") !== -1 && q.indexOf("proyecto") !== -1 && esModif));
      if (esRenombrar) {
        var newNameM = q.match(/(?:a\s+|como\s+|nombre\s+a?\s*)["']?([a-zà-ü0-9\s]+?)["']?\s*$/i);
        if (newNameM) {
          var targetPrjR = findPrj(q);
          if (targetPrjR) {
            var oldName = targetPrjR.name;
            var newPrjName = newNameM[1].trim();
            newPrjName = newPrjName.charAt(0).toUpperCase() + newPrjName.slice(1);
            targetPrjR.name = newPrjName;
            self._render();
            return "&#10003; Proyecto renombrado de <b>\""+oldName+"\"</b> a <b>\""+newPrjName+"\"</b>.";
          }
          return "No he encontrado el proyecto. Proyectos disponibles: " + allPrjNames + ".";
        }
      }

      /* ── G. LISTAR PROYECTOS ── */
      var esListar = (q.indexOf("lista") !== -1 || q.indexOf("muestra") !== -1 || q.indexOf("cuáles") !== -1 || q.indexOf("cuales") !== -1 || q.indexOf("cuántos") !== -1 || q.indexOf("cuantos") !== -1) && q.indexOf("proyecto") !== -1;
      if (esListar) {
        var rows = self._projects.map(function(prj) {
          var capexT = ((prj.units||1) * (prj.unitCost||0)).toFixed(0);
          var tirStr = prj._tir ? (prj._tir*100).toFixed(1)+"%" : "—";
          var pbStr  = prj._payback > 0 ? "M"+Math.round(prj._payback) : "—";
          var stStr  = prj.enabled === false ? " <span style='color:#ef4444'>[OFF]</span>" : "";
          return "<tr><td style='padding:2px 8px;font-weight:600'>"+prj.name+stStr+"</td><td style='padding:2px 8px;color:#64748b'>"+prj.bu+"</td><td style='padding:2px 8px;text-align:right'>"+capexT+"k</td><td style='padding:2px 8px;text-align:right'>"+tirStr+"</td><td style='padding:2px 8px;text-align:right'>"+pbStr+"</td></tr>";
        }).join("");
        return "<b>Proyectos en la cartera ("+self._projects.length+"):</b><table style='border-collapse:collapse;font-size:10.5px;width:100%;margin-top:6px'><thead><tr style='border-bottom:1px solid #e2e8f0'><th style='text-align:left;padding:2px 8px'>Nombre</th><th style='text-align:left;padding:2px 8px'>BU</th><th style='text-align:right;padding:2px 8px'>CAPEX</th><th style='text-align:right;padding:2px 8px'>TIR</th><th style='text-align:right;padding:2px 8px'>Payback</th></tr></thead><tbody>"+rows+"</tbody></table>";
      }

      /* ── H. DUPLICAR PROYECTO ── */
      var esDuplicar = q.indexOf("duplica") !== -1 || q.indexOf("clona") !== -1 || (q.indexOf("crea") !== -1 && q.indexOf("copia") !== -1);
      if (esDuplicar) {
        if (self._projects.length >= 8) return "No puedo duplicar &mdash; el límite es 8 proyectos. Elimina uno primero.";
        var targetPrjDup = findPrj(q);
        if (targetPrjDup) {
          var clonePrj = JSON.parse(JSON.stringify(targetPrjDup));
          clonePrj.id      = "PRJ_CLONE" + (self._projects.length + 1);
          clonePrj.name    = targetPrjDup.name + " (copia)";
          clonePrj._tir    = 0; clonePrj._van = 0; clonePrj._payback = 0;
          self._projects.push(clonePrj);
          self._recalculate();
          self._render();
          return "&#10003; Proyecto <b>\""+clonePrj.name+"\"</b> creado como copia de <b>\""+targetPrjDup.name+"\"</b>. Puedes ajustar sus parámetros con los sliders o con nuevos comandos de Joule.";
        }
        return "No he encontrado el proyecto a duplicar. Proyectos disponibles: " + allPrjNames + ".";
      }

      /* ── I. EXPORTAR CSV / INFORME ── */
      var esExportar = q.indexOf("exporta") !== -1 || q.indexOf("descarga") !== -1 || q.indexOf("download") !== -1;
      if (esExportar) {
        if (q.indexOf("informe") !== -1 || q.indexOf("brief") !== -1 || q.indexOf("resumen ejecutivo") !== -1 || q.indexOf("pdf") !== -1) {
          var briefBtn = self._shadowRoot.getElementById("btnBrief");
          if (briefBtn) briefBtn.click();
          return "&#128196; Generando resumen ejecutivo del portfolio&hellip;";
        }
        if (q.indexOf("csv") !== -1 || q.indexOf("excel") !== -1 || q.indexOf("datos") !== -1) {
          self._exportToCSV();
          return "&#128190; CSV exportado &mdash; revisa tu carpeta de descargas.";
        }
      }

      /* ── J. NAVEGACIÓN A SECCIONES Y GRÁFICAS ── */
      var esNav = /\b(ve a|ir a|abre|navega|mu[eé]strame|quiero ver|ens[eé][ñn]ame|visualiza|ver el|ver la|ver los|ver las|mostrar|muestra el|muestra la|abre el|abre la|lleva|llévame|llevame|ve al|ir al)\b/.test(q);
      var esLanzar = /\b(lanza|ejecuta|corre|run|simula|inicia|arranca)\b/.test(q);
      var esGraficas = /\b(gr[aá]f|chart|diagrama|tabla|mapa|matriz|curva|histograma|tornado|ranking|heatmap|gantt|flujo|cashflow|waterfall|cascada|puente|bridge)\b/.test(q);
      var esSec = /\b(proyectos?|cartera|portfolio|an[aá]lisis|escenarios?|comparativa|planificaci[oó]n|monte\s*carlo|simulaci[oó]n|pl|p&l|pnl|resultados?|informe|brief)\b/.test(q);

      if (esNav || esLanzar || (esGraficas && !esCrear) || (esSec && !esCrear && !esGuardar)) {
        var scrollTo = function(elId) {
          var el = self._shadowRoot.getElementById(elId);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
        };

        /* Monte Carlo — lanzar o navegar */
        if (/\b(monte\s*carlo|simulaci[oó]n|probabilidad|percentil|p10|p50|p90)\b/.test(q)) {
          self._setNavSection("montecarlo");
          if (esLanzar || /\b(lanza|ejecuta|corre|inicia|arranca|simula)\b/.test(q)) {
            self._runMonteCarlo();
            return "&#9654; Simulación Monte Carlo lanzada &mdash; resultados en unos segundos.";
          }
          return "Navegando a <b>Monte Carlo</b>. Puedes ajustar iteraciones y perfil antes de ejecutar.";
        }

        /* P&L */
        if (/\b(p&l|pnl|pl\b|resultados|puente|bridge|waterfall|cascada)\b/.test(q)) {
          self._setNavSection("pnl");
          return "&#128200; Abriendo <b>P&L Bridge</b> &mdash; Puente de Resultados del portfolio.";
        }

        /* Escenarios */
        if (/\b(escenarios?|comparativa|comparar escenarios)\b/.test(q)) {
          self._setNavSection("escenarios");
          self._renderScenarioCards();
          return "&#128203; Abriendo <b>Comparativa de Escenarios</b>. Tienes <b>" + self._scenarios.length + "</b> escenario" + (self._scenarios.length !== 1 ? "s" : "") + " guardado" + (self._scenarios.length !== 1 ? "s" : "") + ".";
        }

        /* Planificación / Gantt */
        if (/\b(gantt|planificaci[oó]n|calendario|cronograma|hoja de ruta|roadmap|fechas|lanzamiento)\b/.test(q)) {
          self._setNavSection("planificacion");
          return "&#128197; Abriendo <b>Planificación & Gantt</b>. Puedes añadir proyectos y ver el perfil de desembolso.";
        }

        /* Gráficas dentro de Análisis */
        var chartTarget = null, chartLabel = "";
        if (/\b(flujo de caja|cashflow|flujos acumulados?|curvas? de caja|cf\b)\b/.test(q)) { chartTarget = "cfChart"; chartLabel = "Curvas de Flujo de Caja Acumulado"; }
        else if (/\b(ranking|mejores proyectos?|clasificaci[oó]n|top proyectos?)\b/.test(q))  { chartTarget = "rankingSection"; chartLabel = "Ranking de Proyectos (VAN ponderado)"; }
        else if (/\b(tornado|sensibilidad|qu[eé] par[aá]metro|impacto en van)\b/.test(q))     { chartTarget = "tornadoSection"; chartLabel = "Tornado — Análisis de Sensibilidad"; }
        else if (/\b(matriz|van vs tir|bubble|scatter|dispersi[oó]n|eficiencia)\b/.test(q))   { chartTarget = "portfolioChart"; chartLabel = "Matriz VAN vs TIR"; }
        else if (/\b(capex por proyecto|barras?|distribuci[oó]n capex|CAPEX chart)\b/.test(q)) { chartTarget = "capexChart"; chartLabel = "CAPEX por Proyecto y Unidad de Negocio"; }
        else if (/\b(heatmap|mapa de calor|riesgo|calor)\b/.test(q))                          { chartTarget = "heatmapSection"; chartLabel = "Heatmap de Riesgo"; }

        if (chartTarget) {
          self._setNavSection("analisis");
          scrollTo(chartTarget);
          return "&#128200; Mostrando <b>" + chartLabel + "</b>.";
        }

        /* Análisis genérico */
        if (/\b(an[aá]lisis|gr[aá]fic|charts?|visualizaci[oó]n|dashb)\b/.test(q)) {
          self._setNavSection("analisis");
          return "&#128200; Abriendo <b>Análisis</b>. Gráficas disponibles: <b>Cashflow acumulado</b>, <b>Ranking VAN</b>, <b>Tornado sensibilidad</b>, <b>Matriz VAN/TIR</b> y <b>Heatmap de riesgo</b>. Di \"muéstrame el tornado\" para ir directamente a una.";
        }

        /* Proyectos — solo con verbo de navegación explícito */
        if ((esNav || esLanzar) && /\b(proyectos?|cartera|portfolio)\b/.test(q)) {
          self._setNavSection("proyectos");
          return "&#128203; Abriendo <b>Proyectos</b> &mdash; " + self._projects.filter(function(p){ return p.enabled !== false; }).length + " proyectos activos en cartera.";
        }

        /* Lista de gráficas disponibles */
        if (/\b(qu[eé] gr[aá]fic|qu[eé] secci[oó]n|qu[eé] hay|disponibles?)\b/.test(q)) {
          return "<b>Secciones del simulador:</b><br>" +
            "&#9679; <b>Proyectos</b> — tarjetas y sliders del portfolio<br>" +
            "&#9679; <b>Análisis</b> — Cashflow, Ranking, Tornado, Matriz VAN/TIR, Heatmap<br>" +
            "&#9679; <b>Planificación</b> — Gantt + nuevo proyecto<br>" +
            "&#9679; <b>Monte Carlo</b> — simulación de riesgo probabilístico<br>" +
            "&#9679; <b>Escenarios</b> — comparativa de escenarios guardados<br>" +
            "&#9679; <b>P&L</b> — Puente de Resultados del portfolio<br><br>" +
            "Di <i>\"ve a [sección]\"</i> o <i>\"muéstrame el tornado\"</i> para navegar.";
        }
      }

      return null;
    }

    _jouleFastReply(q) {
      if (/\b(hoy|d[ií]a|fecha|qu[eé] d[ií]a|today|date)\b/.test(q) && !/\b(payback|meses|ahorra|limite)\b/.test(q)) {
        var now = new Date();
        var days = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
        var months = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
        return "Hoy es <b>" + days[now.getDay()] + ", " + now.getDate() + " de " + months[now.getMonth()] + " de " + now.getFullYear() + "</b>.";
      }
      if (/\b(hora|qu[eé] hora|time|ahora)\b/.test(q) && !/\b(payback|meses|lead|retorno|inversion)\b/.test(q)) {
        var now2 = new Date();
        var h = now2.getHours(), m = now2.getMinutes();
        return "Son las <b>" + h + ":" + (m < 10 ? "0" + m : m) + "</b>.";
      }
      if (/\b(tiempo|weather|llueve|temperatura|clima|sol|nub)\b/.test(q) && !/\b(tiempo libre|tiempo de|forecast|proyecci)\b/.test(q)) {
        return "No tengo acceso al tiempo en tiempo real &#127782; Consulta <b>wttr.in</b> o tu app de tiempo favorita.";
      }
      if (/\b(export|descargar|download|pdf|excel|csv|png|imagen)\b/.test(q)) {
        return "<b>Exportar desde SAC:</b><br>" +
          "&#9679; <b>PDF de la historia</b>: Men&#250; &#8942; &#8594; Exportar &#8594; PDF<br>" +
          "&#9679; <b>Datos Excel / CSV</b>: Tabla &#8594; clic derecho &#8594; Exportar<br>" +
          "&#9679; <b>Imagen PNG</b>: Panel &#8594; &#8942; &#8594; Guardar como imagen<br>" +
          "&#9679; <b>CSV desde widget</b>: Bot&#243;n CSV en la barra superior de este widget";
      }
      if (/\b(compartir|share|compa&#241;ero|equipo|team|publicar|publish|distribuir|correo|teams|slack|canal)\b/.test(q)) {
        return "<b>Compartir esta historia en SAC:</b><br>" +
          "&#9679; <b>Publicar historia</b>: Story &#8594; &#128279; Compartir &#8594; Publicar &mdash; elige usuarios o grupos<br>" +
          "&#9679; <b>Enlace directo</b>: Historia publicada &#8594; Copiar enlace<br>" +
          "&#9679; <b>Distribuci&#243;n por correo</b>: Historia &#8594; &#128197; Distribuir &#8594; Programar<br>" +
          "&#9679; <b>Microsoft Teams</b>: SAC &#8594; Integrar &#8594; Microsoft Teams<br>" +
          "&#9679; <b>Permisos</b>: Administraci&#243;n &#8594; Seguridad &#8594; Usuarios y Roles";
      }
      return null;
    }

    _buildBtpDeployUrl(authUrl, deployId) {
      var regionMap = { eu10:"eu-west-1", eu11:"eu-central-1", us10:"us-east-1", us20:"us-east-1", ap10:"ap-southeast-1", ap11:"ap-northeast-1", jp10:"ap-northeast-1", br10:"sa-east-1" };
      var m = (authUrl || "").match(/authentication\.([a-z0-9]+)\.hana\.ondemand/);
      var awsR = m ? (regionMap[m[1]] || "eu-west-1") : "eu-west-1";
      return "https://api.ai." + awsR + ".aws.ml.hana.ondemand.com/v2/inference/deployments/" + deployId + "/chat/completions";
    }

    _getBtpToken(cfg, onToken, onError) {
      if (!cfg.btpAuthUrl || !cfg.apiKey || !cfg.btpSecret) {
        onError("BTP: falta Auth URL, Client ID o Client Secret"); return;
      }
      var tokenUrl = cfg.btpAuthUrl.replace(/\/$/, "") + "/oauth/token";
      var creds = btoa(cfg.apiKey + ":" + cfg.btpSecret);
      fetch(tokenUrl, {
        method: "POST",
        headers: { "Authorization": "Basic " + creds, "Content-Type": "application/x-www-form-urlencoded" },
        body: "grant_type=client_credentials",
        mode: "cors", credentials: "omit"
      })
        .then(function(r) { return r.json(); })
        .then(function(d) {
          if (d.access_token) onToken(d.access_token);
          else onError("BTP OAuth: sin access_token — " + JSON.stringify(d).slice(0, 80));
        })
        .catch(function(e) { onError("BTP OAuth error: " + (e.message || e)); });
    }

    _testLlmConnection(cfg, onResult) {
      if (!cfg || !cfg.provider || cfg.provider === "none" || !cfg.apiKey) {
        onResult({ ok: false, error: "Sin configuración" }); return;
      }
      if (cfg.provider === "btp") {
        var self = this;
        this._getBtpToken(cfg, function(token) {
          if (!cfg.btpDeployId) { onResult({ ok: false, error: "BTP: falta Deployment ID" }); return; }
          var deployUrl = self._buildBtpDeployUrl(cfg.btpAuthUrl, cfg.btpDeployId);
          fetch(deployUrl, {
            method: "POST",
            headers: { "Authorization": "Bearer " + token, "AI-Resource-Group": "default", "Content-Type": "application/json" },
            body: JSON.stringify({ messages: [{ role: "user", content: "1+1=" }], max_tokens: 1 }),
            mode: "cors", credentials: "omit"
          }).then(function(r) {
            onResult(r.ok ? { ok: true } : { ok: false, error: "HTTP " + r.status });
          }).catch(function(e) {
            onResult({ ok: false, error: e.name === "TypeError" ? "CORS bloqueado en BTP" : (e.message || e) });
          });
        }, function(err) { onResult({ ok: false, error: err }); });
        return;
      }
      var url, headers = { "Content-Type": "application/json" }, body;
      var tp = "1+1=";
      if (cfg.provider === "groq") {
        url = "https://api.groq.com/openai/v1/chat/completions";
        headers["Authorization"] = "Bearer " + cfg.apiKey;
        body = JSON.stringify({
          model: cfg.model || "llama-3.3-70b-versatile",
          messages: [{ role: "user", content: tp }], max_tokens: 1
        });
      } else if (cfg.provider === "gemini") {
        var gm = cfg.model || "gemini-2.0-flash";
        url = "https://generativelanguage.googleapis.com/v1beta/models/" + gm + ":generateContent?key=" + cfg.apiKey;
        body = JSON.stringify({ contents: [{ parts: [{ text: tp }] }], generationConfig: { maxOutputTokens: 1 } });
      } else if (cfg.provider === "custom") {
        if (!cfg.endpoint) { onResult({ ok: false, error: "Falta endpoint" }); return; }
        url = cfg.endpoint;
        headers["Authorization"] = "Bearer " + cfg.apiKey;
        body = JSON.stringify({ model: cfg.model || "custom", messages: [{ role: "user", content: tp }], max_tokens: 1 });
      } else { onResult({ ok: false, error: "Proveedor desconocido" }); return; }
      var done = false;
      var timer = setTimeout(function() {
        if (done) return; done = true;
        onResult({ ok: false, error: "Sin respuesta en 10s (timeout)" });
      }, 10000);
      fetch(url, { method: "POST", headers: headers, body: body, mode: "cors", credentials: "omit" })
        .then(function(r) {
          if (done) return; done = true; clearTimeout(timer);
          if (r.ok) { onResult({ ok: true }); return; }
          r.json().then(function(d) {
            var msg = (d && d.error && (d.error.message || d.error.type)) || ("HTTP " + r.status);
            if (r.status === 401 || r.status === 403) msg = "API key inválida";
            else if (r.status === 429) msg = "Cuota agotada / rate limit";
            onResult({ ok: false, error: msg });
          }).catch(function() { onResult({ ok: false, error: "HTTP " + r.status }); });
        })
        .catch(function(e) {
          if (done) return; done = true; clearTimeout(timer);
          var isCors = e && (e.name === "TypeError" || (e.message && e.message.indexOf("fetch") !== -1));
          var msg = isCors
            ? "CORS bloqueado — usa BTP AI Core, Groq o Gemini desde SAC"
            : "Sin red (" + (e && e.message ? e.message : "desconocido") + ")";
          onResult({ ok: false, error: msg });
        });
    }

    _callLlmApi(prompt, onReply, onError) {
      var cfg = this._jouleLlmCfg || {};
      if (!cfg.provider || cfg.provider === "none" || !cfg.apiKey) {
        onError("No hay modelo configurado. Haz clic en <b>&#9881;</b> para configurar uno gratuitamente.");
        return;
      }
      var t = this._totals || {}, p = this._props || {};
      var prjSummary = [];
      var self = this;
      (this._projects || []).forEach(function(prj) {
        if (prj.enabled !== false) prjSummary.push(prj.name + " (TIR " + ((prj._tir || 0) * 100).toFixed(1) + "%, VAN " + (prj._van || 0).toFixed(0) + "k€)");
      });
      var sysPrompt = "Eres Joule, asistente de análisis CAPEX de VECI. " +
        "Portfolio: " + (self._projects || []).length + " proyectos activos. " +
        "CAPEX total: " + (t.totalCapex || 0) + "k€. VAN: " + (t.totalVan || 0).toFixed(0) + "k€. " +
        "TIR media: " + ((t.weightedTir || 0) * 100).toFixed(1) + "%. WACC: " + ((p.discountRate || 0.08) * 100).toFixed(1) + "%. " +
        "Proyectos: " + prjSummary.join("; ") + ". " +
        "Responde en español de forma concisa (máx 150 palabras). Sin markdown pesado.";
      var url, headers = { "Content-Type": "application/json" }, body;
      if (cfg.provider === "btp") {
        var btpBody = JSON.stringify({ messages: [{ role: "system", content: sysPrompt }, { role: "user", content: prompt }], max_tokens: 300, temperature: 0.7 });
        var apiDoneBtp = false;
        var apiTimerBtp = setTimeout(function() { if (apiDoneBtp) return; apiDoneBtp = true; onError("BTP AI Core: sin respuesta en 30s."); }, 30000);
        self._getBtpToken(cfg, function(token) {
          var deployUrl = self._buildBtpDeployUrl(cfg.btpAuthUrl, cfg.btpDeployId);
          fetch(deployUrl, {
            method: "POST",
            headers: { "Authorization": "Bearer " + token, "AI-Resource-Group": "default", "Content-Type": "application/json" },
            body: btpBody, mode: "cors", credentials: "omit"
          })
            .then(function(r) { return r.json(); })
            .then(function(data) {
              if (apiDoneBtp) return; apiDoneBtp = true; clearTimeout(apiTimerBtp);
              var text = "";
              if (data.choices && data.choices[0]) text = data.choices[0].message.content;
              else if (data.error) { onError("BTP API: " + (data.error.message || JSON.stringify(data.error))); return; }
              onReply(text);
            })
            .catch(function(e) {
              if (apiDoneBtp) return; apiDoneBtp = true; clearTimeout(apiTimerBtp);
              onError("BTP: " + (e.message || e));
            });
        }, function(err) { if (!apiDoneBtp) { apiDoneBtp = true; clearTimeout(apiTimerBtp); onError(err); } });
        return;
      }
      if (cfg.provider === "groq") {
        url = "https://api.groq.com/openai/v1/chat/completions";
        headers["Authorization"] = "Bearer " + cfg.apiKey;
        body = JSON.stringify({
          model: cfg.model || "llama-3.3-70b-versatile",
          messages: [{ role: "system", content: sysPrompt }, { role: "user", content: prompt }],
          max_tokens: 300,
          temperature: 0.7
        });
      } else if (cfg.provider === "gemini") {
        var gemModel = cfg.model || "gemini-2.0-flash";
        url = "https://generativelanguage.googleapis.com/v1beta/models/" + gemModel + ":generateContent?key=" + cfg.apiKey;
        body = JSON.stringify({
          systemInstruction: { parts: [{ text: sysPrompt }] },
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 300, temperature: 0.7 }
        });
      } else {
        url = cfg.endpoint || "";
        headers["Authorization"] = "Bearer " + cfg.apiKey;
        body = JSON.stringify({
          model: cfg.model || "",
          messages: [{ role: "system", content: sysPrompt }, { role: "user", content: prompt }],
          max_tokens: 300
        });
      }
      if (!url) { onError("Endpoint no configurado."); return; }
      var apiDone = false;
      var apiTimer = setTimeout(function() {
        if (apiDone) return; apiDone = true;
        onError("Sin respuesta en 30s. Comprueba tu conexión o cambia a BTP AI Core, Groq o Gemini.");
      }, 30000);
      fetch(url, { method: "POST", headers: headers, body: body, mode: "cors", credentials: "omit" })
        .then(function(r) { return r.json(); })
        .then(function(data) {
          if (apiDone) return; apiDone = true; clearTimeout(apiTimer);
          var text = "";
          if (data.choices && data.choices[0]) {
            text = data.choices[0].message.content;
          } else if (data.candidates && data.candidates[0] && data.candidates[0].content) {
            text = data.candidates[0].content.parts[0].text;
          } else if (data.content && data.content[0]) {
            text = data.content[0].text;
          } else if (data.error) {
            onError("Error API: " + (data.error.message || JSON.stringify(data.error)));
            return;
          }
          onReply(text);
        })
        .catch(function(e) {
          if (apiDone) return; apiDone = true; clearTimeout(apiTimer);
          var isCors = e && (e.name === "TypeError" || (e.message && e.message.indexOf("fetch") !== -1));
          if (isCors) onError("CORS bloqueado por SAC o red corporativa. Usa <b>BTP AI Core</b> (recomendado), <b>Groq</b> o <b>Gemini</b>.");
          else onError("Error de conexión: " + (e.message || e));
        });
    }

    _initJouleCfg() {
      var self = this;
      var $ = function(id) { return self._shadowRoot.getElementById(id); };
      var btn = $("copilotSettingsBtn");
      var panel = $("jouleCfgPanel");
      if (!btn || !panel) return;
      try {
        var saved = localStorage.getItem("veci-joule-llm");
        if (saved) {
          var parsed = JSON.parse(saved);
          var validProviders = ["none", "btp", "groq", "gemini", "custom"];
          if (parsed && validProviders.indexOf(parsed.provider) === -1) {
            parsed.provider = "none";
          }
          self._jouleLlmCfg = parsed;
        }
      } catch(e) {}
      // Restaurar badge si hay config guardada
      var badge = $("jouleBadgeModel");
      if (badge && self._jouleLlmCfg.provider && self._jouleLlmCfg.provider !== "none") {
        badge.textContent = self._jouleLlmCfg.provider;
      }
      function populatePanel() {
        var cfg = self._jouleLlmCfg || {};
        var provSel = $("jouleCfgProvider");
        var keyIn = $("jouleCfgKey");
        var endIn = $("jouleCfgEndpoint");
        var groqHint = $("jouleCfgGroqHint");
        var endRow = $("jouleCfgEndpointRow");
        if (provSel) provSel.value = cfg.provider || "none";
        if (keyIn) keyIn.value = cfg.apiKey || "";
        if (endIn) endIn.value = cfg.endpoint || "";
        updateModelOptions(cfg.provider || "none", cfg.model || "");
        if (groqHint) groqHint.style.display = (cfg.provider === "groq") ? "block" : "none";
        var gemHint2 = $("jouleCfgGeminiHint");
        if (gemHint2) gemHint2.style.display = (cfg.provider === "gemini") ? "block" : "none";
        var btpHint2 = $("jouleCfgBtpHint");
        if (btpHint2) btpHint2.style.display = (cfg.provider === "btp") ? "block" : "none";
        var btpRow2 = $("jouleCfgBtpRow");
        if (btpRow2) btpRow2.style.display = (cfg.provider === "btp") ? "block" : "none";
        if (cfg.provider === "btp") {
          var tu = $("jouleCfgBtpAuthUrl");  if (tu) tu.value = cfg.btpAuthUrl  || "";
          var bs = $("jouleCfgBtpSecret");   if (bs) bs.value = cfg.btpSecret   || "";
          var bd = $("jouleCfgBtpDeployId"); if (bd) bd.value = cfg.btpDeployId || "";
        }
        if (endRow) endRow.style.display = (cfg.provider === "custom") ? "block" : "none";
        var mlLabel = $("jouleCfgModelLabel");
        if (mlLabel) mlLabel.style.display = (cfg.provider === "btp") ? "none" : "block";
        setDot("", "");
        setTimeout(autoVerify, 80);
      }
      function updateModelOptions(provider, selectedModel) {
        var modelSel = $("jouleCfgModel");
        if (!modelSel) return;
        var opts = {
          groq:    ["llama-3.3-70b-versatile","llama-3.1-8b-instant","openai/gpt-oss-120b","openai/gpt-oss-20b","qwen/qwen3.8-27b"],
          gemini:  ["gemini-2.0-flash","gemini-2.0-flash-lite","gemini-1.5-flash","gemini-1.5-pro"],
          btp:     [],
          custom:  [""]
        };
        var list = opts[provider] || [];
        modelSel.innerHTML = "";
        if (provider === "none") { modelSel.innerHTML = '<option value="">— sin modelo —</option>'; return; }
        if (provider === "btp") { var oldCust = $("jouleCfgModelCustom"); if (oldCust) oldCust.parentNode.removeChild(oldCust); modelSel.style.display = "none"; var mlLbl = $("jouleCfgModelLabel"); if (mlLbl) mlLbl.style.display = "none"; var kLbl = $("jouleCfgKeyLabel"); if (kLbl) kLbl.textContent = "Client ID"; return; } else { var mlLbl2 = $("jouleCfgModelLabel"); if (mlLbl2) mlLbl2.style.display = "block"; modelSel.style.display = ""; var kLbl2 = $("jouleCfgKeyLabel"); if (kLbl2) kLbl2.textContent = "API Key"; }
        list.forEach(function(m) {
          var opt = document.createElement("option");
          opt.value = m; opt.textContent = m || "(personalizado)";
          if (m === selectedModel) opt.selected = true;
          modelSel.appendChild(opt);
        });
        if (provider === "custom") {
          var existInp = $("jouleCfgModelCustom");
          if (!existInp) {
            var inp = document.createElement("input");
            inp.type = "text"; inp.id = "jouleCfgModelCustom"; inp.className = "joule-cfg-input";
            inp.placeholder = "nombre del modelo"; inp.value = selectedModel || "";
            inp.style.marginBottom = "8px";
            modelSel.parentNode.insertBefore(inp, modelSel.nextSibling);
          }
          modelSel.style.display = "none";
        } else {
          var customInp = $("jouleCfgModelCustom");
          if (customInp) customInp.parentNode.removeChild(customInp);
          modelSel.style.display = "";
        }
      }
      function setCfgMode(isOpen) {
        panel.style.display = isOpen ? "block" : "none";
        var msgs = self._shadowRoot.getElementById("copilotMessages");
        var sugs = self._shadowRoot.querySelectorAll(".copilot-suggestions");
        var inpRow = self._shadowRoot.querySelectorAll(".copilot-input-row");
        if (msgs) msgs.style.display = isOpen ? "none" : "";
        for (var _i = 0; _i < sugs.length; _i++) sugs[_i].style.display = isOpen ? "none" : "";
        for (var _j = 0; _j < inpRow.length; _j++) inpRow[_j].style.display = isOpen ? "none" : "";
      }
      btn.addEventListener("click", function() {
        var isOpen = panel.style.display === "none";
        setCfgMode(isOpen);
        if (isOpen) populatePanel();
      });
      var provSel = $("jouleCfgProvider");
      if (provSel) {
        provSel.addEventListener("change", function() {
          var prov = this.value;
          var groqHint = $("jouleCfgGroqHint");
          var gemHint  = $("jouleCfgGeminiHint");
          var endRow = $("jouleCfgEndpointRow");
          if (groqHint) groqHint.style.display = prov === "groq" ? "block" : "none";
          if (gemHint)  gemHint.style.display  = prov === "gemini" ? "block" : "none";
          var btpHint = $("jouleCfgBtpHint");
          if (btpHint)  btpHint.style.display  = prov === "btp" ? "block" : "none";
          var btpRow = $("jouleCfgBtpRow");
          if (btpRow)   btpRow.style.display   = prov === "btp" ? "block" : "none";
          if (endRow) endRow.style.display = prov === "custom" ? "block" : "none";
          updateModelOptions(prov, "");
        });
      }
      var saveBtn = $("jouleCfgSave");
      if (saveBtn) {
        saveBtn.addEventListener("click", function() {
          var prov = ($("jouleCfgProvider") || {}).value || "none";
          var key = ($("jouleCfgKey") || {}).value || "";
          var customInp = $("jouleCfgModelCustom");
          var model = customInp ? customInp.value : (($("jouleCfgModel") || {}).value || "");
          var endpoint = ($("jouleCfgEndpoint") || {}).value || "";
          /* BUG5 FIX: use correct element IDs (jouleCfgBtpAuthUrl / jouleCfgBtpDeployId) */
          var btpAuthUrl   = (($("jouleCfgBtpAuthUrl")   || {}).value || "");
          var btpSecret    = (($("jouleCfgBtpSecret")     || {}).value || "");
          var btpDeployId  = (($("jouleCfgBtpDeployId")   || {}).value || "");
          self._jouleLlmCfg = { provider: prov, apiKey: key, model: model, endpoint: endpoint, btpAuthUrl: btpAuthUrl, btpSecret: btpSecret, btpDeployId: btpDeployId };
          try { localStorage.setItem("veci-joule-llm", JSON.stringify(self._jouleLlmCfg)); } catch(e) {}
          var badgEl = $("jouleBadgeModel");
          if (badgEl) badgEl.textContent = prov !== "none" ? prov : "";
          setDot("checking", "Guardando y verificando…");
          self._testLlmConnection(self._jouleLlmCfg, function(r) {
            if (r.ok) {
              setDot("ok", "✓ Guardado — conexión OK");
              setTimeout(function() { if (panel) setCfgMode(false); }, 1200);
            } else {
              setDot("error", "✗ " + r.error + " (config guardada)");
            }
          });
        });
      }
      function setDot(s, msg) {
        var dot = $("jouleCfgDot"), txt = $("jouleCfgStatusTxt");
        if (dot) dot.setAttribute("data-s", s || "");
        if (txt) txt.textContent = msg || "";
      }
      function autoVerify() {
        var prov = ($("jouleCfgProvider") || {}).value || "none";
        var key  = ($("jouleCfgKey") || {}).value || "";
        if (!prov || prov === "none" || !key) { setDot("", ""); return; }
        var liveCfg = {
          provider:     prov,
          apiKey:       key,
          model:        (($("jouleCfgModel") || {}).value || ""),
          endpoint:     (($("jouleCfgEndpoint") || {}).value || ""),
          btpAuthUrl:   (($("jouleCfgBtpAuthUrl")   || {}).value || ""),
          btpSecret:    (($("jouleCfgBtpSecret")     || {}).value || ""),
          btpDeployId:  (($("jouleCfgBtpDeployId")   || {}).value || "")
        };
        setDot("checking", "Verificando conexión…");
        self._testLlmConnection(liveCfg, function(r) {
          if (r.ok) setDot("ok", "✓ Conectado — clave válida");
          else setDot("error", "✗ " + r.error);
        });
      }
      var verifyBtn = $("jouleCfgVerify");
      if (verifyBtn) {
        verifyBtn.addEventListener("click", function() {
          var prov2 = ($("jouleCfgProvider") || {}).value || "none";
          var key2  = ($("jouleCfgKey") || {}).value || "";
          var customInp2 = $("jouleCfgModelCustom");
          var model2 = customInp2 ? customInp2.value : (($("jouleCfgModel") || {}).value || "");
          var endpoint2    = ($("jouleCfgEndpoint") || {}).value || "";
          var btpAuthUrl2   = (($("jouleCfgBtpAuthUrl")   || {}).value || "");
          var btpSecret2    = (($("jouleCfgBtpSecret")     || {}).value || "");
          var btpDeployId2  = (($("jouleCfgBtpDeployId")   || {}).value || "");
          if (!key2) { setDot("error", "Introduce una API key primero"); return; }
          setDot("checking", "Verificando…");
          self._testLlmConnection({ provider: prov2, apiKey: key2, model: model2, endpoint: endpoint2, btpAuthUrl: btpAuthUrl2, btpSecret: btpSecret2, btpDeployId: btpDeployId2 }, function(r) {
            if (r.ok) setDot("ok", "✓ Conectado — clave válida");
            else setDot("error", "✗ " + r.error);
          });
        });
      }
    }

    _answerCopilotQuery(prompt) {
      var t = this._totals, p = this._props;
      var q = prompt.toLowerCase();
      var self = this;

      /* ── Comandos de escritura (antes del Q&A) ── */
      var cmdResp = this._parseAndExecuteCommand(q);
      if (cmdResp !== null) return cmdResp;

      /* ── Identidad y saludos ── */
      if (q.indexOf("llamas") !== -1 || q.indexOf("nombre") !== -1 || q.indexOf("quién eres") !== -1 || q.indexOf("quien eres") !== -1 || q.indexOf("qué eres") !== -1 || q.indexOf("que eres") !== -1) {
        return "Soy <b>Joule</b>, el asistente de análisis de inversiones CAPEX de VECI. Puedo ayudarte a analizar el portfolio, comparar proyectos por TIR o VAN, revisar el payback, interpretar el Monte Carlo y mucho más. ¿En qué te ayudo?";
      }
      if (q.indexOf("hola") !== -1 || q.indexOf("buenas") !== -1 || q.indexOf("hey") !== -1 || q === "hi" || q === "hello") {
        return "Hola &#128075; Soy <b>Joule</b>. Estoy listo para analizar tu portfolio CAPEX. Puedes preguntarme sobre TIR, VAN, payback, Monte Carlo o pedir un resumen ejecutivo.";
      }
      if (q.indexOf("gracias") !== -1 || q.indexOf("perfecto") !== -1 || q.indexOf("genial") !== -1 || q.indexOf("ok") === 0 || q === "thanks") {
        return "De nada &#128522; Si necesitas algo más sobre el portfolio, aquí estoy.";
      }
      if (q.indexOf("ayuda") !== -1 || q.indexOf("qué puedes") !== -1 || q.indexOf("que puedes") !== -1 || q.indexOf("qué sabes") !== -1 || q.indexOf("comandos") !== -1) {
        return "<b>Consultas de análisis:</b><br>" +
          "&#9830; <b>TIR / rentabilidad</b> — ranking de proyectos por retorno<br>" +
          "&#9830; <b>VAN / valor</b> — creación de valor por proyecto<br>" +
          "&#9830; <b>Payback</b> — proyectos que cumplen el objetivo<br>" +
          "&#9830; <b>Ranking PI &amp; EVA</b> — índice de rentabilidad y valor económico<br>" +
          "&#9830; <b>Resumen ejecutivo</b> — KPIs globales del portfolio<br>" +
          "&#9830; <b>CAPEX / presupuesto</b> — situación vs Budget Cap<br>" +
          "&#9830; <b>Forecast / algoritmo</b> — método activo y MAPE<br>" +
          "&#9830; <b>Monte Carlo</b> — P10/P50/P90 y probabilidad VAN&gt;0<br>" +
          "&#9830; <b>Gantt / cronograma</b> — vista temporal de proyectos<br><br>" +
          "<b>Comandos de escritura:</b><br>" +
          "&#9670; <i>\"crea un proyecto de Tiendas de 400k€ BU3\"</i><br>" +
          "&#9670; <i>\"guarda este escenario como Plan B\"</i><br>" +
          "&#9670; <i>\"cambia el WACC a 9%\"</i><br>" +
          "&#9670; <i>\"cambia el presupuesto a 2000k€\"</i><br>" +
          "&#9670; <i>\"cambia el margen a 15%\"</i><br>" +
          "&#9670; <i>\"cambia el crecimiento a 5%\"</i><br>" +
          "&#9670; <i>\"cambia el payback objetivo a 24 meses\"</i><br>" +
          "&#9670; <i>\"desactiva el proyecto Motor Reservas\"</i><br>" +
          "&#9670; <i>\"activa el proyecto Motor Reservas\"</i><br>" +
          "&#9670; <i>\"optimiza la cartera\"</i><br>" +
          "&#9670; <i>\"ejecuta Monte Carlo\"</i><br>" +
          "&#9670; <i>\"elimina el proyecto Motor Reservas\"</i><br>" +
          "&#9670; <i>\"crea una nueva BU llamada MICE color azul\"</i><br><br>" +
          "<b>Edición de proyectos:</b><br>" +
          "&#9670; <i>\"cambia el CAPEX del Motor Web a 350k\"</i><br>" +
          "&#9670; <i>\"pon 5 unidades al Flagship\"</i><br>" +
          "&#9670; <i>\"retrasa el Motor Web al mes 4\"</i><br>" +
          "&#9670; <i>\"cambia la vida útil del API a 48 meses\"</i><br>" +
          "&#9670; <i>\"mueve el Motor Web a BU3\"</i><br>" +
          "&#9670; <i>\"renombra el Corners como Corners Premium\"</i><br>" +
          "&#9670; <i>\"duplica el Flagship\"</i><br>" +
          "&#9670; <i>\"lista los proyectos\"</i>";
      }

      if (q.indexOf("tir") !== -1 || q.indexOf("rentabilidad") !== -1 || (q.indexOf("mejor") !== -1 && q.indexOf("proyecto") !== -1)) {
        var prjList = [];
        this._projects.forEach(function(prj){ if (prj.enabled !== false && !isNaN(prj._tir)) prjList.push(prj); });
        if (!prjList.length) return "No hay proyectos activos para analizar.";
        prjList.sort(function(a, b){ return b._tir - a._tir; });
        var best = prjList[0];
        var items = prjList.map(function(prj){ return { label: prj.name, value: prj._tir, formatted: fmt(prj._tir * 100, 1) + "%" }; });
        var maxTir = Math.max.apply(null, prjList.map(function(pr){ return pr._tir; }));
        var buColors = { "BU1":"#1870A4", "BU3":"#0A6E6E", "BU4":"#6C3B8C", "BU5":"#C77300" };
        var svg = self._copilotBarSvg(items, maxTir, function(item){
          var prj = prjList.filter(function(pr){ return pr.name === item.label; })[0];
          return prj ? (buColors[prj.bu] || "#005BD3") : "#005BD3";
        });
        return "El proyecto con mejor TIR es <b>" + best.name + "</b> con un <b>" + fmt(best._tir * 100, 1) + "%</b>, superando el WACC en " + fmt((best._tir - p.discountRate) * 100, 1) + "pp.<br>" + svg;
      }

      if (q.indexOf("van") !== -1 || q.indexOf("valor actual") !== -1 || q.indexOf("creaci") !== -1) {
        var vanList = [];
        this._projects.forEach(function(prj){ if (prj.enabled !== false) vanList.push(prj); });
        if (!vanList.length) return "No hay proyectos activos.";
        vanList.sort(function(a, b){ return b._van - a._van; });
        var maxVan = Math.max.apply(null, vanList.map(function(pr){ return Math.abs(pr._van || 0); })) || 1;
        var items2 = vanList.map(function(prj){ return { label: prj.name, value: prj._van || 0, formatted: fmt(prj._van || 0, 0) + " k€" }; });
        var svg2 = self._copilotBarSvg(items2, maxVan, function(item){ return item.value >= 0 ? "#107e3e" : "#bb0000"; });
        return "VAN portfolio total: <b>" + fmt(t.totalVan, 0) + " k&#8364;</b> al WACC " + fmt(p.discountRate * 100, 1) + "%. " + (t.totalVan > 0 ? "El portfolio crea valor." : "El portfolio destruye valor.") + "<br>" + svg2;
      }

      if (q.indexOf("ranking") !== -1 || q.indexOf("prioridad") !== -1 || q.indexOf(" pi ") !== -1 || q.indexOf("eva") !== -1) {
        var rows = [];
        this._projects.forEach(function(prj){
          if (prj.enabled === false) return;
          var capex = prj.units * prj.unitCost;
          var pi = capex > 0 ? (prj._van || 0) / capex : 0;
          var eva = ((prj._tir || 0) - p.discountRate) * capex;
          rows.push({ name: prj.name, pi: pi, eva: eva });
        });
        rows.sort(function(a, b){ return b.pi - a.pi; });
        var tbl = '<table style="font-size:11px;border-collapse:collapse;width:100%;margin-top:6px;">'
          + '<tr style="background:#e8f2ff;"><th style="padding:3px 6px;text-align:left;">Proyecto</th><th style="padding:3px 6px;">PI</th><th style="padding:3px 6px;">EVA (k&#8364;)</th><th style="padding:3px 6px;"></th></tr>';
        rows.forEach(function(r){
          var sem = r.pi > 0 ? '<span style="color:#107e3e;">&#9679;</span>' : '<span style="color:#bb0000;">&#9679;</span>';
          tbl += '<tr style="border-top:1px solid #edf0f4;"><td style="padding:3px 6px;">' + r.name + '</td><td style="padding:3px 6px;text-align:center;">' + fmt(r.pi, 2) + '</td><td style="padding:3px 6px;text-align:center;">' + fmt(r.eva, 0) + '</td><td style="padding:3px 6px;text-align:center;">' + sem + '</td></tr>';
        });
        tbl += '</table>';
        return "Ranking de proyectos por PI (VAN / CAPEX):" + tbl;
      }

      if (q.indexOf("payback") !== -1 || q.indexOf("recuperaci") !== -1) {
        var okPs = [], koPs = [];
        this._projects.forEach(function(prj){
          if (prj.enabled !== false) {
            if (prj._payback && prj._payback <= p.paybackTarget) okPs.push(prj.name + " (" + fmt(prj._payback, 1) + "m)");
            else koPs.push(prj.name + " (" + (prj._payback ? fmt(prj._payback, 1) + "m" : "no recupera") + ")");
          }
        });
        return "<b>" + okPs.length + " proyecto(s)</b> cumplen el payback objetivo (" + p.paybackTarget + "m):<br>"
          + (okPs.length ? "<span style='color:#107e3e;'>&#10003; " + okPs.join("<br>&#10003; ") + "</span>" : "<i>ninguno</i>")
          + (koPs.length ? "<br><span style='color:#bb0000;'>&#10007; " + koPs.join("<br>&#10007; ") + "</span>" : "");
      }

      if (q.indexOf("resumen") !== -1 || q.indexOf("ejecutivo") !== -1 || q.indexOf("informe") !== -1) {
        var mixDig = t.digPct || 0;
        var mixFis = 100 - mixDig;
        var cx = 50, cy = 50, r = 36;
        var angle = (mixFis / 100) * 2 * Math.PI;
        var x1 = cx + r * Math.sin(0), y1 = cy - r * Math.cos(0);
        var x2 = cx + r * Math.sin(angle), y2 = cy - r * Math.cos(angle);
        var large = mixFis > 50 ? 1 : 0;
        var donut = '<svg viewBox="0 0 100 100" width="80" height="80" style="float:right;margin-left:8px;" xmlns="http://www.w3.org/2000/svg">'
          + '<circle cx="50" cy="50" r="36" fill="none" stroke="#E5E8EB" stroke-width="14"/>'
          + (mixFis > 0 && mixFis < 100 ? '<path d="M' + x1.toFixed(1) + ',' + y1.toFixed(1) + ' A' + r + ',' + r + ' 0 ' + large + ',1 ' + x2.toFixed(1) + ',' + y2.toFixed(1) + '" fill="none" stroke="#1870A4" stroke-width="14"/>' : '')
          + (mixFis === 0 ? '<circle cx="50" cy="50" r="36" fill="none" stroke="#0A6E6E" stroke-width="14"/>' : '')
          + (mixFis === 100 ? '<circle cx="50" cy="50" r="36" fill="none" stroke="#1870A4" stroke-width="14"/>' : '')
          + '<text x="50" y="47" text-anchor="middle" font-size="10" fill="#1d2d3e" font-family="sans-serif" font-weight="700">' + fmt(mixDig, 0) + '%</text>'
          + '<text x="50" y="58" text-anchor="middle" font-size="7" fill="#5b6b7c" font-family="sans-serif">Digital</text>'
          + '</svg>';
        return donut
          + "<b>Portfolio CAPEX: " + fmt(t.totalCapex, 0) + " k&#8364;</b> ("
          + (t.totalCapex <= p.budgetCap ? "<span style='color:#107e3e;'>dentro del presupuesto</span>" : "<span style='color:#bb0000;'>excede en " + fmt(t.totalCapex - p.budgetCap, 0) + " k&#8364;</span>")
          + ")<br><b>VAN portfolio:</b> " + fmt(t.totalVan, 0) + " k&#8364;<br>"
          + "<b>TIR media ponderada:</b> " + fmt((t.weightedTir || 0) * 100, 1) + "%<br>"
          + "<b>Payback medio:</b> " + fmt(t.weightedPayback || 0, 1) + " meses<br>"
          + "<b>Mix Digital / F&#237;sico:</b> " + mixDig + "% / " + mixFis + "%<div style='clear:both;'></div>";
      }

      if (q.indexOf("capex") !== -1 || q.indexOf("presupuesto") !== -1 || q.indexOf("budget") !== -1) {
        var pct = p.budgetCap > 0 ? (t.totalCapex / p.budgetCap * 100) : 0;
        var barColor = pct > 100 ? "#bb0000" : pct > 85 ? "#ffa726" : "#107e3e";
        var progressSvg = '<svg viewBox="0 0 240 32" width="240" height="32" xmlns="http://www.w3.org/2000/svg" style="display:block;margin-top:6px;">'
          + '<rect x="0" y="10" width="200" height="12" rx="6" fill="#e2e8f0"/>'
          + '<rect x="0" y="10" width="' + Math.min(200, (pct / 100 * 200).toFixed(1)) + '" height="12" rx="6" fill="' + barColor + '"/>'
          + '<text x="205" y="21" font-size="9" fill="#3b4a5c" font-family="sans-serif">' + fmt(pct, 0) + '%</text>'
          + '</svg>';
        return "CAPEX total: <b>" + fmt(t.totalCapex, 0) + " k&#8364;</b> de <b>" + fmt(p.budgetCap, 0) + " k&#8364;</b> aprobados.<br>Mix: " + t.physPct + "% F&#237;sico / " + t.digPct + "% Digital." + progressSvg;
      }

      if (q.indexOf("forecast") !== -1 || q.indexOf("predicci") !== -1 || q.indexOf("algoritmo") !== -1) {
        var algoDesc = {
          "holt_winters": "Holt-Winters: suavizado exponencial triple con tendencia y estacionalidad. Ideal para series con ciclos.",
          "base": "Base lineal: extrapolaci&#243;n lineal simple. Referencia conservadora.",
          "damped": "Damped trend: tendencia amortiguada que converge a largo plazo. M&#225;s prudente que Holt-Winters.",
          "wma": "WMA 3p: media ponderada de los &#250;ltimos 3 periodos. R&#225;pido y reactivo.",
          "arima_seas": "ARIMA seasonal: combina AR, integraci&#243;n y MA con estacionalidad. M&#225;s preciso en datos irregulares.",
          "log_sat": "Log&#237;stico S: modelo de saturaci&#243;n de mercado. Ideal para productos con l&#237;mite de demanda.",
          "exp_aggr": "Exponencial agresivo: crecimiento acelerado. Optimista para mercados en expansi&#243;n.",
          "ensemble": "Ensemble: media ponderada de los 8 algoritmos. Balance entre precisi&#243;n y robustez."
        };
        var desc = algoDesc[this._forecastMethod] || this._forecastMethod;
        return "<b>Algoritmo activo:</b> " + this._forecastMethod + "<br>" + desc + "<br><b>MAPE vs l&#237;nea base:</b> " + (this._forecastMAPE > 0 ? this._forecastMAPE + "%" : "— (ejecuta un recalculo)");
      }

      if (q.indexOf("montecarlo") !== -1 || q.indexOf("monte carlo") !== -1 || q.indexOf("probabilidad") !== -1 || q.indexOf("riesgo") !== -1) {
        if (this._mcP50 !== 0) {
          var gaussSvg = '<svg viewBox="0 0 200 60" width="200" height="60" xmlns="http://www.w3.org/2000/svg" style="display:block;margin-top:6px;">'
            + '<path d="M10,55 Q50,5 100,5 Q150,5 190,55" fill="none" stroke="#94a3b8" stroke-width="1.5"/>'
            + '<line x1="45" y1="10" x2="45" y2="55" stroke="#e53935" stroke-width="1.5" stroke-dasharray="3,2"/>'
            + '<line x1="100" y1="5" x2="100" y2="55" stroke="#005BD3" stroke-width="1.5"/>'
            + '<line x1="155" y1="10" x2="155" y2="55" stroke="#107e3e" stroke-width="1.5" stroke-dasharray="3,2"/>'
            + '<text x="45" y="8" text-anchor="middle" font-size="7" fill="#e53935" font-family="sans-serif">P10</text>'
            + '<text x="100" y="4" text-anchor="middle" font-size="7" fill="#005BD3" font-family="sans-serif">P50</text>'
            + '<text x="155" y="8" text-anchor="middle" font-size="7" fill="#107e3e" font-family="sans-serif">P90</text>'
            + '</svg>';
          return "Monte Carlo (<b>" + this._mcProfile + "</b>): "
            + "<span style='color:#e53935;'>P10=" + fmt(this._mcP10, 0) + " k&#8364;</span> | "
            + "<span style='color:#005BD3;'>P50=" + fmt(this._mcP50, 0) + " k&#8364;</span> | "
            + "<span style='color:#107e3e;'>P90=" + fmt(this._mcP90, 0) + " k&#8364;</span><br>"
            + "P(VAN&gt;0) = <b>" + fmt(this._mcProbPos * 100, 1) + "%</b>. "
            + (this._mcProbPos >= 0.7 ? "Alta probabilidad de &#233;xito." : "Riesgo elevado — considera reducir la exposici&#243;n.")
            + gaussSvg;
        }
        return "Ejecuta primero la simulaci&#243;n Monte Carlo pulsando <b>&#9654; Ejecutar Simulaci&#243;n</b> para ver los resultados de riesgo.";
      }

      if (q.indexOf("gantt") !== -1 || q.indexOf("calendario") !== -1 || q.indexOf("cronograma") !== -1) {
        var active = this._projects.filter(function(prj){ return prj.enabled !== false; });
        if (!active.length) return "No hay proyectos activos para mostrar el calendario.";
        var maxLife = Math.max.apply(null, active.map(function(pr){ return (pr.startMonth || 1) + (pr.usefulLife || 36); }));
        var gW = 240, gLabelW = 80, barAreaW = 160, rowH = 18, padT = 10;
        var gH = active.length * rowH + padT + 10;
        var gParts = ['<svg viewBox="0 0 ' + gW + ' ' + gH + '" width="240" height="' + gH + '" xmlns="http://www.w3.org/2000/svg" style="display:block;margin-top:6px;">'];
        var buColors2 = { "BU1":"#1870A4", "BU3":"#0A6E6E", "BU4":"#6C3B8C", "BU5":"#C77300" };
        active.forEach(function(prj, i) {
          var y = padT + i * rowH;
          var start = prj.startMonth || 1;
          var life = prj.usefulLife || 36;
          var x1g = gLabelW + ((start - 1) / maxLife) * barAreaW;
          var w1g = (life / maxLife) * barAreaW;
          var shortN = prj.name.length > 11 ? prj.name.substring(0, 10) + "…" : prj.name;
          var col = buColors2[prj.bu] || "#1870A4";
          gParts.push('<text x="' + (gLabelW - 4) + '" y="' + (y + 11) + '" text-anchor="end" font-size="8" fill="#3b4a5c" font-family="sans-serif">' + shortN + '</text>');
          gParts.push('<rect x="' + x1g.toFixed(1) + '" y="' + (y + 2) + '" width="' + Math.max(4, w1g.toFixed(1)) + '" height="12" rx="3" fill="' + col + '" opacity="0.7"/>');
        });
        gParts.push('</svg>');
        return "Planificaci&#243;n temporal de proyectos activos:" + gParts.join('');
      }

      return "No tengo ese dato disponible. Prueba: <i>mejor TIR</i>, <i>resumen ejecutivo</i>, <i>ranking VAN</i>, <i>payback objetivo</i>, <i>Monte Carlo</i> o <i>gantt</i>.";
    }

    /* ── Tooltip event handlers ── */
    _attachCfMouseEvents() {
      var self = this;
      var svg = this._shadowRoot.getElementById("cfChart");
      if (!svg) return;
      if (this._cfMoveHandler) svg.removeEventListener("mousemove", this._cfMoveHandler);
      if (this._cfLeaveHandler) svg.removeEventListener("mouseleave", this._cfLeaveHandler);
      var d = this._cfHoverData;
      if (!d) return;
      this._cfMoveHandler = function(e) {
        var rect = svg.getBoundingClientRect();
        var svgX = (e.clientX - rect.left) / rect.width * d.W;
        var svgY = (e.clientY - rect.top) / rect.height * d.H;
        var month = Math.min(d.maxMonths, Math.max(d.startM || 0, Math.round((svgX - d.padL) / d.cW * (d.spanM || d.maxMonths) + (d.startM || 0))));
        var hairline = self._shadowRoot.getElementById("cfHairline");
        var tip = self._shadowRoot.getElementById("cfTip");
        if (!hairline || !tip) return;
        var lineX = d.padL + ((month - (d.startM || 0)) / (d.spanM || d.maxMonths)) * d.cW;
        hairline.setAttribute("x1", lineX.toFixed(1));
        hairline.setAttribute("x2", lineX.toFixed(1));
        hairline.setAttribute("visibility", "visible");
        var monthLabel = month === 0 ? "Inicio" : (month % 12 === 0 ? "Año " + (month/12) : "Mes " + month);
        var tipMonth = self._shadowRoot.getElementById("cfTipMonth");
        if (tipMonth) tipMonth.textContent = monthLabel;
        d.curves.forEach(function(curve, di) {
          var valEl = self._shadowRoot.getElementById("cfTipVal" + di);
          if (!valEl) return;
          var val = month < curve.pts.length ? curve.pts[month] : curve.pts[curve.pts.length - 1];
          var sign = val >= 0 ? "+" : "";
          var shortName = curve.prj.name.length > 20 ? curve.prj.name.substring(0, 18) + "…" : curve.prj.name;
          valEl.textContent = shortName + ": " + sign + fmt(val, 0) + " k€";
        });
        var tipBg = self._shadowRoot.getElementById("cfTipBg");
        var tipW = tipBg ? Number(tipBg.getAttribute("width")) : 160;
        var tipH2 = tipBg ? Number(tipBg.getAttribute("height")) : 60;
        var tipX = lineX + 12;
        var tipY = svgY - tipH2 / 2;
        if (tipX + tipW > d.W - 8) tipX = lineX - tipW - 12;
        if (tipY < 6) tipY = 6;
        if (tipY + tipH2 > d.H - 6) tipY = d.H - tipH2 - 6;
        tip.setAttribute("transform", "translate("+tipX.toFixed(1)+","+tipY.toFixed(1)+")");
        tip.setAttribute("visibility", "visible");
      };
      this._cfLeaveHandler = function() {
        var hairline = self._shadowRoot.getElementById("cfHairline");
        var tip = self._shadowRoot.getElementById("cfTip");
        if (hairline) hairline.setAttribute("visibility", "hidden");
        if (tip) tip.setAttribute("visibility", "hidden");
      };
      svg.addEventListener("mousemove", this._cfMoveHandler);
      svg.addEventListener("mouseleave", this._cfLeaveHandler);
    }

    _initCfSlider() {
      if (this._cfSliderInited) return;
      this._cfSliderInited = true;
      var self = this;
      var totalM = 60;
      var trackEl = self._shadowRoot.getElementById("cfSliderTrack");
      var fillEl  = self._shadowRoot.getElementById("cfSliderFill");
      var leftH   = self._shadowRoot.getElementById("cfHandleLeft");
      var rightH  = self._shadowRoot.getElementById("cfHandleRight");
      var display = self._shadowRoot.getElementById("cfRangeDisplay");
      if (!trackEl) return;

      var startM = self._cfRangeStart || 0;
      var endM   = self._cfRangeEnd > 0 ? self._cfRangeEnd : totalM;

      function posToM(px) {
        var w = trackEl.offsetWidth;
        return Math.round(Math.max(0, Math.min(totalM, (px / w) * totalM)));
      }
      function mToPercent(m) {
        return (m / totalM * 100) + "%";
      }
      function updateVisuals() {
        leftH.style.left   = mToPercent(startM);
        rightH.style.left  = mToPercent(endM);
        fillEl.style.left  = mToPercent(startM);
        fillEl.style.width = mToPercent(endM - startM);
        var labelStart = startM === 0 ? "M1" : "M" + (startM + 1);
        var labelEnd   = "M" + endM;
        if (display) display.textContent = labelStart + " – " + labelEnd;
      }
      updateVisuals();

      /* Active preset highlight */
      self._shadowRoot.querySelectorAll(".cf-preset-btn").forEach(function(btn) {
        var s = parseInt(btn.getAttribute("data-start"), 10);
        var e = parseInt(btn.getAttribute("data-end"),   10);
        var isTodo = e === 0;
        var isActive = isTodo
          ? (self._cfRangeEnd === 0 || self._cfRangeEnd === totalM) && self._cfRangeStart === 0
          : s === self._cfRangeStart && e === self._cfRangeEnd;
        btn.classList.toggle("cf-preset-active", isActive);
      });
      /* Active gran highlight */
      self._shadowRoot.querySelectorAll(".cf-gran-btn").forEach(function(btn) {
        btn.classList.toggle("cf-gran-active", btn.getAttribute("data-gran") === (self._cfGranularity || "M"));
      });

      function makeDrag(isLeft) {
        return function(eDown) {
          eDown.preventDefault();
          var rect = trackEl.getBoundingClientRect();
          function onMove(eMove) {
            var cx = eMove.touches ? eMove.touches[0].clientX : eMove.clientX;
            var px = cx - rect.left;
            var m  = posToM(px);
            if (isLeft) {
              startM = Math.min(m, endM - 1);
            } else {
              endM = Math.max(m, startM + 1);
            }
            updateVisuals();
          }
          function onUp() {
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup",   onUp);
            document.removeEventListener("touchmove", onMove);
            document.removeEventListener("touchend",  onUp);
            self._cfRangeStart = startM;
            self._cfRangeEnd   = endM === totalM ? 0 : endM;
            self._renderCashFlowChart();
          }
          document.addEventListener("mousemove", onMove);
          document.addEventListener("mouseup",   onUp);
          document.addEventListener("touchmove", onMove, {passive: false});
          document.addEventListener("touchend",  onUp);
        };
      }
      leftH.addEventListener("mousedown",  makeDrag(true));
      leftH.addEventListener("touchstart", makeDrag(true), {passive: false});
      rightH.addEventListener("mousedown",  makeDrag(false));
      rightH.addEventListener("touchstart", makeDrag(false), {passive: false});

      /* Presets */
      self._shadowRoot.querySelectorAll(".cf-preset-btn").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var s = parseInt(this.getAttribute("data-start"), 10);
          var e = parseInt(this.getAttribute("data-end"),   10);
          self._cfRangeStart = s;
          self._cfRangeEnd   = e || 0;
          self._renderCashFlowChart();
        });
      });

      /* Granularity */
      self._shadowRoot.querySelectorAll(".cf-gran-btn").forEach(function(btn) {
        btn.addEventListener("click", function() {
          self._cfGranularity = this.getAttribute("data-gran");
          self._renderCashFlowChart();
        });
      });
    }


    _attachCapexMouseEvents(capexData) {
      var self = this;
      var svg = this._shadowRoot.getElementById("capexChart");
      if (!svg) return;
      if (this._capexMoveHandler) svg.removeEventListener("mousemove", this._capexMoveHandler);
      if (this._capexLeaveHandler) svg.removeEventListener("mouseleave", this._capexLeaveHandler);
      var d = capexData;
      this._capexMoveHandler = function(e) {
        var rect = svg.getBoundingClientRect();
        var svgY = (e.clientY - rect.top) / rect.height * d.H;
        var svgX = (e.clientX - rect.left) / rect.width * d.W;
        var idx = Math.floor((svgY - d.topPad) / d.rowH);
        var tip = self._shadowRoot.getElementById("capexTip");
        if (!tip) return;
        if (idx < 0 || idx >= d.projects.length) { tip.setAttribute("visibility","hidden"); return; }
        var prj = d.projects[idx];
        var capex = d.capB[idx];
        var pct = d.totalCapex > 0 ? Math.round(capex / d.totalCapex * 100) : 0;
        var tipName = self._shadowRoot.getElementById("capexTipName");
        var tipVal  = self._shadowRoot.getElementById("capexTipVal");
        var tipPct  = self._shadowRoot.getElementById("capexTipPct");
        var tipDiff = self._shadowRoot.getElementById("capexTipDiff");
        if (tipName) tipName.textContent = prj.name;
        if (tipVal)  tipVal.textContent  = "CAPEX: " + fmt(capex) + " k€";
        if (tipPct)  tipPct.textContent  = pct + "% del portfolio total";
        if (tipDiff && d.hasA) {
          var diff = capex - d.capA[idx];
          var sign = diff >= 0 ? "+" : "";
          tipDiff.textContent = "vs Esc. A: " + sign + fmt(diff) + " k€";
        } else if (tipDiff) {
          tipDiff.textContent = prj.bu + " · " + (prj.buType === "digital" ? "Digital IT" : "Retail Físico");
        }
        var tipBg = self._shadowRoot.getElementById("capexTipBg");
        var tipW = tipBg ? Number(tipBg.getAttribute("width")) : 170;
        var tipH2 = d.hasA ? 56 : 44;
        if (tipBg) tipBg.setAttribute("height", tipH2);
        var tipX = svgX + 14;
        var tipY = svgY - tipH2 / 2;
        if (tipX + tipW > d.W - 8) tipX = svgX - tipW - 14;
        if (tipY < 4) tipY = 4;
        if (tipY + tipH2 > d.H - 4) tipY = d.H - tipH2 - 4;
        tip.setAttribute("transform", "translate("+tipX.toFixed(1)+","+tipY.toFixed(1)+")");
        tip.setAttribute("visibility", "visible");
      };
      this._capexLeaveHandler = function() {
        var tip = self._shadowRoot.getElementById("capexTip");
        if (tip) tip.setAttribute("visibility", "hidden");
      };
      svg.addEventListener("mousemove", this._capexMoveHandler);
      svg.addEventListener("mouseleave", this._capexLeaveHandler);
    }

    _attachPortMouseEvents() {
      var self = this;
      var svg = this._shadowRoot.getElementById("portfolioChart");
      if (!svg) return;
      if (this._portMoveHandler) svg.removeEventListener("mousemove", this._portMoveHandler);
      if (this._portLeaveHandler) svg.removeEventListener("mouseleave", this._portLeaveHandler);
      var d = this._portHoverData;
      if (!d) return;
      this._portMoveHandler = function(e) {
        var rect = svg.getBoundingClientRect();
        var svgX = (e.clientX - rect.left) / rect.width * d.W;
        var svgY = (e.clientY - rect.top) / rect.height * d.H;
        var tip = self._shadowRoot.getElementById("portTip");
        if (!tip) return;
        /* Find nearest bubble within its radius */
        var hit = null;
        for (var bi = 0; bi < d.bubbles.length; bi++) {
          var b = d.bubbles[bi];
          var dist = Math.sqrt((svgX-b.bx)*(svgX-b.bx) + (svgY-b.by)*(svgY-b.by));
          if (dist <= b.r + 4) { hit = b; break; }
        }
        if (!hit) { tip.setAttribute("visibility","hidden"); return; }
        var tipName = self._shadowRoot.getElementById("portTipName");
        var tipVan  = self._shadowRoot.getElementById("portTipVan");
        var tipTir  = self._shadowRoot.getElementById("portTipTir");
        var tipCap  = self._shadowRoot.getElementById("portTipCap");
        var tipBu   = self._shadowRoot.getElementById("portTipBu");
        if (tipName) tipName.textContent = hit.prj.name;
        if (tipVan)  tipVan.textContent  = "VAN: " + (hit.van>=0?"+":"") + fmt(hit.van,0) + " k€";
        if (tipTir)  tipTir.textContent  = "TIR: " + (!isNaN(hit.tir)?fmt(hit.tir*100,1)+"%":"N/D");
        if (tipCap)  tipCap.textContent  = "CAPEX: " + fmt(hit.capex,0) + " k€";
        if (tipBu)   tipBu.textContent   = hit.prj.bu + " · " + hit.prj.buName;
        var tipBg = self._shadowRoot.getElementById("portTipBg");
        var tipW = tipBg ? Number(tipBg.getAttribute("width")) : 168;
        var tipH2 = 68;
        var tipX = hit.bx + hit.r + 8;
        var tipY = hit.by - tipH2 / 2;
        if (tipX + tipW > d.W - 8) tipX = hit.bx - hit.r - tipW - 8;
        if (tipY < 4) tipY = 4;
        if (tipY + tipH2 > d.H - 4) tipY = d.H - tipH2 - 4;
        tip.setAttribute("transform", "translate("+tipX.toFixed(1)+","+tipY.toFixed(1)+")");
        tip.setAttribute("visibility", "visible");
      };
      this._portLeaveHandler = function() {
        var tip = self._shadowRoot.getElementById("portTip");
        if (tip) tip.setAttribute("visibility", "hidden");
      };
      svg.addEventListener("mousemove", this._portMoveHandler);
      svg.addEventListener("mouseleave", this._portLeaveHandler);
    }

    /* ── Auto-optimize to Budget Cap ── */
    _autoOptimize() {
      var cap = this._props.budgetCap || 1500;
      var totalCapex = this._projects.reduce(function(s,p){ return p.enabled !== false ? s + p.units * p.unitCost : s; }, 0);
      if (totalCapex <= cap) return;
      var maxIter = 200;
      while (totalCapex > cap && maxIter-- > 0) {
        var worst = null, worstRatio = Infinity;
        this._projects.forEach(function(prj) {
          if (prj.enabled === false) return;
          if (prj.units <= 0) return;
          var capex = prj.units * prj.unitCost;
          var cfs = this._buildCfs(prj);
          var van = capex > 0 ? calcNPV(cfs, this._props.discountRate) : 0;
          var ratio = capex > 0 ? van / capex : -Infinity;
          if (ratio < worstRatio) { worstRatio = ratio; worst = prj; }
        }, this);
        if (!worst || worst.units <= 0) break;
        worst.units = Math.max(0, worst.units - 1);
        totalCapex = this._projects.reduce(function(s,p){ return s + p.units * p.unitCost; }, 0);
      }
      this._render();
      this._dispatchSacEvent("onChange");
      this._showToast("Portfolio optimizado al Budget Cap (" + cap + " k€)");
    }

    /* ── Save scenario ── */
    _saveScenario(name) {
      var commentInp = this._shadowRoot.getElementById("scenCommentInput");
      var comment = commentInp ? (commentInp.value || "").trim() : "";
      var inp = this._shadowRoot.getElementById("scenNameInput");
      var saveBtn = this._shadowRoot.getElementById("btnSaveScen");
      var banner  = this._shadowRoot.getElementById("scenEditBanner");

      /* ── Edit mode: overwrite existing scenario ── */
      if (this._editingScenIdx >= 0 && this._scenarios[this._editingScenIdx]) {
        var s = this._scenarios[this._editingScenIdx];
        s.name    = name || s.name;
        s.comment = comment;
        s.projects = JSON.parse(JSON.stringify(this._projects));
        s.params   = Object.assign({}, this._props);
        s.savedAt  = new Date().toLocaleTimeString("es-ES");
        this._editingScenIdx = -1;
        if (saveBtn) saveBtn.textContent = "📌 Guardar";
        if (banner)  { banner.textContent = ""; banner.style.display = "none"; }
        if (inp)     inp.value = "";
        if (commentInp) commentInp.value = "";
        this._shadowRoot.getElementById("scenarioPanel").style.display = "";
        this._renderScenarioComparison();
        this._renderChart();
        this._renderCashFlowChart();
        this._recalculate();
        this._showToast("Escenario \"" + s.name + "\" actualizado");
        return;
      }

      /* ── Create mode ── */
      if (this._scenarios.length >= 8) { this._showToast("Máximo 8 escenarios guardados — elimina uno para continuar"); return; }
      var color = SLOT_COLORS[this._scenarios.length % SLOT_COLORS.length];
      this._scenarios.push({ name: name, color: color, active: true, comment: comment, isBaseline: false, projects: JSON.parse(JSON.stringify(this._projects)), params: Object.assign({}, this._props), savedAt: new Date().toLocaleTimeString("es-ES") });
      if (inp) inp.value = "";
      if (commentInp) commentInp.value = "";
      this._shadowRoot.getElementById("scenarioPanel").style.display = "";
      this._renderScenarioComparison();
      this._renderChart();
      this._renderCashFlowChart();
      this._recalculate();
      this._showToast("Escenario \"" + name + "\" guardado — modifica sliders para comparar");
    }

    _renderScenarioCards() {
      var self = this;
      var container = self._shadowRoot.getElementById("scenarioSection");
      if (!container) return;

      if (!self._scenarios.length) {
        container.innerHTML = '<p style="color:#94a3b8;font-size:11px;text-align:center;padding:12px 0;">No hay escenarios guardados. Pulsa \u{1F4CC} Guardar para crear el primero.</p>';
        return;
      }

      var baselineIdx = -1;
      self._scenarios.forEach(function(sc, bi) { if (sc.isBaseline) baselineIdx = bi; });

      var cards = self._scenarios.map(function(s, i) {
        var totalCapex = 0, totalVan = 0, avgPayback = 0, pbCount = 0;
        s.projects.forEach(function(p) {
          if (p.enabled === false) return;
          totalCapex += (p.units || 1) * (p.unitCost || 100);
          totalVan   += p._van || 0;
          if (p._payback > 0) { avgPayback += p._payback; pbCount++; }
        });
        if (pbCount) avgPayback = Math.round(avgPayback / pbCount);

        var vanSign  = totalVan >= 0 ? "+" : "";
        var vanColor = totalVan >= 0 ? "#16a34a" : "#dc2626";
        var pbColor  = (avgPayback > 0 && avgPayback <= (self._props.paybackTarget || 18)) ? "#16a34a" : "#dc2626";

        var deltaHtml = "";
        if (baselineIdx >= 0 && baselineIdx !== i) {
          var base = self._scenarios[baselineIdx];
          var baseVan = 0;
          base.projects.forEach(function(p) {
            if (p.enabled === false) return;
            baseVan += p._van || 0;
          });
          var dVan = totalVan - baseVan;
          var dSign = dVan >= 0 ? "+" : "";
          var dColor = dVan >= 0 ? "#16a34a" : "#dc2626";
          deltaHtml = '<div class="scen-kpi-cell"><span class="scen-kpi-lbl">Δ vs Base</span><span class="scen-kpi-num scen-delta" style="color:'+dColor+'">'+dSign+Math.round(dVan)+'k</span></div>';
        }

        var isActive   = s.active !== false;
        var isBaseline = !!s.isBaseline;
        var isEditing  = self._editingScenIdx === i;

        return '<div class="scen-card'+(isEditing?" scen-card-editing":"")+'" data-scen-idx="'+i+'">'
          + '<div class="scen-card-top">'
          +   '<span class="scen-card-dot" style="background:'+s.color+'"></span>'
          +   '<span class="scen-card-name">'+(isBaseline?'<span class="scen-baseline-badge">BASE</span> ':'')+s.name+'</span>'
          +   '<div class="scen-card-actions">'
          +     (isBaseline ? '<button class="scen-act-btn scen-btn-base scen-btn-unbase" data-idx="'+i+'" title="Quitar como Baseline">★ Base</button>' : '<button class="scen-act-btn scen-btn-base" data-idx="'+i+'" title="Marcar como Baseline">Base</button>')
          +     '<button class="scen-act-btn scen-btn-clone" data-idx="'+i+'" title="Duplicar escenario">⧉</button>'
          +     '<button class="scen-act-btn scen-btn-load" data-idx="'+i+'" title="Cargar parámetros en la simulación">Cargar</button>'
          +     '<button class="scen-act-btn scen-vis-btn'+(isActive?'':' inactive')+'" data-idx="'+i+'" title="Mostrar/ocultar en CF">\u{1F441}</button>'
          +     '<button class="scen-act-btn scen-del-btn" data-idx="'+i+'">✕</button>'
          +   '</div>'
          + '</div>'
          + '<div class="scen-card-kpis">'
          +   '<div class="scen-kpi-cell"><span class="scen-kpi-lbl">CAPEX</span><span class="scen-kpi-num">'+Math.round(totalCapex)+'k</span></div>'
          +   '<div class="scen-kpi-cell"><span class="scen-kpi-lbl">VAN</span><span class="scen-kpi-num" style="color:'+vanColor+'">'+vanSign+Math.round(totalVan)+'k</span></div>'
          +   '<div class="scen-kpi-cell"><span class="scen-kpi-lbl">Payback</span><span class="scen-kpi-num" style="color:'+pbColor+'">'+(avgPayback?'M'+avgPayback:'—')+'</span></div>'
          +   (deltaHtml || '<div class="scen-kpi-cell"><span class="scen-kpi-lbl">Proyectos</span><span class="scen-kpi-num">'+s.projects.filter(function(p){return p.enabled!==false;}).length+'</span></div>')
          + '</div>'
          + (s.comment ? '<div class="scen-card-comment">'+s.comment+'</div>' : '')
          + '<div class="scen-card-meta">Guardado '+s.savedAt+'</div>'
          + '</div>';
      }).join("");

      container.innerHTML = cards;

      container.querySelectorAll(".scen-vis-btn").forEach(function(btn) {
        btn.addEventListener("click", function(e) {
          e.stopPropagation();
          var idx = parseInt(this.getAttribute("data-idx"), 10);
          if (self._scenarios[idx]) {
            self._scenarios[idx].active = !self._scenarios[idx].active;
            self._renderScenarioCards();
            self._renderCashFlowChart();
            self._renderScenarioKpiChart();
          }
        });
      });

      container.querySelectorAll(".scen-del-btn").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var idx = parseInt(this.getAttribute("data-idx"), 10);
          self._scenarios.splice(idx, 1);
          if (self._editingScenIdx === idx) {
            self._editingScenIdx = -1;
            var saveBtn = self._shadowRoot.getElementById("btnSaveScen");
            if (saveBtn) saveBtn.textContent = "\u{1F4CC} Guardar";
            var banner = self._shadowRoot.getElementById("scenEditBanner");
            if (banner) { banner.style.display = "none"; banner.textContent = ""; }
          }
          if (!self._scenarios.length) {
            self._shadowRoot.getElementById("scenarioPanel").style.display = "none";
          }
          self._renderScenarioCards();
          self._renderScenarioComparison();
          self._renderCashFlowChart();
          self._renderScenarioKpiChart();
        });
      });

      container.querySelectorAll(".scen-btn-load").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var idx = parseInt(this.getAttribute("data-idx"), 10);
          self._loadScenarioForEdit(idx);
        });
      });

      container.querySelectorAll(".scen-btn-base, .scen-btn-unbase").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var idx = parseInt(this.getAttribute("data-idx"), 10);
          var wasBase = self._scenarios[idx].isBaseline;
          self._scenarios.forEach(function(sc) { sc.isBaseline = false; });
          if (!wasBase) self._scenarios[idx].isBaseline = true;
          self._renderScenarioCards();
        });
      });

      container.querySelectorAll(".scen-btn-clone").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var idx = parseInt(this.getAttribute("data-idx"), 10);
          if (self._scenarios.length >= 8) {
            self._showToast("Máximo 8 escenarios — elimina uno para duplicar");
            return;
          }
          var orig  = self._scenarios[idx];
          var clone = JSON.parse(JSON.stringify(orig));
          clone.name       = orig.name + " (copia)";
          clone.isBaseline = false;
          clone.savedAt    = new Date().toLocaleTimeString("es-ES");
          clone.color      = SLOT_COLORS[self._scenarios.length % SLOT_COLORS.length];
          self._scenarios.push(clone);
          self._renderScenarioCards();
          self._renderScenarioComparison();
          self._renderCashFlowChart();
        });
      });
    }

    _renderScenarioComparison() {
      var self = this;
      self._renderScenarioCards();
      if (!this._scenarios.length) return;
      var simTotals = this._calcTotals(this._projects, this._props);

      /* Show all scenarios in header (with 👁 toggle), but only active ones in data columns */
      var allColData   = this._scenarios.map(function(s,i){ return { label:s.name, color:s.color, active:s.active, comment:s.comment||"", idx:i, totals:self._calcTotals(s.projects, s.params) }; });
      var colData      = allColData.filter(function(c){ return c.active !== false; });

      var rows = [
        { key:"totalCapex",     label:"CAPEX Total (k€)",    d:0, pos:false },
        { key:"totalAmort",     label:"Amort. Mensual (k€)", d:2, pos:false },
        { key:"totalTtv",       label:"TTV Anual Est. (k€)", d:0, pos:true  },
        { key:"totalNetMargin", label:"Margen Neto (k€)",    d:0, pos:true  },
        { key:"weightedPayback",label:"Payback Medio (m)",         d:1, pos:false },
        { key:"totalVan",       label:"VAN Total (k€)",      d:0, pos:true  },
        { key:"tirPct",         label:"TIR Media (%)",             d:1, pos:true,  pct:true }
      ];
      allColData.forEach(function(c){ c.totals.tirPct = isNaN(c.totals.weightedTir)?null:c.totals.weightedTir*100; });
      simTotals.tirPct = isNaN(simTotals.weightedTir)?null:simTotals.weightedTir*100;

      /* Header: one <th> per scenario (all, including hidden) */
      var th = '<th>Métrica</th>' + allColData.map(function(c){
        var eyeClass = "scen-vis-btn" + (c.active === false ? " inactive" : "");
        var eyeTitle = c.active === false ? "Mostrar escenario" : "Ocultar escenario";
        return '<th style="color:'+c.color+';">'
          + '<button class="scen-vis-btn '+eyeClass+'" data-idx="'+c.idx+'" title="'+eyeTitle+'">👁</button> '
          + '<button class="scen-edit-btn" data-idx="'+c.idx+'" title="Cargar escenario para editar">&#9998;</button> '
          + c.label
          + ' <button class="scen-del-btn" data-idx="'+c.idx+'" title="Eliminar escenario">✕</button>'
          + (c.comment ? '<div style="font-size:9px;font-style:italic;color:#8899aa;font-weight:400;margin-top:1px;">'+c.comment+'</div>' : '')
          + '</th>';
      }).join("") + '<th>Sim. Actual</th>';

      /* Data rows: all scenarios (inactive ones show dimmed placeholder) */
      var tbody = rows.map(function(row){
        var cells = allColData.map(function(c){
          if (c.active === false) {
            return '<td style="color:#ccd4db;font-style:italic;text-align:center;">oculto</td>';
          }
          var v=c.totals[row.key]; return '<td style="color:#5b6b7c;">'+(v==null?"—":fmt(Math.abs(v),row.d)+(row.pct?"%":""))+'</td>';
        }).join("");
        var sv=simTotals[row.key];
        /* Use first active scenario as reference for deltas */
        var firstActive = allColData.filter(function(c){ return c.active !== false; })[0];
        var simCell='<td style="font-weight:700;color:#0a2e5c;">'+(sv==null?"—":fmt(Math.abs(sv),row.d)+(row.pct?"%":""))+'</td>';
        if (firstActive) {
          var refV=firstActive.totals[row.key];
          if (sv!=null&&refV!=null&&sv!==refV) {
            var diff=sv-refV, better=row.pos?diff>0:diff<0;
            simCell='<td class="'+(better?"delta-pos":"delta-neg")+'">'+(diff>0?"+":"")+fmt(diff,row.d)+(row.pct?"%":"")+" "+(better?"▲":"▼")+'</td>';
          }
        }
        return '<tr><td class="metric-label">'+row.label+'</td>'+cells+simCell+'</tr>';
      }).join("");

      this._shadowRoot.getElementById("scenarioTableContainer").innerHTML = '<table class="scenario-table"><thead><tr>'+th+'</tr></thead><tbody>'+tbody+'</tbody></table>';
      this._shadowRoot.getElementById("scenarioHeader").textContent = "Comparativa: " + this._scenarios.map(function(s){return s.name;}).join(", ") + " vs Simulación actual";

      var tableEl = self._shadowRoot.getElementById("scenarioTableContainer");
      tableEl.querySelectorAll(".scen-del-btn").forEach(function(btn){
        btn.addEventListener("click", function(e){
          e.stopPropagation();
          var idx = parseInt(btn.getAttribute("data-idx"), 10);
          self._scenarios.splice(idx, 1);
          self._recalculate();
        });
      });

      tableEl.querySelectorAll(".scen-edit-btn").forEach(function(btn){
        btn.addEventListener("click", function(e){
          e.stopPropagation();
          var idx = parseInt(btn.getAttribute("data-idx"), 10);
          self._loadScenarioForEdit(idx);
        });
      });

      self._renderScenarioKpiChart();
    }

    _loadScenarioForEdit(idx) {
      var s = this._scenarios[idx];
      if (!s) return;
      this._editingScenIdx = idx;
      this._projects = JSON.parse(JSON.stringify(s.projects));
      this._props = Object.assign({}, s.params);
      var nameInp = this._shadowRoot.getElementById("scenNameInput");
      if (nameInp) nameInp.value = s.name;
      var commentInp = this._shadowRoot.getElementById("scenCommentInput");
      if (commentInp) commentInp.value = s.comment || "";
      var banner = this._shadowRoot.getElementById("scenEditBanner");
      if (banner) { banner.textContent = "✏ Editando: " + s.name + " — modifica los parámetros y pulsa Actualizar"; banner.style.display = ""; }
      var saveBtn = this._shadowRoot.getElementById("btnSaveScen");
      if (saveBtn) saveBtn.textContent = "✔ Actualizar";
      this._recalculate();
      this._showToast("Escenario \"" + s.name + "\" cargado — ajusta los parámetros y pulsa Actualizar");
    }

    _renderScenarioKpiChart() {
      var self = this;
      var container = this._shadowRoot.getElementById("scenKpiChartSection");
      var svg = this._shadowRoot.getElementById("scenKpiChart");
      if (!svg || !container) return;
      var activeScens = this._scenarios.filter(function(s){ return s.active !== false; });
      if (activeScens.length === 0) { container.style.display = "none"; return; }
      container.style.display = "";

      var simTotals = this._calcTotals(this._projects, this._props);
      var kpis = [
        { key:"totalCapex",      label:"CAPEX Total",   unit:"k€",  pos:false },
        { key:"totalVan",        label:"VAN Total",     unit:"k€",  pos:true  },
        { key:"weightedPayback", label:"Payback Medio", unit:"m",        pos:false },
        { key:"tirPct",          label:"TIR Media",     unit:"%",        pos:true  }
      ];

      var allSeries = activeScens.map(function(s){
        var t = self._calcTotals(s.projects, s.params);
        t.tirPct = isNaN(t.weightedTir) ? 0 : t.weightedTir * 100;
        return { name: s.name.substring(0,12), color: s.color, totals: t };
      });
      simTotals.tirPct = isNaN(simTotals.weightedTir) ? 0 : simTotals.weightedTir * 100;
      allSeries.push({ name: "Simulación", color: self._tc("#0a2e5c","#93c5fd"), totals: simTotals });

      var W=700, H=200, nKpis=kpis.length, groupW=W/nKpis, padB=40, padT=16;
      var barArea=H-padT-padB, nSeries=allSeries.length;
      var barW=Math.min(28, (groupW*0.7)/nSeries), barGap=3;
      var defs=[], out=[];

      kpis.forEach(function(kpi, ki){
        var vals = allSeries.map(function(s){ return s.totals[kpi.key] || 0; });
        var maxV = Math.max.apply(null, vals.map(Math.abs).concat([1]));
        var gx = ki * groupW;
        out.push('<text x="'+(gx+groupW/2).toFixed(1)+'" y="'+(H-padB+14)+'" text-anchor="middle" font-size="10.5" font-weight="600" fill="'+self._tc("#3d4f61","#94a3b8")+'" font-family="\'72\',sans-serif">'+kpi.label+'</text>');
        out.push('<text x="'+(gx+groupW/2).toFixed(1)+'" y="'+(H-padB+25)+'" text-anchor="middle" font-size="9" fill="'+self._tc("#94a3b8","#64748b")+'" font-family="\'72\',sans-serif">'+kpi.unit+'</text>');
        var baseY = padT + barArea;
        out.push('<line x1="'+(gx+8)+'" y1="'+baseY+'" x2="'+(gx+groupW-8)+'" y2="'+baseY+'" stroke="'+self._tc("#e2e8f0","#334155")+'" stroke-width="0.75"/>');
        var totalBarsW = nSeries*barW + (nSeries-1)*barGap;
        var startX = gx + (groupW - totalBarsW)/2;
        allSeries.forEach(function(series, si){
          var v = series.totals[kpi.key] || 0;
          var bh = Math.max(2, (Math.abs(v)/maxV)*(barArea-10));
          var by = baseY - bh, bx = startX + si*(barW+barGap), col = series.color;
          var gradId = "scenKpiGrad_"+ki+"_"+si;
          defs.push('<linearGradient id="'+gradId+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="'+col+'" stop-opacity="0.9"/><stop offset="100%" stop-color="'+col+'" stop-opacity="0.65"/></linearGradient>');
          out.push('<rect x="'+bx.toFixed(1)+'" y="'+by.toFixed(1)+'" width="'+barW+'" height="'+bh.toFixed(1)+'" rx="3" fill="url(#'+gradId+')"/>');
          out.push('<rect x="'+(bx+1).toFixed(1)+'" y="'+(by+1).toFixed(1)+'" width="'+(barW-2)+'" height="'+(bh/3).toFixed(1)+'" rx="2" fill="white" opacity="0.18"/>');
          var vStr = Math.abs(v)>=1000 ? (v/1000).toFixed(1)+"M" : (v<0?"-":"")+""+Math.abs(Math.round(v));
          out.push('<text x="'+(bx+barW/2).toFixed(1)+'" y="'+(by-3).toFixed(1)+'" text-anchor="middle" font-size="8.5" fill="'+col+'" font-weight="600" font-family="\'72\',sans-serif">'+vStr+'</text>');
        });
      });

      var legY=H-6, legX=10;
      allSeries.forEach(function(series){
        out.push('<rect x="'+legX+'" y="'+(legY-7)+'" width="10" height="7" rx="2" fill="'+series.color+'" opacity="0.85"/>');
        out.push('<text x="'+(legX+13)+'" y="'+legY+'" font-size="9" fill="'+self._tc("#555","#94a3b8")+'" font-family="\'72\',sans-serif">'+series.name+'</text>');
        legX += series.name.length * 6 + 24;
      });

      svg.setAttribute("viewBox","0 0 "+W+" "+H);
      svg.innerHTML = '<defs>'+defs.join("")+'</defs>'+out.join("");
    }

    _calcTotals(projects, params) {
      var self = this;
      var p = params || this._props;
      var totalCapex = 0, totalAmort = 0, totalTtv = 0, totalVan = 0, wN = 0, wD = 0;
      var pbSum = 0, pbCount = 0;
      projects.forEach(function(prj) {
        if (prj.enabled === false) return;
        var capex = prj.units * prj.unitCost;
        var amort = prj.usefulLife > 0 ? capex / prj.usefulLife : 0;
        var ttv = prj.units * prj.ttvPerUnit;
        var cfs = self._buildCfs(prj, p);
        var van = calcNPV(cfs, p.discountRate || 0.08);
        var tir = (cfs.length > 1 && cfs[1] > 0) ? calcIRR(cfs) : NaN;
        var pb = self._calcPaybackMonths(prj, p);
        totalCapex += capex; totalAmort += amort; totalTtv += ttv; totalVan += van;
        if (!isNaN(tir) && capex > 0) { wN += tir * capex; wD += capex; }
        if (pb > 0 && pb < 999) { pbSum += pb; pbCount++; }
      });
      var nm = totalTtv * (1 - (p.riskFactor || 0)) * (p.netMarginRate || 0.12);
      var totalOpexAnn = totalCapex * (p.opexRate || 0);
      var nmNet = nm - totalOpexAnn;
      return { totalCapex: totalCapex, totalAmort: totalAmort, totalTtv: totalTtv, totalNetMargin: nmNet, totalVan: totalVan, weightedTir: wD > 0 ? wN / wD : NaN, weightedPayback: pbCount > 0 ? pbSum / pbCount : 0 };
    }

    _exportToCSV() {
      var self=this, now=new Date().toLocaleDateString("es-ES"), t=this._totals;
      var lines=['"VECI CAPEX Investment Simulator v'+VERSION+' · Exportado: '+now+'"','""','"Proyecto","BU","Unidades","Coste Unit (k€)","CAPEX (k€)","Amort. Mensual (k€)","TTV Anual (k€)","OPEX Inducido/año (k€)","Payback (m)","VAN (k€)","TIR (%)"'];
      this._projects.forEach(function(prj){
        var c=prj.units*prj.unitCost, am=(prj.usefulLife>0?c/prj.usefulLife:0).toFixed(2);
        var cfs=self._buildCfs(prj), year1CF=cfs.length>1?cfs[1]:0;
        var pb=c>0?self._calcPaybackMonths(prj).toFixed(1):"—", van=c>0?calcNPV(cfs,self._props.discountRate).toFixed(0):"—";
        var tir=(c>0&&year1CF>0)?(calcIRR(cfs)*100).toFixed(1)+"%":"—";
        var opex=(c*self._props.opexRate).toFixed(0);
        lines.push('"'+prj.name+'","'+prj.bu+' '+prj.buName+'","'+prj.units+'","'+prj.unitCost+'","'+c+'","'+am+'","'+(prj.units*prj.ttvPerUnit)+'","'+opex+'","'+pb+'","'+van+'","'+tir+'"');
      });
      lines.push('""','"KPI","Simulación actual"',
        '"CAPEX Total (k€)","'+t.totalCapex+'"','"VAN Total (k€)","'+(t.totalVan||0).toFixed(0)+'"',
        '"TIR Media (%)","'+(!isNaN(t.weightedTir)?(t.weightedTir*100).toFixed(1)+"%":"—")+'"',
        '"Payback Medio (m)","'+(t.weightedPayback||0).toFixed(1)+'"',
        '"TCO Anual (k€)","'+(t.tcoAnn||0).toFixed(0)+'"',
        '"Mix Físico (%)","'+(t.physPct||0)+'"');
      lines.push('""','"Parámetros","Valor"',
        '"WACC (%)","'+(this._props.discountRate*100).toFixed(1)+'"',
        '"Payback Objetivo (m)","'+this._props.paybackTarget+'"',
        '"Margen Neto/TTV (%)","'+(this._props.netMarginRate*100).toFixed(0)+'"',
        '"Budget Cap (k€)","'+this._props.budgetCap+'"',
        '"Crec. TTV (%/año)","'+(this._props.growthRate*100).toFixed(1)+'"',
        '"Factor Riesgo (%)","'+(this._props.riskFactor*100).toFixed(0)+'"',
        '"OPEX Recurrente (%)","'+(this._props.opexRate*100).toFixed(0)+'"',
        '"Rampa Maduración (m)","'+this._props.rampUpMonths+'"');
      var blob=new Blob(["\uFEFF"+lines.join("\n")],{type:"text/csv;charset=utf-8;"});
      var url=URL.createObjectURL(blob), a=document.createElement("a");
      a.href=url; a.download="VECI_CAPEX_"+new Date().toISOString().slice(0,10)+".csv";
      document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
      this._showToast("CSV exportado correctamente");
    }

    _animateKpi(elId, toVal, formatter) {
      var el = this._shadowRoot.getElementById(elId);
      if (!el) return;
      var fromVal = this._prevKpis[elId] !== undefined ? this._prevKpis[elId] : toVal;
      this._prevKpis[elId] = toVal;
      if (toVal === null || toVal === fromVal) { el.textContent = formatter(toVal); return; }
      var start = null, dur = 320;
      var raf = window.requestAnimationFrame || function(cb){ setTimeout(cb,16); };
      el.classList.remove("kpi-anim");
      void el.offsetWidth;
      el.classList.add("kpi-anim");
      function step(ts) {
        if (!start) start = ts;
        var prog = Math.min((ts-start)/dur, 1);
        var ease = 1-Math.pow(1-prog,3);
        el.textContent = formatter(fromVal + (toVal-fromVal)*ease);
        if (prog < 1) raf(step); else el.textContent = formatter(toVal);
      }
      raf(step);
    }

    _showToast(msg) {
      var t=this._shadowRoot.getElementById("toastMsg");
      t.textContent=msg; t.classList.add("show");
      setTimeout(function(){ t.classList.remove("show"); }, 2800);
    }
    _dispatchSacEvent(eventName) {
      var detail = { projectId: this._lastChangedProjectId };
      if (eventName === "onChange") {
        var totalCapex = 0, totalVan = 0, tirSum = 0, tirCount = 0, pbSum = 0, pbCount = 0;
        var self = this;
        this._projects.forEach(function(prj) {
          if (prj.enabled === false) return;
          totalCapex += prj.units * prj.unitCost;
          var cfs = self._buildCfs(prj, self._props);
          totalVan += calcNPV(cfs, self._props.discountRate || 0.08);
          if (prj._tir && isFinite(prj._tir)) { tirSum += prj._tir; tirCount++; }
          if (prj._payback && prj._payback < 999) { pbSum += prj._payback; pbCount++; }
        });
        detail.totalCapex = Math.round(totalCapex);
        detail.totalVan = Math.round(totalVan);
        detail.weightedTir = tirCount > 0 ? Math.round(tirSum / tirCount * 10000) / 10000 : 0;
        detail.avgPayback = pbCount > 0 ? Math.round(pbSum / pbCount * 10) / 10 : 0;
      }
      this.dispatchEvent(new CustomEvent(eventName, { detail: detail }));
    }

    /* ── SAC Scripting methods ── */
    getLastChangedProjectId() { return this._lastChangedProjectId; }
    getProjectUnits(id)      { var p=this._projects.find(function(x){return x.id===id;}); return p?p.units:0; }
    getProjectUnitCost(id)   { var p=this._projects.find(function(x){return x.id===id;}); return p?p.unitCost:0; }
    getTotalCapex()          { return this._projects.reduce(function(a,p){ return p.enabled !== false ? a+p.units*p.unitCost : a; },0); }
    getProjectVAN(id) {
      var p=this._projects.find(function(x){return x.id===id;}); if(!p||p.units*p.unitCost===0) return 0;
      return calcNPV(this._buildCfs(p), this._props.discountRate);
    }
    getProjectTIR(id) {
      var p=this._projects.find(function(x){return x.id===id;}); if(!p) return 0;
      var cfs=this._buildCfs(p); if(cfs[0]>=0||cfs.length<2||cfs[1]<=0) return 0;
      var tir=calcIRR(cfs); return isNaN(tir)?0:tir;
    }
    getScenarioCapex(slotIdx) { var s=this._scenarios[slotIdx||0]; return s?s.projects.reduce(function(a,p){return a+p.units*p.unitCost;},0):0; }
    getScenarioName(slotIdx) { var s=this._scenarios[slotIdx||0]; return s?s.name:""; }
    getScenarioACapex() { return this.getScenarioCapex(0); }
    getScenarioBCapex() { return this.getScenarioCapex(1); }
    getScenarioCCapex() { return this.getScenarioCapex(2); }
    getTotalVAN()       { return this._totals?this._totals.totalVan||0:0; }
    getWeightedTIR()    { return (this._totals&&!isNaN(this._totals.weightedTir))?this._totals.weightedTir:0; }

    /* ── v2.7.0 SAC methods ── */
    _findProject(id) { return this._projects.find(function(x){ return x.id===id; }); }
    getProjectPayback(id) { var p=this._findProject(id); if(!p||p.enabled===false)return 0; return this._calcPaybackMonths(p); }
    getProjectOpex(id) { var p=this._findProject(id); if(!p)return 0; return p.units*p.unitCost*(this._props.opexRate||0); }
    getTotalTCO() { var self=this,tot=0; this._projects.forEach(function(p){ if(p.enabled===false)return; var c=p.units*p.unitCost; var amortAnn=c/(p.usefulLife/12||1); var opexAnn=c*(self._props.opexRate||0); tot+=amortAnn+opexAnn; }); return tot; }
    getPortfolioMixDigital() { var total=0,digital=0; this._projects.forEach(function(p){ if(p.enabled===false)return; var c=p.units*p.unitCost; total+=c; if(p.buType==="digital")digital+=c; }); return total>0?Math.round(digital/total*100):0; }
    getForecastMethod() { return this._forecastMethod||"holt_winters"; }
    setForecastMethod(method) { var valid=["holt_winters","base","damped","wma","arima_seas","log_sat","exp_aggr","ensemble"]; if(valid.indexOf(method)===-1)return; this._forecastMethod=method; this._calcForecastMAPE(); this._recalculate(); var sel=this._shadowRoot.getElementById("forecastSelect"); if(sel)sel.value=method; }
    getForecastMAPE() { return this._forecastMAPE||0; }
    setBudgetCap(budgetCap) { this._props.budgetCap=Number(budgetCap)||1500; var el=this._shadowRoot.getElementById("budgetCapInput"); if(el)el.value=this._props.budgetCap; var el2=this._shadowRoot.getElementById("capLimitInline"); if(el2)el2.value=this._props.budgetCap; this._recalculate(); }
    runAutoOptimize() { this._autoOptimize(); }
    setTheme(theme) { this._applyTheme(theme); }
    askAiCopilot(promptText) {
      var popup = this._shadowRoot.getElementById("copilotPopup");
      if (popup) popup.style.display = "flex";
      var input = this._shadowRoot.getElementById("copilotInput");
      if (input) { input.value = promptText || ""; }
      if (promptText) this._copilotHandleInput();
    }
    runMonteCarlo(iterations, profile) {
      if(profile){var valid2=["pesimista","base","optimista"]; if(valid2.indexOf(profile)!==-1)this._mcProfile=profile; }
      if(iterations){ var el3=this._shadowRoot.getElementById("mcIterInput"); if(el3)el3.value=Math.min(10000,Math.max(100,Number(iterations)||1000)); }
      this._runMonteCarlo();
    }
    getMonteCarloP10()          { return this._mcP10||0; }
    getMonteCarloP50()          { return this._mcP50||0; }
    getMonteCarloP90()          { return this._mcP90||0; }
    getMonteCarloProbPositive() { return this._mcProbPos||0; }
    getMonteCarloProbPayback()  { return this._mcProbPayback||0; }
    getPnlBridgeJson() {
      var bridge = [];
      var self = this;
      var totalCapex = 0, totalRevenue = 0, totalCosts = 0, totalVan = 0;
      this._projects.forEach(function(prj) {
        if (prj.enabled === false) return;
        var cfs = self._buildCfs(prj, self._props);
        var npv = calcNPV(cfs, self._props.discountRate || 0.08);
        var capexVal = (prj.units || 1) * (prj.unitCost || 0);
        var ttv = prj.ttvPerUnit || 0;
        var life = prj.usefulLife || 36;
        var nmr = self._props.netMarginRate || 0.12;
        var rev = (prj.units || 1) * ttv;
        var costs = capexVal + rev * (1 - nmr);
        totalCapex += capexVal;
        totalRevenue += rev;
        totalCosts += costs;
        totalVan += npv;
        bridge.push({
          id: prj.id,
          name: prj.name,
          bu: prj.bu||"",
          capex: Math.round(capexVal),
          revenue: Math.round(rev),
          costs: Math.round(costs),
          van: Math.round(npv),
          tir: prj._tir ? Math.round(prj._tir*10000)/10000 : 0,
          payback: prj._payback||0
        });
      });
      return JSON.stringify({
        summary: {
          totalCapex: Math.round(totalCapex),
          totalRevenue: Math.round(totalRevenue),
          totalCosts: Math.round(totalCosts),
          totalVan: Math.round(totalVan),
          projectCount: bridge.length
        },
        projects: bridge
      });
    }
    getRecommendedForecastMethod() { return this._recommendedForecastMethod||""; }

    /* ── SAC property accessors (required for Builder panel to read/write props) ── */
    get budgetCap()         { return this._props.budgetCap; }
    set budgetCap(v)        { this.setBudgetCap(v); }
    get netMarginRate()     { return this._props.netMarginRate; }
    set netMarginRate(v)    { this._props.netMarginRate = Number(v)||0.12; this._recalculate(); }
    get discountRate()      { return this._props.discountRate; }
    set discountRate(v)     { this._props.discountRate = Number(v)||0.08; this._recalculate(); }
    get paybackTarget()     { return this._props.paybackTarget; }
    set paybackTarget(v)    { this._props.paybackTarget = Number(v)||18; this._recalculate(); }
    get growthRate()        { return this._props.growthRate; }
    set growthRate(v)       { this._props.growthRate = Number(v)||0; this._recalculate(); }
    get riskFactor()        { return this._props.riskFactor; }
    set riskFactor(v)       { this._props.riskFactor = Number(v)||0; this._recalculate(); }
    get opexRate()          { return this._props.opexRate; }
    set opexRate(v)         { this._props.opexRate = Number(v)||0; this._recalculate(); }
    get rampUpMonths()      { return this._props.rampUpMonths; }
    set rampUpMonths(v)     { this._props.rampUpMonths = Number(v)||0; this._recalculate(); }
    get forecastMethod()    { return this._forecastMethod||"holt_winters"; }
    set forecastMethod(v)   { this.setForecastMethod(v); }
    get inflationRate()     { return this._props.inflationRate; }
    set inflationRate(v)    { this._props.inflationRate = Number(v)||0; this._recalculate(); }
    get taxRate()           { return this._props.taxRate; }
    set taxRate(v)          { this._props.taxRate = Number(v)||0; this._recalculate(); }
    get residualValuePct()  { return this._props.residualValuePct; }
    set residualValuePct(v) { this._props.residualValuePct = Number(v)||0; this._recalculate(); }
    get workingCapitalPct() { return this._props.workingCapitalPct; }
    set workingCapitalPct(v){ this._props.workingCapitalPct = Number(v)||0; this._recalculate(); }
    get churnRate()         { return this._props.churnRate; }
    set churnRate(v)        { this._props.churnRate = Number(v)||0; this._recalculate(); }
  }

  customElements.define("com-veci-capex-simulator", VeciCapexSimulatorV2);
})();
