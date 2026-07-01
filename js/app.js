/* ==========================================================================
   APP
   Hash-based single-page router + all view rendering.
   Routes:
     #/                    -> dashboard (search + filters + grid)
     #/regulation/:id      -> regulation detail page
     #/roadmap             -> compliance roadmap generator
   ========================================================================== */

const SECTOR_LABELS = {
  "all-sectors": "All Sectors",
  fintech: "Fintech",
  banking: "Banking",
  telecoms: "Telecoms",
  government: "Government",
  insurance: "Insurance",
  energy: "Energy",
  healthcare: "Healthcare",
};

const TYPE_LABELS = {
  "data-protection": "Data Protection",
  "cybersecurity": "Cybersecurity",
  "identity-management": "Identity Management",
};

const SELECTABLE_SECTORS = Object.keys(SECTOR_LABELS).filter((s) => s !== "all-sectors");

// ---- Filter/search state (dashboard only) ----
const state = {
  query: "",
  sectors: new Set(),
  types: new Set(),
  impacts: new Set(),
  dateFrom: "",
  dateTo: "",
};

/* ---------------------------- Utilities ---------------------------- */

function regulationById(id) {
  return REGULATIONS.find((r) => r.id === id);
}

function formatDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "numeric" });
}

function sectorLabel(s) {
  return SECTOR_LABELS[s] || s;
}

function typeLabel(t) {
  return TYPE_LABELS[t] || t;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 2400);
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------------------------- Router ---------------------------- */

function router() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  const [route, param] = hash.split("/");

  document.querySelectorAll(".nav-tab").forEach((t) => t.classList.remove("active"));

  if (route === "roadmap") {
    setActiveTab("roadmap");
    showView("view-roadmap");
    renderRoadmapView();
  } else if (route === "regulation" && param) {
    showView("view-detail");
    renderDetailView(param);
  } else {
    setActiveTab("dashboard");
    showView("view-dashboard");
    renderDashboard();
  }
  window.scrollTo({ top: 0, behavior: "auto" });
}

function setActiveTab(name) {
  const el = document.querySelector(`.nav-tab[data-tab="${name}"]`);
  if (el) el.classList.add("active");
}

function showView(id) {
  ["view-dashboard", "view-detail", "view-roadmap"].forEach((v) => {
    document.getElementById(v).classList.toggle("hidden", v !== id);
  });
}

function goTo(hash) {
  window.location.hash = hash;
}

/* ---------------------------- Dashboard ---------------------------- */

function matchesFilters(reg) {
  const q = state.query.trim().toLowerCase();
  if (q) {
    const haystack = [
      reg.name,
      reg.issuing_body,
      reg.id,
      typeLabel(reg.type),
      ...reg.key_requirements,
      ...reg.sectors.map(sectorLabel),
    ]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(q)) return false;
  }

  if (state.sectors.size > 0) {
    const overlaps = reg.sectors.includes("all-sectors") || reg.sectors.some((s) => state.sectors.has(s));
    if (!overlaps) return false;
  }

  if (state.types.size > 0 && !state.types.has(reg.type)) return false;

  if (state.impacts.size > 0 && !state.impacts.has(reg.impact_score)) return false;

  if (state.dateFrom && reg.effective_date < state.dateFrom) return false;
  if (state.dateTo && reg.effective_date > state.dateTo) return false;

  return true;
}

function renderDashboard() {
  renderFilters();
  renderGrid();
}

