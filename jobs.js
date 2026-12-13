window.PrepHire = window.PrepHire || {};
window.PrepHire.views = window.PrepHire.views || {};

window.PrepHire.views.jobs = function (params = {}) {
  const { escapeHtml, getAllJobs, state, openModal, closeModal, showToast, navigate } = window.PrepHire;

  const filterState = {
    tab: params.tab || "all",
    search: params.search || "",
    type: "all",
    workMode: "all",
    experience: "all"
  };

  function openJobDetail(jobId) {
    const job = getAllJobs().find((j) => j.id === jobId);
    if (!job) return;
    const s = state.get();
    const isSaved = s.savedJobs.includes(job.id);
    const application = s.appliedJobs[job.id];

    const headerHtml = `
      <div style="display:flex;align-items:center;gap:14px;">
        <div class="company-avatar" style="background:${escapeHtml(job.color)};">${escapeHtml(job.company[0])}</div>
        <div>
          <h2 style="margin:0;font-size:1.18rem;">${escapeHtml(job.title)}</h2>
          <div style="font-size:0.86rem;color:var(--text-secondary);">${escapeHtml(job.company)} • ${escapeHtml(job.location)} • ${escapeHtml(job.workMode)}</div>
        </div>
      </div>
    `;

    const respHtml = (job.responsibilities || []).map((r) => `<li>${escapeHtml(r)}</li>`).join("");
    const skillsHtml = (job.skills || []).map((sk) => `<span class="badge badge-neutral">${escapeHtml(sk)}</span>`).join("");

    const applyBlock = application
      ? `
        <div class="card" style="background:var(--success-soft);border-color:rgba(16,185,129,0.35);margin-top:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <strong style="color:var(--success);">✓ Application Submitted</strong>
              <div style="font-size:0.8rem;color:var(--text-secondary);margin-top:2px;">Applied on ${escapeHtml(application.appliedAt)} • Status:
                <select id="appStatusSelect" class="select" style="padding:4px 8px;font-size:0.78rem;margin-left:6px;">
                  <option value="Applied" ${application.status === "Applied" ? "selected" : ""}>Applied</option>
                  <option value="OA Pending" ${application.status === "OA Pending" ? "selected" : ""}>OA Pending</option>
                  <option value="Shortlisted" ${application.status === "Shortlisted" ? "selected" : ""}>Shortlisted</option>
                  <option value="Interview" ${application.status === "Interview" ? "selected" : ""}>Interview</option>
                </select>
              </div>
            </div>
            <button class="btn btn-secondary btn-sm" id="withdrawAppBtn">Withdraw</button>
          </div>
        </div>
      `
      : `
        <form id="applyJobForm" class="card" style="margin-top:16px;background:var(--bg-elevated);">
          <h3 style="margin:0 0 12px;font-size:0.98rem;">Quick Apply for ${escapeHtml(job.company)}</h3>
          <div class="grid-2" style="gap:10px;margin-bottom:10px;">
            <input class="input" required name="applicantName" placeholder="Your Full Name" />
            <input class="input" required type="email" name="applicantEmail" placeholder="Email Address" />
          </div>
          <input class="input full-width" required name="resumeUrl" placeholder="Resume / GitHub / LinkedIn URL (e.g. https://...)" style="margin-bottom:10px;" />
          <textarea class="textarea full-width" name="coverNote" rows="2" placeholder="Optional short note highlighting relevant projects or skills..."></textarea>
          <div style="display:flex;justify-content:flex-end;margin-top:12px;">
            <button type="submit" class="btn btn-primary">Submit Application</button>
          </div>
        </form>
      `;

    const bodyHtml = `
      <div class="grid-3" style="gap:10px;margin-bottom:16px;">
        <div class="card" style="padding:12px;">
          <div class="stat-label">Compensation</div>
          <div style="font-weight:700;color:var(--success);margin-top:4px;">${escapeHtml(job.ctc)}</div>
        </div>
        <div class="card" style="padding:12px;">
          <div class="stat-label">Experience</div>
          <div style="font-weight:700;margin-top:4px;">${escapeHtml(job.experience)}</div>
        </div>
        <div class="card" style="padding:12px;">
          <div class="stat-label">Apply By</div>
          <div style="font-weight:700;margin-top:4px;">${escapeHtml(job.deadline)}</div>
        </div>
      </div>

      <div class="notes-prose">
        <h3>Role Overview</h3>
        <p>${escapeHtml(job.summary)}</p>
        <h3>Eligibility Criteria</h3>
        <p>${escapeHtml(job.eligibility)}</p>
        <h3>Key Responsibilities</h3>
        <ul>${respHtml}</ul>
        <h3>Required Skills</h3>
        <div class="tag-row" style="margin-bottom:14px;">${skillsHtml}</div>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
        <button class="btn btn-secondary" id="modalSaveJobBtn">${isSaved ? "★ Saved" : "☆ Save Job"}</button>
        ${
          job.companyGuideId
            ? `<button class="btn btn-secondary" id="modalCompanyGuideBtn">View ${escapeHtml(job.company)} Hiring Process →</button>`
            : ""
        }
      </div>

      ${applyBlock}
    `;

    openModal(headerHtml, bodyHtml);

    document.getElementById("modalSaveJobBtn").onclick = () => {
      toggleSaveJob(job.id);
      openJobDetail(job.id);
    };

    const guideBtn = document.getElementById("modalCompanyGuideBtn");
    if (guideBtn) {
      guideBtn.onclick = () => {
        closeModal();
        navigate("companies", { openCompanyId: job.companyGuideId });
      };
    }

    const applyForm = document.getElementById("applyJobForm");
    if (applyForm) {
      applyForm.onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(applyForm);
        s.appliedJobs[job.id] = {
          status: "Applied",
          appliedAt: new Date().toLocaleDateString(),
          name: fd.get("applicantName"),
          email: fd.get("applicantEmail"),
          resumeUrl: fd.get("resumeUrl"),
          note: fd.get("coverNote")
        };
        state.save();
        showToast(`Applied to ${job.title} at ${job.company}!`, "success");
        openJobDetail(job.id);
        render();
      };
    }

    const statusSel = document.getElementById("appStatusSelect");
    if (statusSel) {
      statusSel.onchange = () => {
        s.appliedJobs[job.id].status = statusSel.value;
        state.save();
        showToast(`Updated application status to ${statusSel.value}`, "info");
        render();
      };
    }

    const withdrawBtn = document.getElementById("withdrawAppBtn");
    if (withdrawBtn) {
      withdrawBtn.onclick = () => {
        delete s.appliedJobs[job.id];
        state.save();
        showToast("Application withdrawn", "warning");
        openJobDetail(job.id);
        render();
      };
    }
  }

  function openPostJobModal() {
    openModal(
      `<div><h2 style="margin:0;font-size:1.15rem;">Post a New Job / Drive</h2><p style="margin:2px 0 0;font-size:0.82rem;color:var(--text-secondary);">Added jobs appear immediately in your local portal</p></div>`,
      `
        <form id="postJobForm" style="display:flex;flex-direction:column;gap:12px;">
          <div class="grid-2" style="gap:10px;">
            <input class="input" required name="title" placeholder="Role Title (e.g. Backend Engineer)" />
            <input class="input" required name="company" placeholder="Company Name" />
          </div>
          <div class="grid-3" style="gap:10px;">
            <input class="input" required name="location" placeholder="Location (e.g. Bengaluru)" />
            <select class="select" name="type">
              <option value="Full-time">Full-time</option>
              <option value="Internship">Internship</option>
            </select>
            <select class="select" name="workMode">
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
          <div class="grid-3" style="gap:10px;">
            <select class="select" name="experience">
              <option value="Fresher (0-1 yrs)">Fresher (0-1 yrs)</option>
              <option value="1-3 yrs">1-3 yrs</option>
              <option value="3+ yrs">3+ yrs</option>
            </select>
            <input class="input" required name="ctc" placeholder="CTC / Stipend (e.g. 14 - 18 LPA)" />
            <input class="input" required type="date" name="deadline" />
          </div>
          <input class="input" required name="skills" placeholder="Comma-separated skills (e.g. Java, DSA, SQL, Spring Boot)" />
          <input class="input" required name="eligibility" placeholder="Eligibility (e.g. B.Tech CS/IT • 7.0+ CGPA)" />
          <textarea class="textarea" required name="summary" rows="3" placeholder="Brief role summary & key responsibilities..."></textarea>
          <div style="display:flex;justify-content:flex-end;gap:10px;">
            <button type="button" class="btn btn-secondary" id="cancelPostJob">Cancel</button>
            <button type="submit" class="btn btn-primary">Publish Job</button>
          </div>
        </form>
      `
    );

    document.getElementById("cancelPostJob").onclick = closeModal;
    document.getElementById("postJobForm").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const colors = ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#0ea5e9"];
      const newJob = {
        id: "custom-" + Date.now(),
        title: fd.get("title").trim(),
        company: fd.get("company").trim(),
        color: colors[Math.floor(Math.random() * colors.length)],
        location: fd.get("location").trim(),
        workMode: fd.get("workMode"),
        type: fd.get("type"),
        experience: fd.get("experience"),
        ctc: fd.get("ctc").trim(),
        deadline: fd.get("deadline"),
        postedAgo: "Just now",
        skills: fd.get("skills").split(",").map((s) => s.trim()).filter(Boolean),
        eligibility: fd.get("eligibility").trim(),
        summary: fd.get("summary").trim(),
        responsibilities: ["Collaborate with engineering teams to design, build, and ship production software."]
      };
      const s = state.get();
      s.customJobs.unshift(newJob);
      state.save();
      closeModal();
      showToast(`Published "${newJob.title}" at ${newJob.company}`, "success");
      render();
    };
  }

  function toggleSaveJob(jobId) {
    const s = state.get();
    const idx = s.savedJobs.indexOf(jobId);
    if (idx >= 0) {
      s.savedJobs.splice(idx, 1);
      showToast("Removed from saved jobs", "info");
    } else {
      s.savedJobs.push(jobId);
      showToast("Job saved to bookmarks", "success");
    }
    state.save();
    render();
  }

  function render() {
    const s = state.get();
    const allJobs = getAllJobs();

    const filtered = allJobs.filter((j) => {
      if (filterState.tab === "saved" && !s.savedJobs.includes(j.id)) return false;
      if (filterState.tab === "applied" && !s.appliedJobs[j.id]) return false;
      if (filterState.type !== "all" && j.type !== filterState.type) return false;
      if (filterState.workMode !== "all" && j.workMode !== filterState.workMode) return false;
      if (filterState.experience !== "all" && j.experience !== filterState.experience) return false;
      if (filterState.search) {
        const q = filterState.search.toLowerCase();
        const hay = `${j.title} ${j.company} ${j.location} ${j.skills.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const cardsHtml = filtered.length
      ? filtered
          .map((j) => {
            const saved = s.savedJobs.includes(j.id);
            const app = s.appliedJobs[j.id];
            return `
              <article class="card card-hover job-card">
                <div class="job-card-head">
                  <div style="display:flex;gap:12px;align-items:flex-start;min-width:0;">
                    <div class="company-avatar" style="background:${escapeHtml(j.color)};">${escapeHtml(j.company[0])}</div>
                    <div style="min-width:0;">
                      <h3 class="job-title">${escapeHtml(j.title)}</h3>
                      <div class="job-company-meta">${escapeHtml(j.company)} • ${escapeHtml(j.location)}</div>
                    </div>
                  </div>
                  <button class="icon-btn" data-save-job="${escapeHtml(j.id)}" title="${saved ? "Unsave job" : "Save job"}">
                    ${saved ? "★" : "☆"}
                  </button>
                </div>

                <div class="tag-row">
                  <span class="badge ${j.type === "Internship" ? "badge-info" : "badge-accent"}">${escapeHtml(j.type)}</span>
                  <span class="badge badge-neutral">${escapeHtml(j.workMode)}</span>
                  <span class="badge badge-neutral">${escapeHtml(j.experience)}</span>
                  ${app ? `<span class="badge badge-success">✓ ${escapeHtml(app.status)}</span>` : ""}
                </div>

                <p style="margin:0;font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(j.summary)}</p>

                <div class="job-meta-grid">
                  <div><strong>CTC/Stipend:</strong> ${escapeHtml(j.ctc)}</div>
                  <div><strong>Deadline:</strong> ${escapeHtml(j.deadline)}</div>
                </div>

                <div class="tag-row">
                  ${j.skills.slice(0, 4).map((sk) => `<span class="badge badge-neutral">${escapeHtml(sk)}</span>`).join("")}
                  ${j.skills.length > 4 ? `<span class="badge badge-neutral">+${j.skills.length - 4}</span>` : ""}
                </div>

                <div class="job-card-actions">
                  <span style="font-size:0.76rem;color:var(--text-muted);">Posted ${escapeHtml(j.postedAgo)}</span>
                  <div style="display:flex;gap:8px;">
                    ${
                      j.companyGuideId
                        ? `<button class="btn btn-ghost btn-sm" data-guide-id="${escapeHtml(j.companyGuideId)}">Pattern</button>`
                        : ""
                    }
                    <button class="btn btn-primary btn-sm" data-view-job="${escapeHtml(j.id)}">${app ? "Manage" : "View & Apply"}</button>
                  </div>
                </div>
              </article>
            `;
          })
          .join("")
      : `<div class="empty-state" style="grid-column:1/-1;"><h3>No matching jobs found</h3><p>Try clearing filters or switching tabs.</p></div>`;

    const root = document.getElementById("viewRoot");
    root.innerHTML = `
      <div class="section-header">
        <div class="tabs-bar">
          <button class="tab-btn ${filterState.tab === "all" ? "active" : ""}" data-job-tab="all">All Jobs (${allJobs.length})</button>
          <button class="tab-btn ${filterState.tab === "saved" ? "active" : ""}" data-job-tab="saved">Saved (${s.savedJobs.length})</button>
          <button class="tab-btn ${filterState.tab === "applied" ? "active" : ""}" data-job-tab="applied">Applied (${Object.keys(s.appliedJobs).length})</button>
        </div>
        <button class="btn btn-primary" id="openPostJobBtn">+ Post a Job</button>
      </div>

      <div class="filter-bar">
        <input class="input" id="jobSearchInput" type="search" placeholder="Search role, company, skill, location..." value="${escapeHtml(filterState.search)}" />
        <select class="select" id="jobTypeFilter">
          <option value="all">All Types</option>
          <option value="Full-time" ${filterState.type === "Full-time" ? "selected" : ""}>Full-time</option>
          <option value="Internship" ${filterState.type === "Internship" ? "selected" : ""}>Internship</option>
        </select>
        <select class="select" id="jobModeFilter">
          <option value="all">All Work Modes</option>
          <option value="Remote" ${filterState.workMode === "Remote" ? "selected" : ""}>Remote</option>
          <option value="Hybrid" ${filterState.workMode === "Hybrid" ? "selected" : ""}>Hybrid</option>
          <option value="On-site" ${filterState.workMode === "On-site" ? "selected" : ""}>On-site</option>
        </select>
        <select class="select" id="jobExpFilter">
          <option value="all">All Experience</option>
          <option value="Fresher (0-1 yrs)" ${filterState.experience === "Fresher (0-1 yrs)" ? "selected" : ""}>Fresher (0-1 yrs)</option>
          <option value="1-3 yrs" ${filterState.experience === "1-3 yrs" ? "selected" : ""}>1-3 yrs</option>
          <option value="3+ yrs" ${filterState.experience === "3+ yrs" ? "selected" : ""}>3+ yrs</option>
        </select>
      </div>

      <div class="grid-2">${cardsHtml}</div>
    `;

    root.querySelectorAll("[data-job-tab]").forEach((btn) => {
      btn.onclick = () => {
        filterState.tab = btn.dataset.jobTab;
        render();
      };
    });

    const searchInput = document.getElementById("jobSearchInput");
    searchInput.oninput = (e) => {
      filterState.search = e.target.value;
      render();
      const el = document.getElementById("jobSearchInput");
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    };

    document.getElementById("jobTypeFilter").onchange = (e) => { filterState.type = e.target.value; render(); };
    document.getElementById("jobModeFilter").onchange = (e) => { filterState.workMode = e.target.value; render(); };
    document.getElementById("jobExpFilter").onchange = (e) => { filterState.experience = e.target.value; render(); };
    document.getElementById("openPostJobBtn").onclick = openPostJobModal;

    root.querySelectorAll("[data-save-job]").forEach((btn) => {
      btn.onclick = () => toggleSaveJob(btn.dataset.saveJob);
    });
    root.querySelectorAll("[data-view-job]").forEach((btn) => {
      btn.onclick = () => openJobDetail(btn.dataset.viewJob);
    });
    root.querySelectorAll("[data-guide-id]").forEach((btn) => {
      btn.onclick = () => navigate("companies", { openCompanyId: btn.dataset.guideId });
    });
  }

  render();
  if (params.openJobId) {
    openJobDetail(params.openJobId);
  }
};
