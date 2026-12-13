window.PrepHire = window.PrepHire || {};
window.PrepHire.views = window.PrepHire.views || {};

window.PrepHire.views.companies = function (params = {}) {
  const { escapeHtml, openModal, closeModal, navigate } = window.PrepHire;
  const companies = window.PREPHIRE_DATA.companies || [];

  const filterState = {
    search: "",
    category: "all"
  };

  function openCompanyModal(companyId) {
    const c = companies.find((item) => item.id === companyId);
    if (!c) return;

    const headerHtml = `
      <div style="display:flex;align-items:center;gap:14px;">
        <div class="company-avatar" style="background:${escapeHtml(c.color)};">${escapeHtml(c.name[0])}</div>
        <div>
          <h2 style="margin:0;font-size:1.2rem;">${escapeHtml(c.name)}</h2>
          <div style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(c.category)} • ${escapeHtml(c.mode)}</div>
        </div>
      </div>
    `;

    const patternRows = c.examPattern
      .map(
        (r) => `
        <tr>
          <td><strong>${escapeHtml(r.round)}</strong></td>
          <td>${escapeHtml(r.sections)}</td>
          <td>${escapeHtml(r.duration)}</td>
          <td><span class="badge ${r.negativeMarking.startsWith("Yes") ? "badge-danger" : "badge-neutral"}">${escapeHtml(r.negativeMarking)}</span></td>
          <td style="color:var(--text-secondary);">${escapeHtml(r.notes)}</td>
        </tr>
      `
      )
      .join("");

    const syllabusBlock = (title, items) => `
      <div class="card" style="padding:14px;background:var(--bg-elevated);">
        <div style="font-weight:700;font-size:0.88rem;margin-bottom:8px;">${escapeHtml(title)}</div>
        <ul style="margin:0;padding-left:18px;font-size:0.83rem;color:var(--text-secondary);">
          ${items.map((x) => `<li style="margin-bottom:4px;">${escapeHtml(x)}</li>`).join("")}
        </ul>
      </div>
    `;

    const bodyHtml = `
      <div style="margin-bottom:16px;">
        <div class="stat-label" style="margin-bottom:6px;">Roles &amp; Compensation Bands</div>
        <div class="tag-row">
          ${c.roles.map((r) => `<span class="badge badge-accent">${escapeHtml(r)}</span>`).join("")}
        </div>
      </div>

      <div class="card" style="margin-bottom:18px;background:var(--bg-elevated);">
        <h3 style="margin:0 0 10px;font-size:1rem;">Eligibility Criteria</h3>
        <div class="grid-2" style="gap:10px;font-size:0.84rem;">
          <div><strong>Academics / CGPA:</strong> <span style="color:var(--text-secondary);">${escapeHtml(c.eligibility.academics)}</span></div>
          <div><strong>Backlogs Policy:</strong> <span style="color:var(--text-secondary);">${escapeHtml(c.eligibility.backlogs)}</span></div>
          <div><strong>Gap Years:</strong> <span style="color:var(--text-secondary);">${escapeHtml(c.eligibility.gapYears)}</span></div>
          <div><strong>Eligible Branches:</strong> <span style="color:var(--text-secondary);">${escapeHtml(c.eligibility.branches)}</span></div>
        </div>
      </div>

      <h3 style="margin:0 0 10px;font-size:1rem;">Exam Pattern &amp; Selection Rounds</h3>
      <div class="data-table-wrap" style="margin-bottom:18px;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Round</th>
              <th>Sections / Format</th>
              <th>Duration</th>
              <th>Negative Marking</th>
              <th>Key Notes</th>
            </tr>
          </thead>
          <tbody>${patternRows}</tbody>
        </table>
      </div>

      <h3 style="margin:0 0 10px;font-size:1rem;">Detailed Syllabus</h3>
      <div class="grid-3" style="gap:12px;margin-bottom:18px;">
        ${syllabusBlock("Aptitude & Reasoning", c.syllabus.aptitude)}
        ${syllabusBlock("Coding & DSA", c.syllabus.coding)}
        ${syllabusBlock("Technical & CS Core", c.syllabus.technical)}
      </div>

      <div class="formula-box">
        <strong>Winning Strategy Tips for ${escapeHtml(c.name)}:</strong>
        <ul style="margin:6px 0 0;padding-left:18px;">
          ${c.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}
        </ul>
      </div>

      <div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:16px;">
        <button class="btn btn-secondary" id="compModalToDsa">Practice DSA Sheet</button>
        <button class="btn btn-primary" id="compModalToJobs">See Jobs at ${escapeHtml(c.name.split(" ")[0])} →</button>
      </div>
    `;

    openModal(headerHtml, bodyHtml);

    document.getElementById("compModalToDsa").onclick = () => {
      closeModal();
      navigate("dsa", { search: c.name.split(" ")[0] });
    };
    document.getElementById("compModalToJobs").onclick = () => {
      closeModal();
      navigate("jobs", { search: c.name.split(" ")[0] });
    };
  }

  function render() {
    const categories = ["all", ...new Set(companies.map((c) => c.category))];

    const filtered = companies.filter((c) => {
      if (filterState.category !== "all" && c.category !== filterState.category) return false;
      if (filterState.search) {
        const q = filterState.search.toLowerCase();
        const hay = `${c.name} ${c.category} ${c.roles.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const catButtons = categories
      .map(
        (cat) => `
        <button class="tab-btn ${filterState.category === cat ? "active" : ""}" data-comp-cat="${escapeHtml(cat)}">
          ${cat === "all" ? "All Companies" : escapeHtml(cat)}
        </button>
      `
      )
      .join("");

    const cardsHtml = filtered.length
      ? filtered
          .map(
            (c) => `
            <article class="card card-hover company-card">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
                <div style="display:flex;align-items:center;gap:12px;">
                  <div class="company-avatar" style="background:${escapeHtml(c.color)};">${escapeHtml(c.name[0])}</div>
                  <div>
                    <h3 style="margin:0;font-size:1.05rem;">${escapeHtml(c.name)}</h3>
                    <div style="font-size:0.8rem;color:var(--text-secondary);">${escapeHtml(c.category)}</div>
                  </div>
                </div>
                <span class="badge badge-accent">${c.examPattern.length} Rounds</span>
              </div>

              <div class="tag-row">
                ${c.roles.map((r) => `<span class="badge badge-neutral">${escapeHtml(r)}</span>`).join("")}
              </div>

              <div style="font-size:0.83rem;color:var(--text-secondary);">
                <strong>Eligibility:</strong> ${escapeHtml(c.eligibility.academics)}
              </div>
              <div style="font-size:0.83rem;color:var(--text-secondary);">
                <strong>Pattern:</strong> ${c.examPattern.map((r) => escapeHtml(r.round)).join(" → ")}
              </div>

              <div style="margin-top:auto;padding-top:8px;display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:0.77rem;color:var(--text-muted);">${c.syllabus.coding.length + c.syllabus.technical.length} syllabus modules</span>
                <button class="btn btn-primary btn-sm" data-open-comp="${escapeHtml(c.id)}">Full Hiring Guide →</button>
              </div>
            </article>
          `
          )
          .join("")
      : `<div class="empty-state" style="grid-column:1/-1;"><h3>No matching companies found</h3><p>Try a different keyword or category.</p></div>`;

    const root = document.getElementById("viewRoot");
    root.innerHTML = `
      <div class="section-header">
        <div class="tabs-bar">${catButtons}</div>
      </div>

      <div class="filter-bar">
        <input class="input" id="companySearchInput" type="search" placeholder="Search company (e.g. TCS, Amazon, Infosys) or role..." value="${escapeHtml(filterState.search)}" />
      </div>

      <div class="grid-3">${cardsHtml}</div>
    `;

    root.querySelectorAll("[data-comp-cat]").forEach((btn) => {
      btn.onclick = () => {
        filterState.category = btn.dataset.compCat;
        render();
      };
    });

    const searchInput = document.getElementById("companySearchInput");
    searchInput.oninput = (e) => {
      filterState.search = e.target.value;
      render();
      const el = document.getElementById("companySearchInput");
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    };

    root.querySelectorAll("[data-open-comp]").forEach((btn) => {
      btn.onclick = () => openCompanyModal(btn.dataset.openComp);
    });
  }

  render();
  if (params.openCompanyId) {
    openCompanyModal(params.openCompanyId);
  }
};
