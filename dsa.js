window.PrepHire = window.PrepHire || {};
window.PrepHire.views = window.PrepHire.views || {};

window.PrepHire.views.dsa = function (params = {}) {
  const { escapeHtml, state, openModal, showToast, getAllDsaProblems } = window.PrepHire;
  const topics = window.PREPHIRE_DATA.dsaTopics || [];

  const filterState = {
    search: params.search || "",
    difficulty: "all",
    status: "all"
  };

  function diffBadge(diff) {
    if (diff === "Easy") return "badge-success";
    if (diff === "Medium") return "badge-warning";
    return "badge-danger";
  }

  function openProblemModal(problemId) {
    const all = getAllDsaProblems();
    const p = all.find((x) => x.id === problemId);
    if (!p) return;
    const s = state.get();
    const isSolved = s.solvedDsa.includes(p.id);
    const isStarred = s.starredDsa.includes(p.id);
    const note = s.dsaNotes[p.id] || "";

    const headerHtml = `
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
          <span class="badge ${diffBadge(p.difficulty)}">${escapeHtml(p.difficulty)}</span>
          <span class="badge badge-accent">${escapeHtml(p.pattern)}</span>
          <span class="badge badge-neutral">${escapeHtml(p.topicTitle)}</span>
        </div>
        <h2 style="margin:0;font-size:1.18rem;">${escapeHtml(p.title)}</h2>
      </div>
    `;

    const bodyHtml = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
        <div class="tag-row">
          ${p.companies.map((c) => `<span class="badge badge-neutral">${escapeHtml(c)}</span>`).join("")}
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn ${isStarred ? "btn-primary" : "btn-secondary"} btn-sm" id="modalDsaStarBtn">
            ${isStarred ? "★ Marked for Revision" : "☆ Mark Revision"}
          </button>
          <button class="btn ${isSolved ? "btn-success" : "btn-primary"} btn-sm" id="modalDsaSolveBtn">
            ${isSolved ? "✓ Solved" : "Mark as Solved"}
          </button>
        </div>
      </div>

      <div class="formula-box" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <strong>Need a nudge?</strong>
          <button class="btn btn-secondary btn-sm" id="revealHintBtn">Show Hint</button>
        </div>
        <div id="hintContent" class="hidden" style="margin-top:8px;color:var(--text-secondary);">
          ${escapeHtml(p.hint)}
        </div>
      </div>

      <div class="card" style="background:var(--bg-elevated);margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <strong>Optimal Approach &amp; Complexity</strong>
          <span class="badge badge-info">${escapeHtml(p.complexity)}</span>
        </div>
        <p style="margin:0;font-size:0.86rem;color:var(--text-secondary);">${escapeHtml(p.approach)}</p>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <strong style="font-size:0.9rem;">Reference Solution</strong>
        <button class="btn btn-secondary btn-sm" id="copyCodeBtn">Copy Code</button>
      </div>
      <pre class="code-block" id="problemCodeBlock">${escapeHtml(p.code)}</pre>

      <div style="margin-top:16px;">
        <label style="display:block;font-weight:700;font-size:0.88rem;margin-bottom:6px;" for="dsaPersonalNote">Personal Revision Notes</label>
        <textarea id="dsaPersonalNote" class="textarea full-width" rows="3" placeholder="Jot down edge cases, mistakes to avoid, or alternative approaches...">${escapeHtml(note)}</textarea>
        <div style="display:flex;justify-content:flex-end;margin-top:8px;">
          <button class="btn btn-secondary btn-sm" id="saveDsaNoteBtn">Save Note</button>
        </div>
      </div>
    `;

    openModal(headerHtml, bodyHtml);

    document.getElementById("revealHintBtn").onclick = (e) => {
      const box = document.getElementById("hintContent");
      box.classList.toggle("hidden");
      e.target.textContent = box.classList.contains("hidden") ? "Show Hint" : "Hide Hint";
    };

    document.getElementById("copyCodeBtn").onclick = () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(p.code).then(() => showToast("Code copied to clipboard!", "success"));
      } else {
        showToast("Copy supported in modern HTTPS/localhost contexts", "info");
      }
    };

    document.getElementById("modalDsaSolveBtn").onclick = () => {
      toggleSolved(p.id);
      openProblemModal(p.id);
    };

    document.getElementById("modalDsaStarBtn").onclick = () => {
      toggleStarred(p.id);
      openProblemModal(p.id);
    };

    document.getElementById("saveDsaNoteBtn").onclick = () => {
      const val = document.getElementById("dsaPersonalNote").value.trim();
      if (val) s.dsaNotes[p.id] = val;
      else delete s.dsaNotes[p.id];
      state.save();
      showToast("Personal note saved!", "success");
      render();
    };
  }

  function toggleSolved(id) {
    const s = state.get();
    const idx = s.solvedDsa.indexOf(id);
    if (idx >= 0) s.solvedDsa.splice(idx, 1);
    else {
      s.solvedDsa.push(id);
      showToast("Problem marked as solved!", "success");
    }
    state.save();
    render();
  }

  function toggleStarred(id) {
    const s = state.get();
    const idx = s.starredDsa.indexOf(id);
    if (idx >= 0) s.starredDsa.splice(idx, 1);
    else s.starredDsa.push(id);
    state.save();
    render();
  }

  function toggleTopicOpen(topicId) {
    const s = state.get();
    const idx = s.openDsaTopics.indexOf(topicId);
    if (idx >= 0) s.openDsaTopics.splice(idx, 1);
    else s.openDsaTopics.push(topicId);
    state.save();
    render();
  }

  function render() {
    const s = state.get();
    const all = getAllDsaProblems();
    const total = all.length;
    const solvedTotal = all.filter((p) => s.solvedDsa.includes(p.id)).length;
    const totalPct = total ? Math.round((solvedTotal / total) * 100) : 0;

    const countByDiff = (d) => {
      const subset = all.filter((p) => p.difficulty === d);
      const done = subset.filter((p) => s.solvedDsa.includes(p.id)).length;
      return { done, total: subset.length };
    };
    const easy = countByDiff("Easy");
    const med = countByDiff("Medium");
    const hard = countByDiff("Hard");

    const matchesFilter = (p) => {
      if (filterState.difficulty !== "all" && p.difficulty !== filterState.difficulty) return false;
      const isSolved = s.solvedDsa.includes(p.id);
      const isStarred = s.starredDsa.includes(p.id);
      if (filterState.status === "solved" && !isSolved) return false;
      if (filterState.status === "unsolved" && isSolved) return false;
      if (filterState.status === "starred" && !isStarred) return false;
      if (filterState.search) {
        const q = filterState.search.toLowerCase();
        const hay = `${p.title} ${p.pattern} ${p.companies.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    };

    const forceExpand = Boolean(filterState.search || filterState.difficulty !== "all" || filterState.status !== "all");

    const topicsHtml = topics
      .map((topic) => {
        const filteredProblems = topic.problems.filter(matchesFilter);
        if (forceExpand && filteredProblems.length === 0) return "";

        const topicSolved = topic.problems.filter((p) => s.solvedDsa.includes(p.id)).length;
        const topicPct = topic.problems.length ? Math.round((topicSolved / topic.problems.length) * 100) : 0;
        const isOpen = forceExpand || s.openDsaTopics.includes(topic.id);

        const rowsHtml = filteredProblems
          .map((p) => {
            const solved = s.solvedDsa.includes(p.id);
            const starred = s.starredDsa.includes(p.id);
            const hasNote = Boolean(s.dsaNotes[p.id]);
            return `
              <tr>
                <td style="width:42px;">
                  <input type="checkbox" class="dsa-check" data-dsa-check="${escapeHtml(p.id)}" ${solved ? "checked" : ""} aria-label="Mark ${escapeHtml(p.title)} solved" />
                </td>
                <td style="width:42px;">
                  <button class="star-btn ${starred ? "active" : ""}" data-dsa-star="${escapeHtml(p.id)}" title="Mark for revision">${starred ? "★" : "☆"}</button>
                </td>
                <td>
                  <div style="font-weight:600;">
                    <button type="button" data-dsa-open="${escapeHtml(p.id)}" style="background:none;border:none;padding:0;font:inherit;font-weight:600;color:var(--text-primary);cursor:pointer;text-align:left;">${escapeHtml(p.title)}</button>
                    ${hasNote ? `<span class="badge badge-info" style="margin-left:6px;">Note</span>` : ""}
                  </div>
                  <div style="font-size:0.76rem;color:var(--text-muted);">${escapeHtml(p.pattern)}</div>
                </td>
                <td><span class="badge ${diffBadge(p.difficulty)}">${escapeHtml(p.difficulty)}</span></td>
                <td>
                  <div class="tag-row">
                    ${p.companies.slice(0, 3).map((c) => `<span class="badge badge-neutral">${escapeHtml(c)}</span>`).join("")}
                  </div>
                </td>
                <td style="text-align:right;">
                  <button class="btn btn-secondary btn-sm" data-dsa-open="${escapeHtml(p.id)}">Solution &amp; Notes</button>
                </td>
              </tr>
            `;
          })
          .join("");

        return `
          <div class="dsa-topic-card">
            <button class="dsa-topic-header" data-toggle-topic="${escapeHtml(topic.id)}">
              <div class="dsa-topic-title-wrap">
                <strong style="font-size:0.98rem;">${escapeHtml(topic.title)}</strong>
                <span class="badge ${topicSolved === topic.problems.length ? "badge-success" : "badge-neutral"}">${topicSolved} / ${topic.problems.length}</span>
                <span style="font-size:0.8rem;color:var(--text-muted);">${escapeHtml(topic.description)}</span>
              </div>
              <div style="display:flex;align-items:center;gap:12px;min-width:140px;">
                <div class="progress-track" style="width:90px;"><div class="progress-fill success" style="width:${topicPct}%"></div></div>
                <span style="font-size:0.85rem;color:var(--text-secondary);">${isOpen ? "▾" : "▸"}</span>
              </div>
            </button>
            ${
              isOpen
                ? `<div class="dsa-topic-body">
                    <div class="data-table-wrap" style="border:none;border-radius:0;">
                      <table class="data-table">
                        <thead>
                          <tr>
                            <th>Done</th>
                            <th>Rev</th>
                            <th>Problem &amp; Pattern</th>
                            <th>Difficulty</th>
                            <th>Asked At</th>
                            <th style="text-align:right;">Action</th>
                          </tr>
                        </thead>
                        <tbody>${rowsHtml}</tbody>
                      </table>
                    </div>
                  </div>`
                : ""
            }
          </div>
        `;
      })
      .join("");

    const root = document.getElementById("viewRoot");
    root.innerHTML = `
      <div class="grid-4" style="margin-bottom:20px;">
        <div class="card stat-card">
          <span class="stat-label">Total Progress</span>
          <span class="stat-value">${solvedTotal} <small style="font-size:0.95rem;color:var(--text-muted);font-weight:500;">/ ${total}</small></span>
          <div class="progress-track"><div class="progress-fill success" style="width:${totalPct}%"></div></div>
        </div>
        <div class="card stat-card">
          <span class="stat-label">Easy</span>
          <span class="stat-value" style="color:var(--success);">${easy.done} <small style="font-size:0.95rem;color:var(--text-muted);font-weight:500;">/ ${easy.total}</small></span>
          <span class="stat-sub">Foundational confidence</span>
        </div>
        <div class="card stat-card">
          <span class="stat-label">Medium</span>
          <span class="stat-value" style="color:var(--warning);">${med.done} <small style="font-size:0.95rem;color:var(--text-muted);font-weight:500;">/ ${med.total}</small></span>
          <span class="stat-sub">Core interview bar</span>
        </div>
        <div class="card stat-card">
          <span class="stat-label">Hard &amp; Revision</span>
          <span class="stat-value" style="color:var(--danger);">${hard.done} <small style="font-size:0.95rem;color:var(--text-muted);font-weight:500;">/ ${hard.total}</small></span>
          <span class="stat-sub">★ ${s.starredDsa.length} starred for revision</span>
        </div>
      </div>

      <div class="filter-bar">
        <input class="input" id="dsaSearchInput" type="search" placeholder="Search problem, pattern (e.g. DP, Sliding Window), or company (e.g. Amazon)..." value="${escapeHtml(filterState.search)}" />
        <select class="select" id="dsaDiffFilter">
          <option value="all">All Difficulties</option>
          <option value="Easy" ${filterState.difficulty === "Easy" ? "selected" : ""}>Easy</option>
          <option value="Medium" ${filterState.difficulty === "Medium" ? "selected" : ""}>Medium</option>
          <option value="Hard" ${filterState.difficulty === "Hard" ? "selected" : ""}>Hard</option>
        </select>
        <select class="select" id="dsaStatusFilter">
          <option value="all">All Status</option>
          <option value="unsolved" ${filterState.status === "unsolved" ? "selected" : ""}>Unsolved</option>
          <option value="solved" ${filterState.status === "solved" ? "selected" : ""}>Solved</option>
          <option value="starred" ${filterState.status === "starred" ? "selected" : ""}>Starred Revision</option>
        </select>
        <button class="btn btn-secondary btn-sm" id="dsaExpandAllBtn">Expand All</button>
        <button class="btn btn-secondary btn-sm" id="dsaCollapseAllBtn">Collapse All</button>
        <button class="btn btn-primary btn-sm" id="dsaRandomBtn">🎲 Pick Random</button>
      </div>

      ${topicsHtml || `<div class="empty-state"><h3>No matching DSA problems</h3><p>Try clearing your search or filters.</p></div>`}
    `;

    const searchInput = document.getElementById("dsaSearchInput");
    searchInput.oninput = (e) => {
      filterState.search = e.target.value;
      render();
      const el = document.getElementById("dsaSearchInput");
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    };

    document.getElementById("dsaDiffFilter").onchange = (e) => { filterState.difficulty = e.target.value; render(); };
    document.getElementById("dsaStatusFilter").onchange = (e) => { filterState.status = e.target.value; render(); };

    document.getElementById("dsaExpandAllBtn").onclick = () => {
      s.openDsaTopics = topics.map((t) => t.id);
      state.save();
      render();
    };
    document.getElementById("dsaCollapseAllBtn").onclick = () => {
      s.openDsaTopics = [];
      state.save();
      render();
    };
    document.getElementById("dsaRandomBtn").onclick = () => {
      const unsolved = all.filter((p) => !s.solvedDsa.includes(p.id));
      const pool = unsolved.length ? unsolved : all;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick) openProblemModal(pick.id);
    };

    root.querySelectorAll("[data-toggle-topic]").forEach((btn) => {
      btn.onclick = () => toggleTopicOpen(btn.dataset.toggleTopic);
    });
    root.querySelectorAll("[data-dsa-check]").forEach((cb) => {
      cb.onchange = () => toggleSolved(cb.dataset.dsaCheck);
    });
    root.querySelectorAll("[data-dsa-star]").forEach((btn) => {
      btn.onclick = () => toggleStarred(btn.dataset.dsaStar);
    });
    root.querySelectorAll("[data-dsa-open]").forEach((el) => {
      el.onclick = () => openProblemModal(el.dataset.dsaOpen);
    });
  }

  render();
  if (params.openProblemId) {
    openProblemModal(params.openProblemId);
  }
};