function renderFilters() {
  const container = document.getElementById("filters");

  const sectorCounts = {};
  SELECTABLE_SECTORS.forEach((s) => (sectorCounts[s] = 0));
  REGULATIONS.forEach((r) => {
    if (r.sectors.includes("all-sectors")) {
      SELECTABLE_SECTORS.forEach((s) => sectorCounts[s]++);
    } else {
      r.sectors.forEach((s) => {
        if (sectorCounts[s] !== undefined) sectorCounts[s]++;
      });
    }
  });

  const typeCounts = {};
  REGULATIONS.forEach((r) => (typeCounts[r.type] = (typeCounts[r.type] || 0) + 1));

  container.innerHTML = `
    <h2>// Filters</h2>

    <div class="filter-group">
      <label class="group-label">Sector</label>
      ${SELECTABLE_SECTORS.map(
        (s) => `
        <label class="filter-option">
          <input type="checkbox" data-filter="sector" value="${s}" ${state.sectors.has(s) ? "checked" : ""}/>
          ${sectorLabel(s)}
          <span class="count">${sectorCounts[s]}</span>
        </label>`
      ).join("")}
    </div>

    <div class="filter-group">
      <label class="group-label">Regulation Type</label>
      ${Object.keys(TYPE_LABELS)
        .map(
          (t) => `
        <label class="filter-option">
          <input type="checkbox" data-filter="type" value="${t}" ${state.types.has(t) ? "checked" : ""}/>
          ${typeLabel(t)}
          <span class="count">${typeCounts[t] || 0}</span>
        </label>`
        )
        .join("")}
    </div>

    <div class="filter-group">
      <label class="group-label">Impact Score</label>
      <div class="impact-scale">
        ${[1, 2, 3, 4, 5]
          .map(
            (n) => `<button type="button" class="impact-dot-btn ${state.impacts.has(n) ? "active" : ""}" data-impact="${n}">${n}</button>`
          )
          .join("")}
      </div>
    </div>

    <div class="filter-group">
      <label class="group-label">Effective From</label>
      <input type="date" class="date-select" id="filter-date-from" value="${state.dateFrom}" />
    </div>
    <div class="filter-group">
      <label class="group-label">Effective To</label>
      <input type="date" class="date-select" id="filter-date-to" value="${state.dateTo}" />
    </div>

    <button class="btn-clear" id="clear-filters">Clear all filters</button>
  `;

  container.querySelectorAll('input[data-filter="sector"]').forEach((cb) => {
    cb.addEventListener("change", () => {
      cb.checked ? state.sectors.add(cb.value) : state.sectors.delete(cb.value);
      renderGrid();
      updateResultCount();
    });
  });
  container.querySelectorAll('input[data-filter="type"]').forEach((cb) => {
    cb.addEventListener("change", () => {
      cb.checked ? state.types.add(cb.value) : state.types.delete(cb.value);
      renderGrid();
      updateResultCount();
    });
  });
  container.querySelectorAll(".impact-dot-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const n = Number(btn.dataset.impact);
      state.impacts.has(n) ? state.impacts.delete(n) : state.impacts.add(n);
      btn.classList.toggle("active");
      renderGrid();
      updateResultCount();
    });
  });
  document.getElementById("filter-date-from").addEventListener("change", (e) => {
    state.dateFrom = e.target.value;
    renderGrid();
    updateResultCount();
  });
  document.getElementById("filter-date-to").addEventListener("change", (e) => {
    state.dateTo = e.target.value;
    renderGrid();
    updateResultCount();
  });
  document.getElementById("clear-filters").addEventListener("click", () => {
    state.sectors.clear();
    state.types.clear();
    state.impacts.clear();
    state.dateFrom = "";
    state.dateTo = "";
    state.query = "";
    document.getElementById("search-input").value = "";
    renderFilters();
    renderGrid();
    updateResultCount();
  });
}

function regCardHTML(reg) {
  return `
    <article class="reg-card" tabindex="0" role="button" data-id="${reg.id}" aria-label="${escapeHtml(reg.name)}">
      <div class="term-titlebar">
        <span class="term-dot red"></span>
        <span class="term-dot amber"></span>
        <span class="term-dot green"></span>
        <span class="term-path">~/regulations/${reg.id}.reg</span>
      </div>
      <div class="reg-card-body">
        <div class="reg-card-top">
          <div>
            <p class="reg-name">${escapeHtml(reg.name)}</p>
            <p class="reg-issuer">${escapeHtml(reg.issuing_body)}</p>
          </div>
          <span class="impact-badge" data-level="${reg.impact_score}">IMPACT ${reg.impact_score}</span>
        </div>
        <div class="reg-sectors">
          ${reg.sectors.map((s) => `<span class="chip">${sectorLabel(s)}</span>`).join("")}
        </div>
        <div class="reg-meta">
          <span>eff. ${reg.effective_date}</span>
          <span>${typeLabel(reg.type)}</span>
        </div>
      </div>
    </article>
  `;
}

