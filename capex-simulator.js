(function () {
  var VERSION = "2.0.0";
  var VERSION_DATE = "Diciembre 2026";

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

  /* ── SAP logo inline SVG ─────────────────────────────────────────────────── */
  var SAP_LOGO_SVG = '<svg width="48" height="22" viewBox="0 0 48 22" xmlns="http://www.w3.org/2000/svg" aria-label="SAP">'
    + '<rect width="48" height="22" rx="3" fill="#005DD4"/>'
    + '<path d="M7.5 7c-2 0-3.5 1-3.5 2.6 0 1.4.9 2.1 2.6 2.6l.9.3c.9.3 1.3.6 1.3 1.1 0 .6-.6 1-1.5 1-.9 0-1.8-.3-2.6-.9l-.7 1.3c.9.7 2 1 3.4 1 2.1 0 3.6-1.1 3.6-2.7 0-1.3-.8-2-2.5-2.5l-1-.3C6.6 10.2 6.2 9.9 6.2 9.4c0-.6.5-1 1.3-1 .7 0 1.5.2 2.1.6l.7-1.3C9.4 7.3 8.5 7 7.5 7z" fill="white"/>'
    + '<path d="M12 7.1v8.8h2V13h1.6c2 0 3.4-1.1 3.4-2.95C19 8.1 17.6 7.1 15.6 7.1H12zm2 1.5h1.5c.9 0 1.5.5 1.5 1.45s-.6 1.45-1.5 1.45H14V8.6z" fill="white"/>'
    + '<path d="M24.5 7.1l-3.5 8.8H23l.7-1.9h3.1l.7 1.9h2.1L26.1 7.1h-1.6zm.8 2.3l1 2.8h-2l1-2.8z" fill="white"/>'
    + '</svg>';

  /* ── Help content ────────────────────────────────────────────────────────── */
  var HELP_CONTENT = `
    <h3 style="margin:0 0 14px;font-size:16px;color:#0a2e5c;">Ayuda — Simulador CAPEX VECI v${VERSION}</h3>
    <p style="margin:0 0 12px;font-size:13px;color:#3b4a5c;">
      Este widget permite ajustar en tiempo real las inversiones CAPEX de Viajes El Corte Inglés
      y visualizar su impacto en el P&L, la caja y el retorno financiero antes de sincronizar con SAC.
    </p>

    <div class="help-section">
      <div class="help-sec-title">1 · Parámetros financieros</div>
      <ul class="help-list">
        <li><strong>WACC:</strong> tasa de descuento para cálculo de VAN/TIR (por defecto 8%).</li>
        <li><strong>Payback objetivo:</strong> umbral en meses para el semáforo de retorno (verde / ámbar / rojo).</li>
        <li><strong>Margen neto:</strong> % del TTV que se convierte en margen neto comercial.</li>
      </ul>
    </div>

    <div class="help-section">
      <div class="help-sec-title">2 · KPIs ejecutivos</div>
      <ul class="help-list">
        <li><strong>CAPEX Total:</strong> Σ (unidades × coste unitario) de los 4 proyectos.</li>
        <li><strong>Amortización mensual:</strong> CAPEX ÷ vida útil (60m obra; 36m IT).</li>
        <li><strong>TTV anual:</strong> incremento en reservas estimado por las nuevas inversiones.</li>
        <li><strong>Payback medio:</strong> meses hasta recuperar la inversión vía margen neto.</li>
        <li><strong>VAN:</strong> Valor Actual Neto del portfolio (positivo = crea valor).</li>
        <li><strong>TIR:</strong> Tasa Interna de Retorno (si &gt; WACC el proyecto supera el coste de capital).</li>
      </ul>
    </div>

    <div class="help-section">
      <div class="help-sec-title">3 · Control presupuestario</div>
      <ul class="help-list">
        <li><span style="color:#107e3e;font-weight:700;">Verde (&lt;90%):</span> dentro del límite aprobado.</li>
        <li><span style="color:#d98200;font-weight:700;">Ámbar (90-100%):</span> cerca del límite.</li>
        <li><span style="color:#bb0000;font-weight:700;">Rojo (&gt;100%):</span> exceso presupuestario.</li>
      </ul>
    </div>

    <div class="help-section">
      <div class="help-sec-title">4 · Semáforo de payback por proyecto</div>
      <ul class="help-list">
        <li><span style="color:#107e3e;font-weight:700;">Verde:</span> cumple el payback objetivo.</li>
        <li><span style="color:#d98200;font-weight:700;">Ámbar:</span> hasta un 35% por encima del objetivo.</li>
        <li><span style="color:#bb0000;font-weight:700;">Rojo:</span> supera ampliamente el objetivo.</li>
      </ul>
    </div>

    <div class="help-section">
      <div class="help-sec-title">5 · Escenario A vs B</div>
      <p style="font-size:12px;margin:4px 0 0;">
        Pulsa <strong>"Guardar Escenario A"</strong> para fijar el estado actual como referencia.
        Modifica los sliders para simular variantes y ver la comparativa automática con deltas y tendencia.
      </p>
    </div>

    <div class="help-section">
      <div class="help-sec-title">6 · Integración SAC (Scripting)</div>
      <ul class="help-list">
        <li><code>getProjectUnits("PRJ_FLAGSHIP")</code> → unidades simuladas</li>
        <li><code>getProjectUnitCost("PRJ_CORNER_ECI")</code> → coste unitario k€</li>
        <li><code>getTotalCapex()</code> → CAPEX total simulado k€</li>
        <li><code>getProjectVAN("PRJ_MOTOR_WEB")</code> → VAN del proyecto k€</li>
        <li><code>getProjectTIR("PRJ_API_XML")</code> → TIR del proyecto (decimal, ej. 0.22)</li>
        <li><code>getTotalVAN()</code> / <code>getWeightedTIR()</code> → KPIs portfolio</li>
        <li>Evento <code>onSyncToSac</code> → sincroniza con VECI_CAPEX</li>
      </ul>
    </div>
  `;

  /* ── Changelog & Roadmap content ────────────────────────────────────────── */
  var CHANGELOG_CONTENT = `
    <h3 style="margin:0 0 14px;font-size:16px;color:#0a2e5c;">Versiones &amp; Roadmap</h3>

    <div class="cl-version cl-current">
      <div class="cl-ver-header">
        <span class="cl-badge cl-badge-current">Actual</span>
        <span class="cl-ver-num">v${VERSION}</span>
        <span class="cl-ver-date">${VERSION_DATE}</span>
      </div>
      <ul class="cl-list">
        <li>✅ KPIs financieros avanzados: VAN y TIR por proyecto y portfolio</li>
        <li>✅ Comparador de escenarios A vs B con tabla de deltas y tendencias</li>
        <li>✅ Gráfica de barras de CAPEX por proyecto y BU (SVG nativo, sin dependencias)</li>
        <li>✅ Exportación a CSV con métricas, escenarios y parámetros</li>
        <li>✅ Semáforo de payback por proyecto (verde/ámbar/rojo vs objetivo configurable)</li>
        <li>✅ Parámetros configurables: WACC, payback objetivo y margen neto sobre TTV</li>
        <li>✅ Panel de ayuda contextual y panel de versiones/roadmap</li>
        <li>✅ Nuevos métodos SAC Scripting: getProjectVAN, getProjectTIR, getTotalVAN, getWeightedTIR</li>
      </ul>
    </div>

    <div class="cl-version">
      <div class="cl-ver-header">
        <span class="cl-ver-num">v1.0.0</span>
        <span class="cl-ver-date">Enero 2026</span>
      </div>
      <ul class="cl-list">
        <li>✅ Simulación de 4 proyectos VECI con sliders de unidades y coste unitario</li>
        <li>✅ KPIs ejecutivos: CAPEX Total, Amortización Mensual, TTV Anual, Payback Medio</li>
        <li>✅ Control de techo presupuestario con barra de progreso dinámica</li>
        <li>✅ Integración SAC: eventos onChange y onSyncToSac</li>
        <li>✅ Métodos getter: getProjectUnits, getProjectUnitCost, getTotalCapex, getLastChangedProjectId</li>
      </ul>
    </div>

    <div style="margin-top:18px;padding-top:14px;border-top:2px solid #0070f2;">
      <div style="font-size:14px;font-weight:700;color:#0a2e5c;margin-bottom:12px;">ROADMAP</div>

      <div class="cl-version">
        <div class="cl-ver-header">
          <span class="cl-badge cl-badge-planned">Planificado</span>
          <span class="cl-ver-num">v2.1.0</span>
          <span class="cl-ver-date">Q1 2027</span>
        </div>
        <ul class="cl-list">
          <li>◎ Sparkline mensual de flujo de caja por proyecto</li>
          <li>◎ Modo presentación (pantalla completa, tipografía aumentada)</li>
          <li>◎ Tooltips contextuales en cada métrica KPI</li>
          <li>◎ Vida útil por proyecto editable desde la propia tarjeta</li>
        </ul>
      </div>

      <div class="cl-version">
        <div class="cl-ver-header">
          <span class="cl-badge cl-badge-planned">Planificado</span>
          <span class="cl-ver-num">v2.2.0</span>
          <span class="cl-ver-date">Q2 2027</span>
        </div>
        <ul class="cl-list">
          <li>◎ Writeback directo a VECI_FIN_PNL vía Planning API de SAC</li>
          <li>◎ Comparación con datos reales del ejercicio anterior (datasource binding)</li>
          <li>◎ Alerta automática a Teams/correo si se supera el Budget Cap</li>
        </ul>
      </div>

      <div class="cl-version">
        <div class="cl-ver-header">
          <span class="cl-badge cl-badge-future">Futuro</span>
          <span class="cl-ver-num">v3.0.0</span>
          <span class="cl-ver-date">H2 2027</span>
        </div>
        <ul class="cl-list">
          <li>◎ Modo multi-modelo: VECI_CAPEX + VECI_OPEX en un único widget</li>
          <li>◎ Hasta 5 escenarios simultáneos con nombre libre</li>
          <li>◎ Benchmark sectorial de TIR y Payback (turismo &amp; hospitality)</li>
          <li>◎ Integración con SAP AI Core para sugerencias de optimización</li>
        </ul>
      </div>
    </div>
  `;

  /* ── Template ────────────────────────────────────────────────────────────── */
  var template = document.createElement("template");
  template.innerHTML = `
    <style>
      :host {
        display: block;
        position: relative;
        font-family: '72', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        color: #1d2d3e;
        background: #f5f7fa;
        box-sizing: border-box;
        height: 100%;
        overflow-y: auto;
        padding: 16px;
      }
      * { box-sizing: border-box; }

      /* ── Header ── */
      .header-bar {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        background: linear-gradient(135deg, #0a2e5c 0%, #14488a 100%);
        color: #fff;
        padding: 12px 16px;
        border-radius: 10px;
        margin-bottom: 10px;
        box-shadow: 0 2px 8px rgba(10,46,92,0.15);
        gap: 10px;
      }
      .header-left { display: flex; align-items: center; gap: 12px; }
      .header-title h2 { margin: 0; font-size: 16px; font-weight: 700; }
      .header-title p  { margin: 2px 0 0; font-size: 11px; color: #bfd8f8; }
      .header-right { display: flex; gap: 7px; align-items: center; flex-wrap: wrap; }
      .ver-badge {
        font-size: 10px; font-weight: 700; padding: 3px 8px;
        background: rgba(255,255,255,0.15); border-radius: 10px;
        color: #d8ebff; cursor: pointer; border: none; transition: background 0.15s;
      }
      .ver-badge:hover { background: rgba(255,255,255,0.25); }

      .btn {
        border: none; border-radius: 6px; padding: 7px 12px;
        font-size: 11px; font-weight: 600; cursor: pointer; transition: all 0.15s;
      }
      .btn-icon {
        width: 32px; height: 32px; border-radius: 6px; display: flex; align-items: center; justify-content: center;
        font-size: 15px; border: none; cursor: pointer; transition: background 0.15s;
        background: rgba(255,255,255,0.15); color: #fff;
      }
      .btn-icon:hover { background: rgba(255,255,255,0.28); }
      .btn-reset    { background: rgba(255,255,255,0.12); color:#fff; border:1px solid rgba(255,255,255,0.25); }
      .btn-reset:hover { background: rgba(255,255,255,0.22); }
      .btn-sync     { background: #0070f2; color: #fff; box-shadow: 0 2px 6px rgba(0,112,242,0.35); }
      .btn-sync:hover { background: #005ecb; }
      .btn-scenario { background: rgba(255,255,255,0.1); color:#e8f2ff; border:1px solid rgba(255,255,255,0.22); }
      .btn-scenario:hover { background: rgba(255,255,255,0.2); }
      .btn-scenario.saved { background: rgba(16,126,62,0.3); border-color:rgba(16,126,62,0.5); color:#d4f7e4; }
      .btn-export   { background: rgba(255,255,255,0.08); color:#cce0ff; border:1px solid rgba(255,255,255,0.18); }
      .btn-export:hover { background: rgba(255,255,255,0.18); }

      /* ── Fin params ── */
      .fin-params-bar {
        display: flex; gap: 16px; align-items: center; flex-wrap: wrap;
        background: #fff; border: 1px solid #d9e0e8; border-radius: 8px;
        padding: 9px 14px; margin-bottom: 10px; font-size: 12px;
      }
      .fin-params-bar label { display: flex; align-items: center; gap: 5px; color: #3b4a5c; font-weight: 600; }
      .param-input {
        width: 65px; padding: 3px 7px; border: 1px solid #b0bec5;
        border-radius: 5px; font-weight: 700; text-align: right; color: #0a2e5c; font-size: 12.5px;
      }
      .param-input:focus { outline: 2px solid #0070f2; border-color: transparent; }
      .param-sep { color: #d9e0e8; font-size: 18px; }

      /* ── KPI strips ── */
      .kpi-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 10px; }
      .kpi-strip-3 { grid-template-columns: repeat(3, 1fr); }
      .kpi-card { background: #fff; border: 1px solid #d9e0e8; border-radius: 8px; padding: 11px 13px; border-top: 3px solid #0070f2; }
      .kpi-card.teal    { border-top-color: #008282; }
      .kpi-card.navy    { border-top-color: #0a2e5c; }
      .kpi-card.gold    { border-top-color: #d98200; }
      .kpi-card.emerald { border-top-color: #107e3e; }
      .kpi-card.purple  { border-top-color: #6b2d8b; }
      .kpi-card.slate   { border-top-color: #5b6b7c; }
      .kpi-label { font-size: 10.5px; text-transform: uppercase; color: #5b6b7c; font-weight: 600; margin-bottom: 3px; }
      .kpi-value { font-size: 19px; font-weight: 700; color: #0a2e5c; }
      .kpi-sub   { font-size: 10.5px; color: #5b6b7c; margin-top: 2px; }

      /* ── Budget cap ── */
      .budget-cap-box { background:#fff; border:1px solid #d9e0e8; border-radius:8px; padding:11px 14px; margin-bottom:10px; }
      .cap-top { display:flex; justify-content:space-between; align-items:center; margin-bottom:7px; font-size:12px; font-weight:600; }
      .cap-input-group { display:flex; align-items:center; gap:5px; }
      .cap-input { width:80px; padding:3px 7px; border:1px solid #b0bec5; border-radius:5px; font-weight:700; text-align:right; color:#0a2e5c; font-size:13px; }
      .progress-track { width:100%; height:11px; background:#e9eef3; border-radius:6px; overflow:hidden; }
      .progress-fill  { height:100%; width:0%; background:#107e3e; transition:width 0.25s, background 0.25s; }
      .progress-fill.warn { background:#d98200; }
      .progress-fill.over { background:#bb0000; }

      /* ── Chart ── */
      .chart-section { background:#fff; border:1px solid #d9e0e8; border-radius:8px; padding:12px 14px; margin-bottom:10px; }
      .chart-header  { display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; }
      .chart-title   { font-size:12px; font-weight:700; color:#0a2e5c; }
      .capex-chart   { width:100%; height:auto; display:block; }

      /* ── Scenario panel ── */
      .scenario-panel { background:#fff; border:1px solid #d9e0e8; border-radius:8px; padding:12px 14px; margin-bottom:10px; }
      .scenario-header { font-size:12.5px; font-weight:700; color:#0a2e5c; margin-bottom:9px; }
      .scenario-table { width:100%; border-collapse:collapse; font-size:12px; }
      .scenario-table th { background:#f0f4f8; color:#3b4a5c; font-weight:700; text-align:left; padding:6px 9px; border-bottom:2px solid #d9e0e8; }
      .scenario-table td { padding:5px 9px; border-bottom:1px solid #eef2f6; }
      .scenario-table tr:last-child td { border-bottom:none; }
      .metric-label { font-weight:600; color:#3b4a5c; }
      .val-a { color:#5b6b7c; }
      .val-b { font-weight:700; color:#0a2e5c; }
      .delta-pos  { color:#107e3e; font-weight:700; }
      .delta-neg  { color:#bb0000; font-weight:700; }
      .delta-neut { color:#5b6b7c; }

      /* ── Projects ── */
      .projects-grid { display:grid; grid-template-columns:repeat(2, 1fr); gap:12px; }
      @media (max-width:850px) {
        .kpi-strip { grid-template-columns:repeat(2,1fr); }
        .kpi-strip-3 { grid-template-columns:repeat(2,1fr); }
        .projects-grid { grid-template-columns:1fr; }
        .fin-params-bar { gap:10px; }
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

      /* ── Overlay panels (help / changelog) ── */
      .overlay-panel {
        display: none;
        position: absolute;
        top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(10,46,92,0.55);
        z-index: 100;
        align-items: flex-start;
        justify-content: flex-end;
        padding: 16px;
      }
      .overlay-panel.active { display: flex; }
      .panel-box {
        background: #fff;
        border-radius: 10px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.25);
        width: 480px; max-width: 100%;
        max-height: calc(100% - 0px);
        overflow-y: auto;
        padding: 20px 22px;
        position: relative;
      }
      .panel-close {
        position: absolute; top: 12px; right: 14px;
        background: none; border: none; font-size: 20px;
        cursor: pointer; color: #5b6b7c; line-height: 1;
      }
      .panel-close:hover { color: #0a2e5c; }
      .help-section { margin-bottom: 14px; }
      .help-sec-title { font-size: 13px; font-weight: 700; color: #0070f2; margin-bottom: 6px; }
      .help-list { margin: 0; padding-left: 18px; font-size: 12px; color: #3b4a5c; }
      .help-list li { margin-bottom: 4px; }
      .help-list code { background: #f0f4f8; padding: 1px 5px; border-radius: 3px; font-size: 11.5px; color: #0a2e5c; }

      /* Changelog styles */
      .cl-version { margin-bottom: 14px; padding-bottom: 14px; border-bottom: 1px solid #eef2f6; }
      .cl-version:last-child { border-bottom: none; }
      .cl-ver-header { display: flex; align-items: center; gap: 8px; margin-bottom: 7px; }
      .cl-ver-num  { font-size: 15px; font-weight: 700; color: #0a2e5c; }
      .cl-ver-date { font-size: 12px; color: #5b6b7c; }
      .cl-badge { font-size: 10px; font-weight: 700; padding: 2px 8px; border-radius: 10px; }
      .cl-badge-current { background: #d4f7e4; color: #107e3e; }
      .cl-badge-planned { background: #e8f2ff; color: #0070f2; }
      .cl-badge-future  { background: #f3e8ff; color: #6b2d8b; }
      .cl-list { margin: 0; padding-left: 16px; font-size: 12px; color: #3b4a5c; }
      .cl-list li { margin-bottom: 3px; }
      .cl-current { background: #f8fafc; border-radius: 8px; padding: 12px 14px; }

      /* ── Toast ── */
      .toast {
        position: absolute; bottom: 16px; right: 16px;
        background: #0a2e5c; color: #fff;
        padding: 9px 15px; border-radius: 6px; font-size: 12px;
        opacity: 0; pointer-events: none; transition: opacity 0.25s;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2); z-index: 200;
      }
      .toast.show { opacity: 1; }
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
        <button class="btn btn-scenario" id="btnSaveScenarioA">Guardar Escenario A</button>
        <button class="btn btn-export" id="btnExportCsv">Exportar CSV</button>
        <button class="btn btn-reset" id="btnReset">Restaurar</button>
        <button class="btn btn-sync" id="btnSync">Sincronizar SAC</button>
        <button class="ver-badge" id="btnVersion" title="Versiones y roadmap">v2.0.0</button>
        <button class="btn-icon" id="btnHelp" title="Ayuda">?</button>
      </div>
    </div>

    <!-- Financial parameters bar -->
    <div class="fin-params-bar">
      <label>WACC:
        <input type="number" id="discRateInput" class="param-input" value="8" min="1" max="50" step="0.5" />%
      </label>
      <span class="param-sep">|</span>
      <label>Payback objetivo:
        <input type="number" id="paybackTargetInput" class="param-input" value="18" min="1" max="120" step="1" />m
      </label>
      <span class="param-sep">|</span>
      <label>Margen neto/TTV:
        <input type="number" id="netMarginInput" class="param-input" value="12" min="1" max="80" step="0.5" />%
      </label>
      <span class="param-sep">|</span>
      <label>Budget Cap:
        <input type="number" id="budgetCapInput" class="cap-input param-input" value="1500" step="50" min="100" />k€
      </label>
    </div>

    <!-- KPI strip — 4 executive KPIs -->
    <div class="kpi-strip">
      <div class="kpi-card navy">
        <div class="kpi-label">CAPEX Total Simulado</div>
        <div class="kpi-value" id="kpiTotalCapex">1.400 k€</div>
        <div class="kpi-sub"  id="kpiCapexDelta">Base Budget: 1.400 k€</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Amortización Mensual P&amp;L</div>
        <div class="kpi-value" id="kpiTotalAmort">28,56 k€</div>
        <div class="kpi-sub">Impacto directo bajo EBITDA</div>
      </div>
      <div class="kpi-card teal">
        <div class="kpi-label">Incremento TTV Anual Est.</div>
        <div class="kpi-value" id="kpiTotalTtv">15.100 k€</div>
        <div class="kpi-sub" id="kpiMargenNeto">Margen Neto Est. (12%): 1.812 k€</div>
      </div>
      <div class="kpi-card gold">
        <div class="kpi-label">Payback Medio Ponderado</div>
        <div class="kpi-value" id="kpiAvgPayback">9,3 meses</div>
        <div class="kpi-sub">Retorno sobre Margen Neto</div>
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
        <div class="kpi-label">Escenario de Referencia (A)</div>
        <div class="kpi-value" id="kpiScenarioCapex">Sin guardar</div>
        <div class="kpi-sub"  id="kpiScenarioSub">Pulsa "Guardar Escenario A"</div>
      </div>
    </div>

    <!-- Budget cap progress bar -->
    <div class="budget-cap-box">
      <div class="cap-top">
        <span>Control de Techo Presupuestario:
          <span id="capStatusText" style="color:#107e3e;">Dentro de Presupuesto</span>
        </span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" id="capProgressFill"></div>
      </div>
    </div>

    <!-- Chart -->
    <div class="chart-section">
      <div class="chart-header">
        <span class="chart-title">CAPEX por Proyecto y Unidad de Negocio (k€)</span>
        <span style="font-size:10.5px;color:#5b6b7c;" id="chartSubtitle"></span>
      </div>
      <svg id="capexChart" class="capex-chart" viewBox="0 0 700 192" preserveAspectRatio="xMidYMid meet"></svg>
    </div>

    <!-- Scenario comparison (hidden until scenario A saved) -->
    <div class="scenario-panel" id="scenarioPanel" style="display:none;">
      <div class="scenario-header">Comparativa Escenario A vs Simulación Actual (B)</div>
      <div id="scenarioTableContainer"></div>
    </div>

    <!-- Projects grid -->
    <div class="projects-grid" id="projectsGrid"></div>

    <!-- Help overlay -->
    <div class="overlay-panel" id="helpOverlay">
      <div class="panel-box">
        <button class="panel-close" id="closeHelp">✕</button>
        <div id="helpContent"></div>
      </div>
    </div>

    <!-- Changelog overlay -->
    <div class="overlay-panel" id="changelogOverlay">
      <div class="panel-box">
        <button class="panel-close" id="closeChangelog">✕</button>
        <div id="changelogContent"></div>
      </div>
    </div>

    <div class="toast" id="toastMsg"></div>
  `;

  /* ── Default project data ─────────────────────────────────────────────────── */
  var DEFAULT_PROJECTS = [
    { id:"PRJ_FLAGSHIP",   name:"Reforma Oficinas Flagship",       bu:"BU1", buName:"Vacacional",      time:"202601", units:4,  maxUnits:15, unitCost:120, maxCost:250, usefulLife:60, ttvPerUnit:800  },
    { id:"PRJ_CORNER_ECI", name:"Corners Centros El Corte Inglés", bu:"BU1", buName:"Vacacional",      time:"202602", units:10, maxUnits:30, unitCost:45,  maxCost:100, usefulLife:60, ttvPerUnit:450  },
    { id:"PRJ_MOTOR_WEB",  name:"Motor Reservas Web / App",        bu:"BU3", buName:"Tour Operadores", time:"202601", units:1,  maxUnits:5,  unitCost:280, maxCost:500, usefulLife:36, ttvPerUnit:5000 },
    { id:"PRJ_API_XML",    name:"Integración XML Proveedores",      bu:"BU4", buName:"Banco de Camas",  time:"202603", units:2,  maxUnits:10, unitCost:95,  maxCost:200, usefulLife:36, ttvPerUnit:1200 }
  ];
  var BU_COLORS = { "BU1":"#14488a", "BU3":"#008282", "BU4":"#6b2d8b" };

  /* ── Web Component ───────────────────────────────────────────────────────── */
  class VeciCapexSimulatorV2 extends HTMLElement {
    constructor() {
      super();
      this._shadowRoot = this.attachShadow({ mode:"open" });
      this._shadowRoot.appendChild(template.content.cloneNode(true));
      this._props = { budgetCap:1500, netMarginRate:0.12, discountRate:0.08, paybackTarget:18 };
      this._projects = JSON.parse(JSON.stringify(DEFAULT_PROJECTS));
      this._scenarioA = null;
      this._lastChangedProjectId = "PRJ_FLAGSHIP";
      this._shadowRoot.getElementById("sapLogo").innerHTML = SAP_LOGO_SVG;
      this._shadowRoot.getElementById("helpContent").innerHTML = HELP_CONTENT;
      this._shadowRoot.getElementById("changelogContent").innerHTML = CHANGELOG_CONTENT;
      this._bindEvents();
      this._render();
    }

    onCustomWidgetBeforeUpdate(c) { this._props = Object.assign({}, this._props, c); }
    onCustomWidgetAfterUpdate(c) {
      if (c.budgetCap !== undefined) this._shadowRoot.getElementById("budgetCapInput").value = c.budgetCap;
      if (c.discountRate !== undefined) this._shadowRoot.getElementById("discRateInput").value = (c.discountRate * 100).toFixed(1);
      this._recalculate();
    }

    _bindEvents() {
      var self = this;
      var $ = function (id) { return self._shadowRoot.getElementById(id); };

      $("budgetCapInput").addEventListener("input", function (e) { self._props.budgetCap = Number(e.target.value) || 1500; self._recalculate(); });
      $("discRateInput").addEventListener("input", function (e) { self._props.discountRate = (Number(e.target.value) || 8) / 100; self._recalculate(); });
      $("paybackTargetInput").addEventListener("input", function (e) { self._props.paybackTarget = Number(e.target.value) || 18; self._recalculate(); });
      $("netMarginInput").addEventListener("input", function (e) { self._props.netMarginRate = (Number(e.target.value) || 12) / 100; self._recalculate(); });

      $("btnReset").addEventListener("click", function () {
        self._projects = JSON.parse(JSON.stringify(DEFAULT_PROJECTS));
        self._render();
        self._showToast("Escenario restaurado a Budget Base (1.400 k€)");
        self._dispatchSacEvent("onChange");
      });
      $("btnSync").addEventListener("click", function () {
        self._showToast("Sincronizando 4 proyectos con VECI_CAPEX…");
        self._dispatchSacEvent("onSyncToSac");
      });
      $("btnSaveScenarioA").addEventListener("click", function () { self._saveScenarioA(); });
      $("btnExportCsv").addEventListener("click", function () { self._exportToCSV(); });

      $("btnHelp").addEventListener("click", function () { $("helpOverlay").classList.toggle("active"); });
      $("closeHelp").addEventListener("click", function () { $("helpOverlay").classList.remove("active"); });
      $("helpOverlay").addEventListener("click", function (e) { if (e.target === $("helpOverlay")) $("helpOverlay").classList.remove("active"); });

      $("btnVersion").addEventListener("click", function () { $("changelogOverlay").classList.toggle("active"); });
      $("closeChangelog").addEventListener("click", function () { $("changelogOverlay").classList.remove("active"); });
      $("changelogOverlay").addEventListener("click", function (e) { if (e.target === $("changelogOverlay")) $("changelogOverlay").classList.remove("active"); });
    }

    _render() {
      var self = this;
      var grid = this._shadowRoot.getElementById("projectsGrid");
      grid.innerHTML = "";
      this._projects.forEach(function (prj, idx) {
        var card = document.createElement("div");
        card.className = "prj-card";
        card.innerHTML = `
          <div class="prj-head">
            <div>
              <div class="prj-title">${prj.name}</div>
              <div class="prj-code">${prj.id} · Vida útil: ${prj.usefulLife}m · Inicio: ${prj.time}</div>
            </div>
            <span class="bu-badge">${prj.bu} · ${prj.buName}</span>
          </div>
          <div class="slider-row">
            <div class="slider-label">
              <span>Unidades / Sprints:</span>
              <strong id="lblUnits_${idx}">${prj.units} uds</strong>
            </div>
            <input type="range" min="0" max="${prj.maxUnits}" step="1" value="${prj.units}" data-idx="${idx}" data-type="units" />
          </div>
          <div class="slider-row">
            <div class="slider-label">
              <span>Coste unitario:</span>
              <strong id="lblCost_${idx}">${prj.unitCost} k€</strong>
            </div>
            <input type="range" min="10" max="${prj.maxCost}" step="5" value="${prj.unitCost}" data-idx="${idx}" data-type="cost" />
          </div>
          <div class="prj-metrics">
            <div><div class="m-lbl">CAPEX</div><div class="m-val" id="mCapex_${idx}">0 k€</div></div>
            <div><div class="m-lbl">Amort./mes</div><div class="m-val" id="mAmort_${idx}">0,00 k€</div></div>
            <div><div class="m-lbl">Payback</div><div class="m-val" id="mPayback_${idx}">— m</div></div>
            <div><div class="m-lbl">VAN</div><div class="m-val" id="mVan_${idx}">—</div></div>
            <div><div class="m-lbl">TIR</div><div class="m-val" id="mTir_${idx}">—</div></div>
          </div>
        `;
        grid.appendChild(card);
      });

      grid.querySelectorAll('input[type="range"]').forEach(function (slider) {
        slider.addEventListener("input", function (e) {
          var idx = Number(e.target.dataset.idx);
          var type = e.target.dataset.type;
          var val = Number(e.target.value);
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
        slider.addEventListener("change", function () { self._dispatchSacEvent("onChange"); });
      });

      this._recalculate();
    }

    _recalculate() {
      var self = this;
      var totalCapex = 0, totalAmort = 0, totalTtv = 0, totalVan = 0;
      var wTirNum = 0, wTirDen = 0;
      var target = this._props.paybackTarget;

      this._projects.forEach(function (prj, idx) {
        var capex = prj.units * prj.unitCost;
        var amort = prj.usefulLife > 0 ? capex / prj.usefulLife : 0;
        var ttv = prj.units * prj.ttvPerUnit;
        var annualMgn = ttv * self._props.netMarginRate;
        var monthlyMgn = annualMgn / 12;
        var payback = monthlyMgn > 0 ? capex / monthlyMgn : 0;
        var years = Math.round(prj.usefulLife / 12);
        var cfs = [-capex];
        for (var y = 0; y < years; y++) cfs.push(annualMgn);
        var van = capex > 0 ? calcNPV(cfs, self._props.discountRate) : 0;
        var tir = (capex > 0 && annualMgn > 0) ? calcIRR(cfs) : NaN;

        totalCapex += capex; totalAmort += amort; totalTtv += ttv; totalVan += van;
        if (!isNaN(tir) && capex > 0) { wTirNum += tir * capex; wTirDen += capex; }

        var pbCls = payback === 0 ? "" : payback <= target ? "pb-ok" : payback <= target * 1.35 ? "pb-warn" : "pb-over";
        var pbTxt = payback > 0 ? fmt(payback, 1) + " m" : "— m";

        self._shadowRoot.getElementById("mCapex_" + idx).textContent = fmt(capex) + " k€";
        self._shadowRoot.getElementById("mAmort_" + idx).textContent = fmt(amort, 2) + " k€";
        self._shadowRoot.getElementById("mPayback_" + idx).innerHTML = '<span class="' + pbCls + '">' + pbTxt + '</span>';
        self._shadowRoot.getElementById("mVan_" + idx).textContent = capex > 0 ? (van >= 0 ? "+" : "") + fmt(van, 0) + " k€" : "—";
        self._shadowRoot.getElementById("mTir_" + idx).textContent = !isNaN(tir) ? fmt(tir * 100, 1) + "%" : "—";
      });

      var totalNetMgn = totalTtv * this._props.netMarginRate;
      var wPayback = totalNetMgn > 0 ? totalCapex / (totalNetMgn / 12) : 0;
      var wTir = wTirDen > 0 ? wTirNum / wTirDen : NaN;
      var delta = totalCapex - 1400;
      var waccPct = fmt(this._props.discountRate * 100, 1);

      this._shadowRoot.getElementById("kpiTotalCapex").textContent = fmt(totalCapex) + " k€";
      this._shadowRoot.getElementById("kpiCapexDelta").textContent = delta === 0 ? "En línea con Budget Base" : "Desviación: " + (delta > 0 ? "+" : "") + fmt(delta) + " k€";
      this._shadowRoot.getElementById("kpiTotalAmort").textContent = fmt(totalAmort, 2) + " k€";
      this._shadowRoot.getElementById("kpiTotalTtv").textContent = fmt(totalTtv) + " k€";
      this._shadowRoot.getElementById("kpiMargenNeto").textContent = "Margen Neto (" + fmt(this._props.netMarginRate * 100, 0) + "%): " + fmt(totalNetMgn, 0) + " k€";
      this._shadowRoot.getElementById("kpiAvgPayback").textContent = fmt(wPayback, 1) + " meses";
      this._shadowRoot.getElementById("kpiVanTotal").textContent = totalCapex > 0 ? (totalVan >= 0 ? "+" : "") + fmt(totalVan, 0) + " k€" : "—";
      this._shadowRoot.getElementById("kpiVanSub").textContent = "WACC " + waccPct + "% · " + (totalVan >= 0 ? "Creación de valor" : "Destruye valor");
      this._shadowRoot.getElementById("kpiTirTotal").textContent = !isNaN(wTir) ? fmt(wTir * 100, 1) + "%" : "—";
      this._shadowRoot.getElementById("kpiTirSub").textContent = !isNaN(wTir) ? "Spread vs WACC: " + (wTir * 100 >= this._props.discountRate * 100 ? "+" : "") + fmt((wTir - this._props.discountRate) * 100, 1) + " pp" : "Calcula con unidades > 0";

      var cap = this._props.budgetCap || 1500;
      var realPct = (totalCapex / cap) * 100;
      var fill = this._shadowRoot.getElementById("capProgressFill");
      var stxt = this._shadowRoot.getElementById("capStatusText");
      fill.style.width = Math.min(realPct, 100) + "%";
      fill.classList.remove("warn", "over");
      if (realPct > 100) {
        fill.classList.add("over"); stxt.style.color = "#bb0000";
        stxt.textContent = "EXCESO (+" + fmt(totalCapex - cap) + " k€ · " + realPct.toFixed(1) + "%)";
      } else if (realPct >= 90) {
        fill.classList.add("warn"); stxt.style.color = "#d98200";
        stxt.textContent = "Cerca del límite (" + realPct.toFixed(1) + "%)";
      } else {
        stxt.style.color = "#107e3e";
        stxt.textContent = "Dentro de Presupuesto (" + realPct.toFixed(1) + "%)";
      }

      this._renderChart();
      if (this._scenarioA) this._renderScenarioComparison();
      this._totals = { totalCapex: totalCapex, totalVan: totalVan, weightedTir: wTir };
    }

    _renderChart() {
      var svg = this._shadowRoot.getElementById("capexChart");
      var W = 700, H = 192, labelW = 188, rightPad = 82, barArea = W - labelW - rightPad;
      var barH = 22, rowH = 44, topPad = 6;
      var hasA = !!this._scenarioA;

      var capB = this._projects.map(function (p) { return p.units * p.unitCost; });
      var capA = hasA ? this._scenarioA.map(function (p) { return p.units * p.unitCost; }) : [];
      var maxVal = Math.max.apply(null, capB.concat(capA).concat([100]));

      var out = [];
      this._projects.forEach(function (prj, idx) {
        var y = topPad + idx * rowH;
        var color = BU_COLORS[prj.bu] || "#555";
        var wB = (capB[idx] / maxVal) * barArea;
        var wA = hasA ? (capA[idx] / maxVal) * barArea : 0;
        var shortName = prj.name.length > 28 ? prj.name.substring(0, 26) + "…" : prj.name;

        out.push('<text x="' + (labelW - 7) + '" y="' + (y + barH / 2 + 4) + '" text-anchor="end" font-size="11" fill="#222b35" font-family="\'72\',sans-serif">' + shortName + '</text>');
        out.push('<rect x="0" y="' + (y + 3) + '" width="34" height="16" rx="8" fill="' + color + '" opacity="0.15"/>');
        out.push('<text x="17" y="' + (y + 14) + '" text-anchor="middle" font-size="9" fill="' + color + '" font-weight="700">' + prj.bu + '</text>');
        out.push('<rect x="' + labelW + '" y="' + y + '" width="' + barArea + '" height="' + barH + '" rx="3" fill="#f0f4f8"/>');
        if (hasA && wA > 0) out.push('<rect x="' + labelW + '" y="' + (y + 2) + '" width="' + wA + '" height="' + (barH - 4) + '" rx="2" fill="' + color + '" opacity="0.2"/>');
        if (wB > 0) out.push('<rect x="' + labelW + '" y="' + y + '" width="' + wB + '" height="' + barH + '" rx="3" fill="' + color + '"/>');
        out.push('<text x="' + (labelW + wB + 6) + '" y="' + (y + barH / 2 + 4) + '" font-size="11" fill="#0a2e5c" font-weight="700">' + fmt(capB[idx]) + ' k€</text>');
        if (hasA) {
          var diff = capB[idx] - capA[idx];
          if (diff !== 0) {
            var dc = diff > 0 ? "#bb0000" : "#107e3e";
            out.push('<text x="' + (W - 4) + '" y="' + (y + barH / 2 + 4) + '" text-anchor="end" font-size="10" fill="' + dc + '">' + (diff > 0 ? "+" : "") + fmt(diff) + '</text>');
          }
        }
      });

      var legY = H - 10;
      out.push('<rect x="' + labelW + '" y="' + (legY - 10) + '" width="13" height="10" rx="2" fill="#14488a"/>');
      out.push('<text x="' + (labelW + 17) + '" y="' + legY + '" font-size="10" fill="#444">Simulación (B)</text>');
      if (hasA) {
        out.push('<rect x="' + (labelW + 110) + '" y="' + (legY - 7) + '" width="13" height="6" rx="2" fill="#aaa" opacity="0.6"/>');
        out.push('<text x="' + (labelW + 127) + '" y="' + legY + '" font-size="10" fill="#444">Escenario A</text>');
      }
      svg.innerHTML = out.join("");
      this._shadowRoot.getElementById("chartSubtitle").textContent = hasA ? "Barras difuminadas = Escenario A · Columna derecha = Δ vs A" : "";
    }

    _saveScenarioA() {
      this._scenarioA = JSON.parse(JSON.stringify(this._projects));
      var totalA = this._scenarioA.reduce(function (s, p) { return s + p.units * p.unitCost; }, 0);
      this._shadowRoot.getElementById("kpiScenarioCapex").textContent = fmt(totalA) + " k€";
      this._shadowRoot.getElementById("kpiScenarioSub").textContent = "Guardado " + new Date().toLocaleTimeString("es-ES");
      this._shadowRoot.getElementById("scenarioPanel").style.display = "";
      var btn = this._shadowRoot.getElementById("btnSaveScenarioA");
      btn.classList.add("saved"); btn.textContent = "✓ Escenario A";
      this._renderScenarioComparison();
      this._renderChart();
      this._showToast("Escenario A guardado. Modifica los sliders para comparar.");
    }

    _renderScenarioComparison() {
      if (!this._scenarioA) return;
      var totA = this._calcTotals(this._scenarioA);
      var totB = this._calcTotals(this._projects);
      var rows = [
        { label:"CAPEX Total (k€)",    a:totA.totalCapex,     b:totB.totalCapex,     d:0, pos:false },
        { label:"Amort. Mensual (k€)", a:totA.totalAmort,     b:totB.totalAmort,     d:2, pos:false },
        { label:"TTV Anual Est. (k€)", a:totA.totalTtv,       b:totB.totalTtv,       d:0, pos:true  },
        { label:"Margen Neto (k€)",    a:totA.totalNetMargin, b:totB.totalNetMargin, d:0, pos:true  },
        { label:"Payback Medio (m)",   a:totA.weightedPayback,b:totB.weightedPayback,d:1, pos:false },
        { label:"VAN Total (k€)",      a:totA.totalVan,       b:totB.totalVan,       d:0, pos:true  },
        { label:"TIR Media (%)",       a:isNaN(totA.weightedTir)?null:totA.weightedTir*100, b:isNaN(totB.weightedTir)?null:totB.weightedTir*100, d:1, pos:true, pct:true }
      ];
      var html = '<table class="scenario-table"><thead><tr><th>Métrica</th><th>Escenario A</th><th>Simulación (B)</th><th>Δ (B − A)</th></tr></thead><tbody>';
      rows.forEach(function (row) {
        var aS = row.a == null ? "—" : fmt(Math.abs(row.a), row.d) + (row.pct ? "%" : "");
        var bS = row.b == null ? "—" : fmt(Math.abs(row.b), row.d) + (row.pct ? "%" : "");
        var diff = (row.b == null || row.a == null) ? null : row.b - row.a;
        var cls = "delta-neut", dS = "—";
        if (diff !== null && diff !== 0) {
          var better = row.pos ? diff > 0 : diff < 0;
          cls = better ? "delta-pos" : "delta-neg";
          dS = (diff > 0 ? "+" : "") + fmt(Math.abs(diff), row.d) + (row.pct ? "%" : "") + " " + (better ? "▲" : "▼");
        }
        html += '<tr><td class="metric-label">' + row.label + '</td><td class="val-a">' + aS + '</td><td class="val-b">' + bS + '</td><td class="' + cls + '">' + dS + '</td></tr>';
      });
      html += '</tbody></table>';
      this._shadowRoot.getElementById("scenarioTableContainer").innerHTML = html;
    }

    _calcTotals(projects) {
      var totalCapex = 0, totalAmort = 0, totalTtv = 0, totalVan = 0, wN = 0, wD = 0;
      var nmr = this._props.netMarginRate, dr = this._props.discountRate;
      projects.forEach(function (prj) {
        var capex = prj.units * prj.unitCost;
        var amort = prj.usefulLife > 0 ? capex / prj.usefulLife : 0;
        var ttv = prj.units * prj.ttvPerUnit;
        var am = ttv * nmr;
        var years = Math.round(prj.usefulLife / 12);
        var cfs = [-capex]; for (var y = 0; y < years; y++) cfs.push(am);
        var van = capex > 0 ? calcNPV(cfs, dr) : 0;
        var tir = (capex > 0 && am > 0) ? calcIRR(cfs) : NaN;
        totalCapex += capex; totalAmort += amort; totalTtv += ttv; totalVan += van;
        if (!isNaN(tir) && capex > 0) { wN += tir * capex; wD += capex; }
      });
      var nm = totalTtv * nmr;
      return { totalCapex:totalCapex, totalAmort:totalAmort, totalTtv:totalTtv, totalNetMargin:nm, totalVan:totalVan, weightedTir:wD>0?wN/wD:NaN, weightedPayback:nm>0?totalCapex/(nm/12):0 };
    }

    _exportToCSV() {
      var now = new Date().toLocaleDateString("es-ES");
      var totB = this._calcTotals(this._projects);
      var dr = this._props.discountRate;
      var lines = ['"VECI CAPEX Investment Simulator v' + VERSION + ' · Exportado: ' + now + '"', '""',
        '"Proyecto","BU","Unidades","Coste Unit (k€)","CAPEX (k€)","Amort. Mensual (k€)","TTV Anual (k€)","Payback (m)","VAN (k€)","TIR (%)"'];
      this._projects.forEach(function (prj) {
        var c = prj.units * prj.unitCost, am = prj.usefulLife > 0 ? (c / prj.usefulLife).toFixed(2) : "0";
        var t = prj.units * prj.ttvPerUnit, annM = t * this._props.netMarginRate, mM = annM / 12;
        var pb = mM > 0 ? (c / mM).toFixed(1) : "—";
        var years = Math.round(prj.usefulLife / 12), cfs = [-c];
        for (var y = 0; y < years; y++) cfs.push(annM);
        var van = c > 0 ? calcNPV(cfs, dr).toFixed(0) : "—";
        var tir = (c > 0 && annM > 0) ? (calcIRR(cfs) * 100).toFixed(1) + "%" : "—";
        lines.push('"' + prj.name + '","' + prj.bu + ' ' + prj.buName + '","' + prj.units + '","' + prj.unitCost + '","' + c + '","' + am + '","' + t + '","' + pb + '","' + van + '","' + tir + '"');
      }, this);
      lines.push('""', '"KPI","Simulación (B)"',
        '"CAPEX Total (k€)","' + totB.totalCapex + '"',
        '"Amort. Mensual (k€)","' + totB.totalAmort.toFixed(2) + '"',
        '"TTV Anual (k€)","' + totB.totalTtv + '"',
        '"Margen Neto (k€)","' + totB.totalNetMargin.toFixed(0) + '"',
        '"Payback Medio (m)","' + totB.weightedPayback.toFixed(1) + '"',
        '"VAN Total (k€)","' + totB.totalVan.toFixed(0) + '"',
        '"TIR Media (%)","' + (!isNaN(totB.weightedTir) ? (totB.weightedTir*100).toFixed(1)+"%" : "—") + '"');
      if (this._scenarioA) {
        var totA = this._calcTotals(this._scenarioA);
        lines.push('""', '"Comparativa","A","B","Δ"',
          '"CAPEX Total (k€)","' + totA.totalCapex + '","' + totB.totalCapex + '","' + (totB.totalCapex - totA.totalCapex) + '"',
          '"TTV Anual (k€)","' + totA.totalTtv + '","' + totB.totalTtv + '","' + (totB.totalTtv - totA.totalTtv) + '"',
          '"VAN Total (k€)","' + totA.totalVan.toFixed(0) + '","' + totB.totalVan.toFixed(0) + '","' + (totB.totalVan - totA.totalVan).toFixed(0) + '"');
      }
      lines.push('""', '"Parámetros","Valor"',
        '"Budget Cap (k€)","' + this._props.budgetCap + '"',
        '"WACC (%)","' + (dr*100).toFixed(1) + '"',
        '"Payback Objetivo (m)","' + this._props.paybackTarget + '"',
        '"Margen Neto/TTV (%)","' + (this._props.netMarginRate*100).toFixed(0) + '"');
      var blob = new Blob(["﻿" + lines.join("\n")], { type:"text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = "VECI_CAPEX_" + new Date().toISOString().slice(0,10) + ".csv";
      document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
      this._showToast("CSV exportado correctamente");
    }

    _showToast(msg) {
      var t = this._shadowRoot.getElementById("toastMsg");
      t.textContent = msg; t.classList.add("show");
      setTimeout(function () { t.classList.remove("show"); }, 2800);
    }
    _dispatchSacEvent(eventName) {
      this.dispatchEvent(new CustomEvent(eventName, { detail:{ projectId:this._lastChangedProjectId } }));
    }

    /* ── SAC Scripting methods ── */
    getLastChangedProjectId() { return this._lastChangedProjectId; }
    getProjectUnits(id)      { var p = this._projects.find(function(x){return x.id===id;}); return p ? p.units : 0; }
    getProjectUnitCost(id)   { var p = this._projects.find(function(x){return x.id===id;}); return p ? p.unitCost : 0; }
    getTotalCapex()          { return this._projects.reduce(function(a,p){return a+p.units*p.unitCost;}, 0); }
    getProjectVAN(id) {
      var p = this._projects.find(function(x){return x.id===id;}); if (!p) return 0;
      var c=p.units*p.unitCost, am=p.units*p.ttvPerUnit*this._props.netMarginRate, years=Math.round(p.usefulLife/12);
      var cfs=[-c]; for(var y=0;y<years;y++) cfs.push(am);
      return c > 0 ? calcNPV(cfs, this._props.discountRate) : 0;
    }
    getProjectTIR(id) {
      var p = this._projects.find(function(x){return x.id===id;}); if (!p) return 0;
      var c=p.units*p.unitCost, am=p.units*p.ttvPerUnit*this._props.netMarginRate;
      if (c<=0||am<=0) return 0;
      var years=Math.round(p.usefulLife/12), cfs=[-c]; for(var y=0;y<years;y++) cfs.push(am);
      var tir=calcIRR(cfs); return isNaN(tir) ? 0 : tir;
    }
    getScenarioACapex() { return this._scenarioA ? this._scenarioA.reduce(function(a,p){return a+p.units*p.unitCost;},0) : 0; }
    getTotalVAN()       { return this._totals ? this._totals.totalVan : 0; }
    getWeightedTIR()    { return (this._totals && !isNaN(this._totals.weightedTir)) ? this._totals.weightedTir : 0; }
  }

  customElements.define("com-veci-capex-simulator", VeciCapexSimulatorV2);
})();
