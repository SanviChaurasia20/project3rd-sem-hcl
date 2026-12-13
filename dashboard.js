window.PrepHire = window.PrepHire || {};
window.PrepHire.views = window.PrepHire.views || {};

window.PrepHire.views.dashboard = function () {
  const { escapeHtml, getMetrics, getAllJobs, state, navigate } = window.PrepHire;
  const s = state.get();
  const m = getMetrics();
  const jobs = getAllJobs().slice(0, 4);
  const companies = (window.PREPHIRE_DATA.companies || []).slice(0, 4);
  const prepCats = Object.values(window.PREPHIRE_DATA.prep || {});
  const dsaTopics = window.PREPHIRE_DATA.dsaTopics || [];

  const trackCardsHtml = prepCats
    .map((cat) => {
      const totalQ = cat.topics.reduce((acc, t) => acc + t.problems.length, 0);
      const doneQ = cat.topics.reduce(
        (acc, t) => acc + t.problems.filter((q) => s.quizAnswers[q.id] !== undefined).length,
        0
      );
      const readT = cat.topics.filter((t) => s.readNotes.includes(t.id)).length;
      const pct = Math.round(((doneQ + readT) / Math.max(1, totalQ + cat.topics.length)) * 100);
      return `
        <div class="card card-hover" style="display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <strong>${escapeHtml(cat.title)}</strong>
            <span class="badge badge-accent">${pct}%</span>
          </div>
          <p style="margin:0;font-size:0.82rem;color:var(--text-secondary);">${escapeHtml(cat.subtitle)}</p>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;color:var(--text-muted);">
            <span>${readT}/${cat.topics.length} notes • ${doneQ}/${totalQ} problems</span>
            <button class="btn btn-ghost btn-sm" data-goto-prep="${escapeHtml(cat.id)}">Practice →</button>
          </div>
        </div>
      `;
    })
    .join("");

  const dsaSnapshotHtml = dsaTopics
    .slice(0, 5)
    .map((t) => {
      const done = t.problems.filter((p) => s.solvedDsa.includes(p.id)).length;
      const pct = t.problems.length ? Math.round((done / t.problems.length) * 100) : 0;
      return `
        <div style="margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;font-size:0.84rem;margin-bottom:5px;">
            <span>${escapeHtml(t.title)}</span>
            <span style="color:var(--text-secondary);font-weight:600;">${done}/${t.problems.length}</span>
          </div>
          <div class="progress-track"><div class="progress-fill success" style="width:${pct}%"></div></div>
        </div>
      `;
    })
    .join("");

  const featuredJobsHtml = jobs
    .map((j) => {
      const applied = Boolean(s.appliedJobs[j.id]);
      return `
        <div class="card card-hover" style="padding:15px;display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
            <div>
              <div style="font-weight:700;font-size:0.94rem;">${escapeHtml(j.title)}</div>
              <div style="font-size:0.8rem;color:var(--text-secondary);">${escapeHtml(j.company)} • ${escapeHtml(j.location)}</div>
            </div>
            <span class="badge ${applied ? "badge-success" : "badge-neutral"}">${applied ? "Applied" : escapeHtml(j.type)}</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:6px;">
            <span style="font-size:0.8rem;font-weight:600;color:var(--success);">${escapeHtml(j.ctc)}</span>
            <button class="btn btn-secondary btn-sm" data-open-job="${escapeHtml(j.id)}">View Role</button>
          </div>
        </div>
      `;
    })
    .join("");

  const companyChipsHtml = companies
    .map(
      (c) => `
      <button class="card card-hover" data-open-company="${escapeHtml(c.id)}" style="text-align:left;cursor:pointer;padding:14px;display:flex;align-items:center;gap:12px;">
        <div class="company-avatar" style="background:${escapeHtml(c.color)};width:38px;height:38px;font-size:0.9rem;">${escapeHtml(c.name[0])}</div>
        <div style="min-width:0;">
          <div style="font-weight:700;font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(c.name)}</div>
          <div style="font-size:0.76rem;color:var(--text-muted);">${c.examPattern.length} stages • ${escapeHtml(c.category)}</div>
        </div>
      </button>
    `
    )
    .join("");

  const root = document.getElementById("viewRoot");
  root.innerHTML = `
    <section class="hero-banner">
      <div>
        <h2>Crack Your Next Role with Structured Prep</h2>
        <p>Explore active job drives, master Aptitude, DSA, CS Fundamentals &amp; HR notes with instant quizzes, decode company hiring patterns, and track your topic-wise DSA sheet.</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-primary" id="dashGoJobs">Browse ${m.totalJobs} Jobs</button>
        <button class="btn btn-secondary" id="dashGoDsa">Open DSA Sheet</button>
      </div>
    </section>

    <section class="grid-4" style="margin-bottom:24px;">
      <div class="card stat-card">
        <span class="stat-label">Overall Readiness</span>
        <span class="stat-value">${m.readinessPct}%</span>
        <div class="progress-track"><div class="progress-fill" style="width:${m.readinessPct}%"></div></div>
        <span class="stat-sub">Weighted across DSA &amp; Prep Hub</span>
      </div>
      <div class="card stat-card">
        <span class="stat-label">DSA Sheet Solved</span>
        <span class="stat-value">${m.dsaSolved} <small style="font-size:0.95rem;color:var(--text-muted);font-weight:500;">/ ${m.dsaTotal}</small></span>
        <div class="progress-track"><div class="progress-fill success" style="width:${m.dsaPct}%"></div></div>
        <span class="stat-sub">${s.starredDsa.length} marked for revision</span>
      </div>
      <div class="card stat-card">
        <span class="stat-label">Prep Practice</span>
        <span class="stat-value">${m.questionsAnswered} <small style="font-size:0.95rem;color:var(--text-muted);font-weight:500;">/ ${m.questionsTotal}</small></span>
        <span class="stat-sub">${m.questionsCorrect} answered accurately • ${m.topicsRead}/${m.topicsTotal} notes read</span>
      </div>
      <div class="card stat-card">
        <span class="stat-label">Job Applications</span>
        <span class="stat-value">${m.appliedCount}</span>
        <span class="stat-sub">${m.savedCount} saved roles • ${m.totalJobs} active listings</span>
      </div>
    </section>

    <section style="margin-bottom:26px;">
      <div class="section-header">
        <div>
          <h2>Preparation Tracks</h2>
          <p>Notes and practice problems across all 4 placement pillars</p>
        </div>
        <button class="btn btn-ghost btn-sm" id="dashGoPrep">Go to Prep Hub →</button>
      </div>
      <div class="grid-4">${trackCardsHtml}</div>
    </section>

    <section class="grid-2" style="margin-bottom:26px;">
      <div class="card">
        <div class="section-header">
          <div>
            <h2>Topic-Wise DSA Progress</h2>
            <p>Track mastery across top interview patterns</p>
          </div>
          <button class="btn btn-secondary btn-sm" id="dashGoDsa2">Full Sheet (${m.dsaTotal})</button>
        </div>
        ${dsaSnapshotHtml}
      </div>

      <div class="card">
        <div class="section-header">
          <div>
            <h2>Company Hiring Guides</h2>
            <p>Exam patterns, eligibility cutoffs &amp; syllabus</p>
          </div>
          <button class="btn btn-secondary btn-sm" id="dashGoCompanies">All Companies</button>
        </div>
        <div class="grid-2" style="gap:10px;">
          ${companyChipsHtml}
        </div>
      </div>
    </section>

    <section>
      <div class="section-header">
        <div>
          <h2>Featured Opportunities</h2>
          <p>Jump straight into roles matched with company prep guides</p>
        </div>
        <button class="btn btn-ghost btn-sm" id="dashGoJobs2">View All Jobs →</button>
      </div>
      <div class="grid-2">${featuredJobsHtml}</div>
    </section>
  `;

  document.getElementById("dashGoJobs").onclick = () => navigate("jobs");
  document.getElementById("dashGoJobs2").onclick = () => navigate("jobs");
  document.getElementById("dashGoDsa").onclick = () => navigate("dsa");
  document.getElementById("dashGoDsa2").onclick = () => navigate("dsa");
  document.getElementById("dashGoPrep").onclick = () => navigate("prep");
  document.getElementById("dashGoCompanies").onclick = () => navigate("companies");

  root.querySelectorAll("[data-goto-prep]").forEach((btn) => {
    btn.onclick = () => navigate("prep", { category: btn.dataset.gotoPrep });
  });
  root.querySelectorAll("[data-open-job]").forEach((btn) => {
    btn.onclick = () => navigate("jobs", { openJobId: btn.dataset.openJob });
  });
  root.querySelectorAll("[data-open-company]").forEach((btn) => {
    btn.onclick = () => navigate("companies", { openCompanyId: btn.dataset.openCompany });
  });
};