function renderGrid() {
  const grid = document.getElementById("reg-grid");
  const matches = REGULATIONS.filter(matchesFilters);

  if (matches.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <span class="glyph">¯\\_(ツ)_/¯</span>
        no_regulations_found.exe<br/>
        <span style="font-size:11px;">try widening your filters or clearing the search</span>
      </div>`;
  } else {
    grid.innerHTML = matches.map(regCardHTML).join("");
    grid.querySelectorAll(".reg-card").forEach((card) => {
      card.addEventListener("click", () => goTo(`#/regulation/${card.dataset.id}`));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          goTo(`#/regulation/${card.dataset.id}`);
        }
      });
    });
  }
  updateResultCount(matches.length);
}

function updateResultCount(n) {
  const count = n !== undefined ? n : REGULATIONS.filter(matchesFilters).length;
  document.getElementById("result-count").textContent = `${count} result${count === 1 ? "" : "s"}`;
}

/* ---------------------------- Detail view ---------------------------- */

function renderDetailView(id) {
  const reg = regulationById(id);
  const root = document.getElementById("view-detail");
  if (!reg) {
    root.innerHTML = `<div class="detail-page"><p>Regulation not found.</p><button class="btn" onclick="goTo('#/')">← Back to dashboard</button></div>`;
    return;
  }

  const checklistState = Storage.getChecklist(reg.id, reg.compliance_checklist.length);
  const doneCount = checklistState.filter(Boolean).length;
  const pct = Math.round((doneCount / reg.compliance_checklist.length) * 100);

  const related = reg.related_regulations.map((rid) => regulationById(rid)).filter(Boolean);

  root.innerHTML = `
    <div class="detail-page">
      <button class="back-link" onclick="goTo('#/')">&larr; back to dashboard</button>
      <div class="detail-window">
        <div class="term-titlebar">
          <span class="term-dot red"></span><span class="term-dot amber"></span><span class="term-dot green"></span>
          <span class="term-path">~/regulations/${reg.id}.reg</span>
        </div>

        <div class="detail-header">
          <div class="detail-id">${reg.id}</div>
          <h1 class="detail-title">${escapeHtml(reg.name)}</h1>
          <p class="detail-issuer">${escapeHtml(reg.issuing_body)}</p>
        </div>

        <div class="detail-facts">
          <div class="fact"><div class="label">Effective Date</div><div class="value">${formatDate(reg.effective_date)}</div></div>
          <div class="fact"><div class="label">Last Amended</div><div class="value">${formatDate(reg.last_amended)}</div></div>
          <div class="fact"><div class="label">Type</div><div class="value">${typeLabel(reg.type)}</div></div>
          <div class="fact"><div class="label">Who's Affected</div><div class="value" style="font-family: var(--font-body); font-size:13px;">${escapeHtml(
            reg.who_affected
          )}</div></div>
        </div>

        <div class="detail-section">
          <h3>Impact Score</h3>
          <div class="impact-meter">
            <div class="impact-bars">
              ${[1, 2, 3, 4, 5]
                .map((n) => `<div class="impact-bar ${n <= reg.impact_score ? "filled" : ""}"></div>`)
                .join("")}
            </div>
            <span class="impact-label">${reg.impact_score}/5 — ${
    reg.impact_score >= 5 ? "Critical" : reg.impact_score >= 4 ? "High" : reg.impact_score >= 3 ? "Moderate" : "Low"
  } priority</span>
          </div>
        </div>

        <div class="detail-section">
          <h3>Key Requirements</h3>
          <ul class="req-list">
            ${reg.key_requirements.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}
          </ul>
        </div>

        <div class="detail-section">
          <h3>Applies To</h3>
          <div class="reg-sectors">${reg.sectors.map((s) => `<span class="chip">${sectorLabel(s)}</span>`).join("")}</div>
        </div>

        <div class="detail-section">
          <h3>Compliance Checklist</h3>
          <div class="checklist-progress-row">
            <span class="progress-text" id="progress-count">${doneCount}/${reg.compliance_checklist.length}</span>
            <div class="progress-track"><div class="progress-fill" id="progress-fill" style="width:${pct}%"></div></div>
            <span class="progress-text">${pct}%</span>
          </div>
          <ul class="checklist" id="checklist">
            ${reg.compliance_checklist
              .map(
                (item, i) => `
              <li class="${checklistState[i] ? "checked" : ""}" data-idx="${i}">
                <input type="checkbox" id="chk-${i}" ${checklistState[i] ? "checked" : ""}/>
                <label for="chk-${i}">${escapeHtml(item)}</label>
              </li>`
              )
              .join("")}
          </ul>
        </div>

        ${
          related.length
            ? `<div class="detail-section">
                <h3>Related Regulations</h3>
                <div class="related-links">
                  ${related
                    .map((r) => `<button class="related-pill" data-id="${r.id}">${r.id} — ${escapeHtml(r.name)}</button>`)
                    .join("")}
                </div>
              </div>`
            : ""
        }

        <div class="detail-section">
          <h3>External Resources</h3>
          <div class="resource-links">
            ${reg.resources.map((url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${url.replace(/^https?:\/\//, "")}</a>`).join("")}
          </div>
        </div>

        <div class="detail-actions">
          <button class="btn btn-primary" id="export-single-pdf">Export as PDF</button>
        </div>
      </div>
    </div>
  `;

  root.querySelectorAll(".checklist input[type='checkbox']").forEach((cb) => {
    cb.addEventListener("change", () => {
      const li = cb.closest("li");
      const idx = Number(li.dataset.idx);
      Storage.setChecklistItem(reg.id, idx, cb.checked, reg.compliance_checklist.length);
      li.classList.toggle("checked", cb.checked);
      const newDone = Storage.getCompletionCount(reg.id, reg.compliance_checklist.length);
      const newPct = Math.round((newDone / reg.compliance_checklist.length) * 100);
      document.getElementById("progress-count").textContent = `${newDone}/${reg.compliance_checklist.length}`;
      document.getElementById("progress-fill").style.width = `${newPct}%`;
      document.querySelector(".checklist-progress-row .progress-text:last-child").textContent = `${newPct}%`;
    });
  });

  root.querySelectorAll(".related-pill").forEach((btn) => {
    btn.addEventListener("click", () => goTo(`#/regulation/${btn.dataset.id}`));
  });

  document.getElementById("export-single-pdf").addEventListener("click", () => {
    const orgName = Storage.getOrgProfile().name;
    PDF.exportRegulation(reg, orgName);
    showToast(`Exported ${reg.id}-compliance-report.pdf`);
  });
}

