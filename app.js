(function () {
  const { state, getMetrics, getAllJobs, getAllDsaProblems, getAllPrepTopics, openModal, closeModal, showToast, escapeHtml } = window.PrepHire;

  const ROUTE_META = {
    dashboard: {
      title: "Dashboard",
      subtitle: "Your unified placement, hiring & DSA command center"
    },
    jobs: {
      title: "Job Portal",
      subtitle: "Explore verified tech roles, internships, and track your applications"
    },
    prep: {
      title: "Preparation Hub",
      subtitle: "Structured notes and interactive practice across Aptitude, DSA, CS Core & HR"
    },
    dsa: {
      title: "Dedicated DSA Prep Sheet",
      subtitle: "Topic-wise curated problem sheet with hints, code solutions & personal notes"
    },
    companies: {
      title: "Companies Hiring Process",
      subtitle: "Exam patterns, eligibility criteria, round breakdowns & detailed syllabus"
    }
  };

  let currentRoute = "dashboard";

  function applyTheme(theme) {
    const valid = ["dark", "light", "wine"].includes(theme) ? theme : "dark";
    document.documentElement.setAttribute("data-theme", valid);
    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.setTheme === valid);
    });
  }

  function updateSidebarMetrics() {
    const m = getMetrics();
    const jobsBadge = document.getElementById("navJobsCount");
    const dsaBadge = document.getElementById("navDsaProgress");
    const pctEl = document.getElementById("sidebarReadinessPct");
    const barEl = document.getElementById("sidebarReadinessBar");
    const subEl = document.getElementById("sidebarReadinessSub");

    if (jobsBadge) jobsBadge.textContent = m.totalJobs;
    if (dsaBadge) dsaBadge.textContent = `${m.dsaPct}%`;
    if (pctEl) pctEl.textContent = `${m.readinessPct}%`;
    if (barEl) barEl.style.width = `${m.readinessPct}%`;
    if (subEl) {
      subEl.textContent =
        m.readinessPct >= 75
          ? "Interview-ready momentum!"
          : `${m.dsaSolved}/${m.dsaTotal} DSA • ${m.questionsAnswered}/${m.questionsTotal} Prep Qs`;
    }
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar")?.classList.remove("open");
    document.getElementById("sidebarBackdrop")?.classList.remove("open");
  }

  function navigate(route, params = {}) {
    if (!ROUTE_META[route]) route = "dashboard";
    currentRoute = route;

    const meta = ROUTE_META[route];
    document.getElementById("pageTitle").textContent = meta.title;
    document.getElementById("pageSubtitle").textContent = meta.subtitle;

    document.querySelectorAll(".nav-item[data-route]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.route === route);
    });

    closeMobileSidebar();
    window.scrollTo({ top: 0, behavior: "smooth" });

    const viewFn = window.PrepHire.views[route];
    if (typeof viewFn === "function") {
      viewFn(params);
    }
    updateSidebarMetrics();
  }

  function setupGlobalSearch() {
    const input = document.getElementById("globalSearchInput");
    const dropdown = document.getElementById("globalSearchDropdown");
    if (!input || !dropdown) return;

    function renderResults(q) {
      const term = q.trim().toLowerCase();
      if (!term) {
        dropdown.classList.add("hidden");
        return;
      }

      const results = [];
      for (const j of getAllJobs()) {
        if (`${j.title} ${j.company} ${j.skills.join(" ")}`.toLowerCase().includes(term)) {
          results.push({
            kind: "Job",
            title: j.title,
            sub: `${j.company} • ${j.ctc}`,
            action: () => navigate("jobs", { openJobId: j.id })
          });
        }
      }
      for (const c of window.PREPHIRE_DATA.companies || []) {
        if (`${c.name} ${c.category}`.toLowerCase().includes(term)) {
          results.push({
            kind: "Company",
            title: c.name,
            sub: `${c.examPattern.length} rounds • ${c.category}`,
            action: () => navigate("companies", { openCompanyId: c.id })
          });
        }
      }
      for (const t of getAllPrepTopics()) {
        if (`${t.title} ${t.categoryTitle}`.toLowerCase().includes(term)) {
          results.push({
            kind: "Prep",
            title: t.title,
            sub: `${t.categoryTitle} • Notes & Quiz`,
            action: () => navigate("prep", { category: t.categoryId, topicId: t.id })
          });
        }
      }
      for (const p of getAllDsaProblems()) {
        if (`${p.title} ${p.pattern} ${p.companies.join(" ")}`.toLowerCase().includes(term)) {
          results.push({
            kind: "DSA",
            title: p.title,
            sub: `${p.difficulty} • ${p.pattern}`,
            action: () => navigate("dsa", { openProblemId: p.id })
          });
        }
      }

      const top = results.slice(0, 8);
      if (!top.length) {
        dropdown.innerHTML = `<div style="padding:12px;font-size:0.84rem;color:var(--text-muted);">No matches for "${escapeHtml(q)}"</div>`;
      } else {
        dropdown.innerHTML = top
          .map(
            (r, idx) => `
            <button class="search-result-item" data-search-idx="${idx}">
              <div>
                <div class="search-result-title">${escapeHtml(r.title)}</div>
                <div class="search-result-sub">${escapeHtml(r.sub)}</div>
              </div>
              <span class="badge badge-neutral">${escapeHtml(r.kind)}</span>
            </button>
          `
          )
          .join("");
        dropdown.querySelectorAll("[data-search-idx]").forEach((btn) => {
          btn.onclick = () => {
            const idx = Number(btn.dataset.searchIdx);
            dropdown.classList.add("hidden");
            input.value = "";
            top[idx].action();
          };
        });
      }
      dropdown.classList.remove("hidden");
    }

    input.addEventListener("input", (e) => renderResults(e.target.value));
    input.addEventListener("focus", (e) => {
      if (e.target.value.trim()) renderResults(e.target.value);
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".global-search-box")) {
        dropdown.classList.add("hidden");
      }
    });
  }

  function init() {
    const s = state.get();
    applyTheme(s.theme || "dark");

    document.querySelectorAll("[data-route]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        navigate(el.dataset.route);
      });
    });

    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cur = state.get();
        cur.theme = btn.dataset.setTheme;
        applyTheme(cur.theme);
        state.save();
        const labels = { dark: "Dark", light: "Light", wine: "Wine Red & Vintage" };
        showToast(`Switched to ${labels[cur.theme] || cur.theme} theme`, "info");
      });
    });

    document.getElementById("openSidebarBtn")?.addEventListener("click", () => {
      document.getElementById("sidebar")?.classList.add("open");
      document.getElementById("sidebarBackdrop")?.classList.add("open");
    });
    document.getElementById("closeSidebarBtn")?.addEventListener("click", closeMobileSidebar);
    document.getElementById("sidebarBackdrop")?.addEventListener("click", closeMobileSidebar);

    document.getElementById("closeModalBtn")?.addEventListener("click", closeModal);
    document.getElementById("modalOverlay")?.addEventListener("click", (e) => {
      if (e.target.id === "modalOverlay") closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });

    document.getElementById("resetProgressBtn")?.addEventListener("click", () => {
      openModal(
        `<h2 style="margin:0;font-size:1.12rem;">Reset Local Progress?</h2>`,
        `
          <p style="margin:0 0 16px;color:var(--text-secondary);">
            This will clear your solved DSA problems, revision notes, quiz answers, saved jobs, and job applications stored in this browser.
          </p>
          <div style="display:flex;justify-content:flex-end;gap:10px;">
            <button class="btn btn-secondary" id="cancelResetBtn">Cancel</button>
            <button class="btn btn-primary" style="background:var(--danger);" id="confirmResetBtn">Reset Everything</button>
          </div>
        `
      );
      document.getElementById("cancelResetBtn").onclick = closeModal;
      document.getElementById("confirmResetBtn").onclick = () => {
        state.reset();
        closeModal();
        showToast("All local progress has been reset", "warning");
        navigate(currentRoute);
      };
    });

    setupGlobalSearch();
    window.PrepHire.navigate = navigate;
    window.PrepHire.updateSidebarMetrics = updateSidebarMetrics;

    navigate("dashboard");
  }

  document.addEventListener("DOMContentLoaded", init);
})();
