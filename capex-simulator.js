(function () {
  const template = document.createElement("template");
  template.innerHTML = `
    <style>
      :host {
        display: block;
        font-family: '72', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        color: #1d2d3e;
        background: #f5f7fa;
        box-sizing: border-box;
        height: 100%;
        overflow-y: auto;
        padding: 16px;
      }
      * { box-sizing: border-box; }

      .header-bar {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        background: linear-gradient(135deg, #0a2e5c 0%, #14488a 100%);
        color: #ffffff;
        padding: 14px 20px;
        border-radius: 10px;
        margin-bottom: 14px;
        box-shadow: 0 2px 8px rgba(10, 46, 92, 0.15);
      }
      .header-title h2 {
        margin: 0;
        font-size: 17px;
        font-weight: 700;
        letter-spacing: 0.2px;
      }
      .header-title p {
        margin: 3px 0 0 0;
        font-size: 12px;
        color: #bfd8f8;
      }
      .header-actions {
        display: flex;
        gap: 10px;
        align-items: center;
      }
      .btn {
        border: none;
        border-radius: 6px;
        padding: 8px 14px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .btn-reset {
        background: rgba(255, 255, 255, 0.15);
        color: #ffffff;
        border: 1px solid rgba(255, 255, 255, 0.3);
      }
      .btn-reset:hover { background: rgba(255, 255, 255, 0.25); }
      .btn-sync {
        background: #0070f2;
        color: #ffffff;
        box-shadow: 0 2px 6px rgba(0, 112, 242, 0.35);
      }
      .btn-sync:hover { background: #005ecb; }

      .kpi-strip {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 12px;
        margin-bottom: 14px;
      }
      .kpi-card {
        background: #ffffff;
        border: 1px solid #d9e0e8;
        border-radius: 8px;
        padding: 12px 14px;
        border-top: 3px solid #0070f2;
      }
      .kpi-card.teal { border-top-color: #008282; }
      .kpi-card.navy { border-top-color: #0a2e5c; }
      .kpi-card.gold { border-top-color: #d98200; }
      .kpi-label {
        font-size: 11px;
        text-transform: uppercase;
        color: #5b6b7c;
        font-weight: 600;
        margin-bottom: 4px;
      }
      .kpi-value {
        font-size: 20px;
        font-weight: 700;
        color: #0a2e5c;
      }
      .kpi-sub {
        font-size: 11px;
        color: #5b6b7c;
        margin-top: 2px;
      }

      .budget-cap-box {
        background: #ffffff;
        border: 1px solid #d9e0e8;
        border-radius: 8px;
        padding: 12px 16px;
        margin-bottom: 14px;
      }
      .cap-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
        font-size: 12.5px;
        font-weight: 600;
      }
      .cap-input-group {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .cap-input {
        width: 85px;
        padding: 4px 8px;
        border: 1px solid #b0bec5;
        border-radius: 5px;
        font-weight: 700;
        text-align: right;
        color: #0a2e5c;
      }
      .progress-track {
        width: 100%;
        height: 12px;
        background: #e9eef3;
        border-radius: 6px;
        overflow: hidden;
      }
      .progress-fill {
        height: 100%;
        width: 0%;
        background: #107e3e;
        transition: width 0.25s ease, background-color 0.25s ease;
      }
      .progress-fill.warn { background: #d98200; }
      .progress-fill.over { background: #bb0000; }

      .projects-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 14px;
      }
      @media (max-width: 850px) {
        .kpi-strip { grid-template-columns: repeat(2, 1fr); }
        .projects-grid { grid-template-columns: 1fr; }
      }
      .prj-card {
        background: #ffffff;
        border: 1px solid #d9e0e8;
        border-radius: 9px;
        padding: 14px 16px;
        transition: box-shadow 0.15s ease, border-color 0.15s ease;
      }
      .prj-card:hover {
        border-color: #0070f2;
        box-shadow: 0 3px 10px rgba(0, 112, 242, 0.08);
      }
      .prj-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 10px;
        border-bottom: 1px solid #eef2f6;
        padding-bottom: 8px;
      }
      .prj-title {
        font-size: 14px;
        font-weight: 700;
        color: #0a2e5c;
      }
      .prj-code {
        font-size: 11px;
        color: #5b6b7c;
        margin-top: 2px;
      }
      .bu-badge {
        background: #e8f2ff;
        color: #0070f2;
        font-size: 11px;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: 12px;
      }

      .slider-row {
        margin-bottom: 10px;
      }
      .slider-label {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        margin-bottom: 4px;
        color: #222b35;
      }
      .slider-label strong { color: #0070f2; }
      input[type="range"] {
        width: 100%;
        accent-color: #0070f2;
        cursor: pointer;
      }

      .prj-metrics {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
        background: #f8fafc;
        padding: 8px 10px;
        border-radius: 6px;
        margin-top: 8px;
        text-align: center;
      }
      .m-lbl { font-size: 10px; color: #5b6b7c; text-transform: uppercase; }
      .m-val { font-size: 13px; font-weight: 700; color: #0a2e5c; margin-top: 2px; }

      .toast {
        position: fixed;
        bottom: 16px;
        right: 16px;
        background: #0a2e5c;
        color: #fff;
        padding: 10px 16px;
        border-radius: 6px;
        font-size: 12px;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.25s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      }
      .toast.show { opacity: 1; }
    </style>

    <div class="header-bar">
      <div class="header-title">
        <h2>Simulador de Inversiones CAPEX &amp; Retorno Analítico</h2>
        <p>Modelo VECI_CAPEX · Planificación de Oficinas, Corners y Transformación Digital</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-reset" id="btnReset">Restaurar Budget Base</button>
        <button class="btn btn-sync" id="btnSync">Sincronizar con Modelo SAC</button>
      </div>
    </div>

    <div class="kpi-strip">
      <div class="kpi-card navy">
        <div class="kpi-label">CAPEX Total Simulado</div>
        <div class="kpi-value" id="kpiTotalCapex">1.400 k€</div>
        <div class="kpi-sub" id="kpiCapexDelta">Base Budget: 1.400 k€</div>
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

    <div class="budget-cap-box">
      <div class="cap-top">
        <span>Control de Techo Presupuestario (Budget Cap): <span id="capStatusText" style="color:#107e3e;">Dentro de Presupuesto (93,3%)</span></span>
        <div class="cap-input-group">
          <label for="budgetCapInput">Límite aprobado:</label>
          <input type="number" id="budgetCapInput" class="cap-input" value="1500" step="50" min="100" />
          <span>k€</span>
        </div>
      </div>
      <div class="progress-track">
        <div class="progress-fill" id="capProgressFill"></div>
      </div>
    </div>

    <div class="projects-grid" id="projectsGrid"></div>
    <div class="toast" id="toastMsg">Datos enviados al motor de planificación SAC</div>
  `;

  const DEFAULT_PROJECTS = [
    {
      id: "PRJ_FLAGSHIP",
      name: "Reforma Oficinas Flagship",
      bu: "BU1",
      buName: "Vacacional",
      time: "202601",
      units: 4,
      maxUnits: 15,
      unitCost: 120,
      maxCost: 250,
      usefulLife: 60,
      ttvPerUnit: 800
    },
    {
      id: "PRJ_CORNER_ECI",
      name: "Corners Centros El Corte Inglés",
      bu: "BU1",
      buName: "Vacacional",
      time: "202602",
      units: 10,
      maxUnits: 30,
      unitCost: 45,
      maxCost: 100,
      usefulLife: 60,
      ttvPerUnit: 450
    },
    {
      id: "PRJ_MOTOR_WEB",
      name: "Motor Reservas Web / App",
      bu: "BU3",
      buName: "Tour Operadores",
      time: "202601",
      units: 1,
      maxUnits: 5,
      unitCost: 280,
      maxCost: 500,
      usefulLife: 36,
      ttvPerUnit: 5000
    },
    {
      id: "PRJ_API_XML",
      name: "Integración XML Proveedores",
      bu: "BU4",
      buName: "Banco de Camas",
      time: "202603",
      units: 2,
      maxUnits: 10,
      unitCost: 95,
      maxCost: 200,
      usefulLife: 36,
      ttvPerUnit: 1200
    }
  ];

  class VeciCapexSimulator extends HTMLElement {
    constructor() {
      super();
      this._shadowRoot = this.attachShadow({ mode: "open" });
      this._shadowRoot.appendChild(template.content.cloneNode(true));
      this._props = { budgetCap: 1500, netMarginRate: 0.12 };
      this._projects = JSON.parse(JSON.stringify(DEFAULT_PROJECTS));
      this._lastChangedProjectId = "PRJ_FLAGSHIP";
      this._bindEvents();
      this._render();
    }

    onCustomWidgetBeforeUpdate(changedProperties) {
      this._props = { ...this._props, ...changedProperties };
    }

    onCustomWidgetAfterUpdate(changedProperties) {
      if (changedProperties.budgetCap !== undefined) {
        this._shadowRoot.getElementById("budgetCapInput").value = changedProperties.budgetCap;
      }
      this._recalculate();
    }

    _bindEvents() {
      this._shadowRoot.getElementById("budgetCapInput").addEventListener("input", (e) => {
        this._props.budgetCap = Number(e.target.value) || 1500;
        this._recalculate();
      });

      this._shadowRoot.getElementById("btnReset").addEventListener("click", () => {
        this._projects = JSON.parse(JSON.stringify(DEFAULT_PROJECTS));
        this._render();
        this._showToast("Escenario restaurado a Budget Base (1.400 k€)");
        this._dispatchSacEvent("onChange");
      });

      this._shadowRoot.getElementById("btnSync").addEventListener("click", () => {
        this._showToast("Sincronizando 4 proyectos con VECI_CAPEX...");
        this._dispatchSacEvent("onSyncToSac");
      });
    }

    _render() {
      const grid = this._shadowRoot.getElementById("projectsGrid");
      grid.innerHTML = "";

      this._projects.forEach((prj, idx) => {
        const card = document.createElement("div");
        card.className = "prj-card";
        card.innerHTML = `
          <div class="prj-head">
            <div>
              <div class="prj-title">${prj.name}</div>
              <div class="prj-code">${prj.id} · Vida útil: ${prj.usefulLife} meses · Inicio: ${prj.time}</div>
            </div>
            <span class="bu-badge">${prj.bu} · ${prj.buName}</span>
          </div>

          <div class="slider-row">
            <div class="slider-label">
              <span>Unidades / Sprints aprobados:</span>
              <strong id="lblUnits_${idx}">${prj.units} uds</strong>
            </div>
            <input type="range" min="0" max="${prj.maxUnits}" step="1" value="${prj.units}" data-idx="${idx}" data-type="units" />
          </div>

          <div class="slider-row">
            <div class="slider-label">
              <span>Coste unitario estimado:</span>
              <strong id="lblCost_${idx}">${prj.unitCost} k€</strong>
            </div>
            <input type="range" min="10" max="${prj.maxCost}" step="5" value="${prj.unitCost}" data-idx="${idx}" data-type="cost" />
          </div>

          <div class="prj-metrics">
            <div>
              <div class="m-lbl">CAPEX Proyecto</div>
              <div class="m-val" id="mCapex_${idx}">0 k€</div>
            </div>
            <div>
              <div class="m-lbl">Amort. Mensual</div>
              <div class="m-val" id="mAmort_${idx}">0,00 k€</div>
            </div>
            <div>
              <div class="m-lbl">Payback</div>
              <div class="m-val" id="mPayback_${idx}">0,0 m</div>
            </div>
          </div>
        `;
        grid.appendChild(card);
      });

      grid.querySelectorAll('input[type="range"]').forEach((slider) => {
        slider.addEventListener("input", (e) => {
          const idx = Number(e.target.dataset.idx);
          const type = e.target.dataset.type;
          const val = Number(e.target.value);
          if (type === "units") {
            this._projects[idx].units = val;
            this._shadowRoot.getElementById(`lblUnits_${idx}`).textContent = `${val} uds`;
          } else {
            this._projects[idx].unitCost = val;
            this._shadowRoot.getElementById(`lblCost_${idx}`).textContent = `${val} k€`;
          }
          this._lastChangedProjectId = this._projects[idx].id;
          this._recalculate();
        });

        slider.addEventListener("change", () => {
          this._dispatchSacEvent("onChange");
        });
      });

      this._recalculate();
    }

    _recalculate() {
      let totalCapex = 0;
      let totalAmort = 0;
      let totalTtv = 0;

      this._projects.forEach((prj, idx) => {
        const capex = prj.units * prj.unitCost;
        const amort = prj.usefulLife > 0 ? capex / prj.usefulLife : 0;
        const ttv = prj.units * prj.ttvPerUnit;
        const monthlyMargin = (ttv * this._props.netMarginRate) / 12;
        const payback = monthlyMargin > 0 ? capex / monthlyMargin : 0;

        totalCapex += capex;
        totalAmort += amort;
        totalTtv += ttv;

        this._shadowRoot.getElementById(`mCapex_${idx}`).textContent = `${capex.toLocaleString("es-ES")} k€`;
        this._shadowRoot.getElementById(`mAmort_${idx}`).textContent = `${amort.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} k€`;
        this._shadowRoot.getElementById(`mPayback_${idx}`).textContent = `${payback.toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m`;
      });

      const totalNetMargin = totalTtv * this._props.netMarginRate;
      const weightedPayback = totalNetMargin > 0 ? totalCapex / (totalNetMargin / 12) : 0;
      const delta = totalCapex - 1400;

      this._shadowRoot.getElementById("kpiTotalCapex").textContent = `${totalCapex.toLocaleString("es-ES")} k€`;
      this._shadowRoot.getElementById("kpiCapexDelta").textContent =
        delta === 0 ? "En línea con Budget Base (1.400 k€)" : `Desviación vs Budget: ${delta > 0 ? "+" : ""}${delta.toLocaleString("es-ES")} k€`;
      this._shadowRoot.getElementById("kpiTotalAmort").textContent = `${totalAmort.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} k€`;
      this._shadowRoot.getElementById("kpiTotalTtv").textContent = `${totalTtv.toLocaleString("es-ES")} k€`;
      this._shadowRoot.getElementById("kpiMargenNeto").textContent = `Margen Neto Est. (12%): ${totalNetMargin.toLocaleString("es-ES", { maximumFractionDigits: 0 })} k€`;
      this._shadowRoot.getElementById("kpiAvgPayback").textContent = `${weightedPayback.toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} meses`;

      // Update Budget Cap Bar
      const cap = this._props.budgetCap || 1500;
      const pct = Math.min((totalCapex / cap) * 100, 100);
      const realPct = (totalCapex / cap) * 100;
      const fill = this._shadowRoot.getElementById("capProgressFill");
      const statusTxt = this._shadowRoot.getElementById("capStatusText");

      fill.style.width = `${pct}%`;
      fill.classList.remove("warn", "over");

      if (realPct > 100) {
        fill.classList.add("over");
        statusTxt.style.color = "#bb0000";
        statusTxt.textContent = `EXCESO DE PRESUPUESTO (+${(totalCapex - cap).toLocaleString("es-ES")} k€ · ${realPct.toFixed(1)}%)`;
      } else if (realPct >= 90) {
        fill.classList.add("warn");
        statusTxt.style.color = "#d98200";
        statusTxt.textContent = `Cerca del límite (${realPct.toFixed(1)}% consumido)`;
      } else {
        statusTxt.style.color = "#107e3e";
        statusTxt.textContent = `Dentro de Presupuesto (${realPct.toFixed(1)}% consumido)`;
      }
    }

    _showToast(msg) {
      const toast = this._shadowRoot.getElementById("toastMsg");
      toast.textContent = msg;
      toast.classList.add("show");
      setTimeout(() => toast.classList.remove("show"), 2600);
    }

    _dispatchSacEvent(eventName) {
      this.dispatchEvent(new CustomEvent(eventName, {
        detail: {
          projectId: this._lastChangedProjectId
        }
      }));
    }

    // SAC Scripting Methods (Getters)
    getLastChangedProjectId() {
      return this._lastChangedProjectId;
    }

    getProjectUnits(projectId) {
      const p = this._projects.find((item) => item.id === projectId);
      return p ? p.units : 0;
    }

    getProjectUnitCost(projectId) {
      const p = this._projects.find((item) => item.id === projectId);
      return p ? p.unitCost : 0;
    }

    getTotalCapex() {
      return this._projects.reduce((acc, p) => acc + p.units * p.unitCost, 0);
    }
  }

  customElements.define("com-veci-capex-simulator", VeciCapexSimulator);
})();