/* ---------------------------- Roadmap generator ---------------------------- */

function renderRoadmapView() {
  const root = document.getElementById("view-roadmap");
  const profile = Storage.getOrgProfile();

  root.innerHTML = `
    <div class="roadmap-page">
      <h1 style="margin-bottom:6px;">Compliance Roadmap Generator</h1>
      <p class="roadmap-intro"><span class="prompt">$</span> select a sector to auto-generate a prioritized, exportable compliance checklist</p>

      <div class="roadmap-form">
        <div class="field">
          <label for="org-name">Organization Name</label>
          <input type="text" id="org-name" placeholder="e.g. Nova Fintech Ltd" value="${escapeHtml(profile.name || "")}" />
        </div>
        <div class="field">
          <label for="org-sector">Sector</label>
          <select id="org-sector">
            <option value="">Select a sector…</option>
            ${SELECTABLE_SECTORS.map(
              (s) => `<option value="${s}" ${profile.sector === s ? "selected" : ""}>${sectorLabel(s)}</option>`
            ).join("")}
          </select>
        </div>
        <div class="field">
          <button class="btn btn-primary" id="generate-roadmap" style="width:100%;">Generate Roadmap</button>
        </div>
      </div>

      <div id="roadmap-results"></div>
    </div>
  `;

  const renderResults = () => {
    const sector = document.getElementById("org-sector").value;
    const orgName = document.getElementById("org-name").value.trim();
    Storage.setOrgProfile({ name: orgName, sector });

    const resultsEl = document.getElementById("roadmap-results");
    if (!sector) {
      resultsEl.innerHTML = "";
      return;
    }

    const applicable = REGULATIONS.filter((r) => r.sectors.includes("all-sectors") || r.sectors.includes(sector)).sort(
      (a, b) => b.impact_score - a.impact_score || a.name.localeCompare(b.name)
    );

    if (applicable.length === 0) {
      resultsEl.innerHTML = `<div class="empty-roadmap">No regulations found for this sector yet.</div>`;
      return;
    }

    const totalChecklistItems = applicable.reduce((sum, r) => sum + r.compliance_checklist.length, 0);
    const totalDone = applicable.reduce((sum, r) => sum + Storage.getCompletionCount(r.id, r.compliance_checklist.length), 0);

    resultsEl.innerHTML = `
      <div class="roadmap-summary">
        <span><strong>${applicable.length}</strong> applicable regulation${applicable.length === 1 ? "" : "s"}</span>
        <span><strong>${totalDone}/${totalChecklistItems}</strong> checklist items complete</span>
        <span>sector: <strong>${sectorLabel(sector)}</strong></span>
      </div>
      <div class="roadmap-list">
        ${applicable
          .map((reg, i) => {
            const done = Storage.getCompletionCount(reg.id, reg.compliance_checklist.length);
            return `
            <div class="roadmap-item">
              <div class="roadmap-item-head">
                <div><span class="roadmap-rank">#${i + 1}</span><h4 style="display:inline-block;">${escapeHtml(reg.name)}</h4></div>
                <span class="impact-badge" data-level="${reg.impact_score}">IMPACT ${reg.impact_score}</span>
              </div>
              <p class="reg-issuer">${escapeHtml(reg.issuing_body)} · eff. ${reg.effective_date}</p>
              <p class="roadmap-item-body">${done}/${reg.compliance_checklist.length} checklist items complete</p>
              <button class="btn" data-id="${reg.id}" style="margin-top:8px;">View details</button>
            </div>`;
          })
          .join("")}
      </div>
      <div class="roadmap-actions">
        <button class="btn btn-primary" id="export-roadmap-pdf">Export Roadmap as PDF</button>
      </div>
    `;

    resultsEl.querySelectorAll(".roadmap-item .btn").forEach((btn) => {
      btn.addEventListener("click", () => goTo(`#/regulation/${btn.dataset.id}`));
    });

    document.getElementById("export-roadmap-pdf").addEventListener("click", () => {
      PDF.exportRoadmap(applicable, orgName, sectorLabel(sector));
      showToast("Roadmap PDF exported");
    });
  };

  document.getElementById("generate-roadmap").addEventListener("click", renderResults);
  if (profile.sector) renderResults();
}

/* ---------------------------- Bootstrap ---------------------------- */

function initHeader() {
  document.getElementById("search-input").addEventListener("input", (e) => {
    state.query = e.target.value;
    const onDashboard = !window.location.hash || window.location.hash === "#/" || window.location.hash === "#";
    if (!onDashboard) {
      goTo("#/");
    } else {
      renderGrid();
    }
  });

  document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.addEventListener("click", () => goTo(tab.dataset.tab === "dashboard" ? "#/" : `#/${tab.dataset.tab}`));
  });

  document.getElementById("brand").addEventListener("click", () => goTo("#/"));

  const toggle = document.getElementById("filters-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      document.getElementById("filters").classList.toggle("open");
    });
  }
}

window.addEventListener("hashchange", router);
window.addEventListener("DOMContentLoaded", () => {
  initHeader();
  router();
});
