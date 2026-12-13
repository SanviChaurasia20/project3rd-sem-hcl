window.PrepHire = window.PrepHire || {};
window.PrepHire.views = window.PrepHire.views || {};

window.PrepHire.views.prep = function (params = {}) {
  const { escapeHtml, state, showToast } = window.PrepHire;
  const prepData = window.PREPHIRE_DATA.prep || {};
  const categories = Object.values(prepData);

  let activeCatId = params.category && prepData[params.category] ? params.category : categories[0].id;
  let activeTopicId = params.topicId || prepData[activeCatId].topics[0].id;
  let activeMode = params.mode || "notes";

  function ensureValidTopic() {
    const cat = prepData[activeCatId];
    if (!cat.topics.some((t) => t.id === activeTopicId)) {
      activeTopicId = cat.topics[0].id;
    }
  }

  function render() {
    ensureValidTopic();
    const s = state.get();
    const cat = prepData[activeCatId];
    const topic = cat.topics.find((t) => t.id === activeTopicId);

    const catTabsHtml = categories
      .map((c) => {
        const active = c.id === activeCatId ? "active" : "";
        return `<button class="tab-btn ${active}" data-prep-cat="${escapeHtml(c.id)}">${escapeHtml(c.title)}</button>`;
      })
      .join("");

    const topicButtonsHtml = cat.topics
      .map((t) => {
        const isActive = t.id === activeTopicId ? "active" : "";
        const isRead = s.readNotes.includes(t.id);
        const solvedQ = t.problems.filter((q) => s.quizAnswers[q.id] !== undefined).length;
        return `
          <button class="prep-topic-btn ${isActive}" data-prep-topic="${escapeHtml(t.id)}">
            <div>
              <div style="font-weight:600;font-size:0.88rem;">${escapeHtml(t.title)}</div>
              <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(t.readTime)} • ${solvedQ}/${t.problems.length} solved</div>
            </div>
            ${isRead ? `<span class="badge badge-success">Read</span>` : `<span class="badge badge-neutral">Notes</span>`}
          </button>
        `;
      })
      .join("");

    const isTopicRead = s.readNotes.includes(topic.id);
    const answeredInTopic = topic.problems.filter((q) => s.quizAnswers[q.id] !== undefined).length;
    const correctInTopic = topic.problems.filter((q) => s.quizAnswers[q.id] === q.answer).length;

    let mainPaneHtml = "";
    if (activeMode === "notes") {
      mainPaneHtml = `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;padding-bottom:14px;border-bottom:1px solid var(--border);margin-bottom:14px;">
            <div>
              <span class="badge badge-accent" style="margin-bottom:6px;">${escapeHtml(cat.title)}</span>
              <h2 style="margin:0;font-size:1.25rem;">${escapeHtml(topic.title)}</h2>
              <div style="font-size:0.8rem;color:var(--text-muted);margin-top:3px;">${escapeHtml(topic.readTime)} • Includes ${topic.problems.length} practice problems</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn ${isTopicRead ? "btn-success" : "btn-secondary"} btn-sm" id="toggleReadNoteBtn">
                ${isTopicRead ? "✓ Marked as Read" : "Mark as Read"}
              </button>
              <button class="btn btn-primary btn-sm" id="jumpPracticeBtn">Practice Problems (${topic.problems.length}) →</button>
            </div>
          </div>

          <div class="notes-prose">
            ${topic.notesHtml}
          </div>
        </div>
      `;
    } else {
      const questionsHtml = topic.problems
        .map((q, idx) => {
          const chosen = s.quizAnswers[q.id];
          const hasAnswered = chosen !== undefined;
          const optionsHtml = q.options
            .map((opt, optIdx) => {
              let cls = "option-btn";
              if (hasAnswered) {
                if (optIdx === q.answer) cls += " correct";
                else if (optIdx === chosen && chosen !== q.answer) cls += " wrong";
              }
              const letter = String.fromCharCode(65 + optIdx);
              return `
                <button class="${cls}" data-q-id="${escapeHtml(q.id)}" data-opt-idx="${optIdx}" ${hasAnswered ? "disabled" : ""}>
                  <span class="badge badge-neutral" style="min-width:24px;justify-content:center;">${letter}</span>
                  <span>${escapeHtml(opt)}</span>
                </button>
              `;
            })
            .join("");

          return `
            <div class="question-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;">
                <span class="badge badge-accent">Problem ${idx + 1}</span>
                ${
                  hasAnswered
                    ? `<span class="badge ${chosen === q.answer ? "badge-success" : "badge-danger"}">${chosen === q.answer ? "✓ Correct" : "✕ Incorrect"}</span>`
                    : `<span style="font-size:0.76rem;color:var(--text-muted);">Select an option</span>`
                }
              </div>
              <div style="font-weight:600;font-size:0.95rem;">${escapeHtml(q.question)}</div>
              <div class="option-list">${optionsHtml}</div>
              ${
                hasAnswered
                  ? `<div class="explanation-box"><strong>Explanation:</strong> ${escapeHtml(q.explanation)}</div>`
                  : ""
              }
            </div>
          `;
        })
        .join("");

      mainPaneHtml = `
        <div class="card" style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div>
            <h2 style="margin:0;font-size:1.12rem;">${escapeHtml(topic.title)} — Practice Set</h2>
            <p style="margin:3px 0 0;font-size:0.83rem;color:var(--text-secondary);">
              Score: <strong>${correctInTopic} / ${topic.problems.length}</strong> (${answeredInTopic} attempted)
            </p>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-secondary btn-sm" id="backToNotesBtn">← Review Notes</button>
            <button class="btn btn-ghost btn-sm" id="resetTopicQuizBtn">Retry Quiz</button>
          </div>
        </div>
        ${questionsHtml}
      `;
    }

    const root = document.getElementById("viewRoot");
    root.innerHTML = `
      <div class="section-header">
        <div class="tabs-bar">${catTabsHtml}</div>
        <div class="tabs-bar">
          <button class="tab-btn ${activeMode === "notes" ? "active" : ""}" data-prep-mode="notes">Study Notes</button>
          <button class="tab-btn ${activeMode === "practice" ? "active" : ""}" data-prep-mode="practice">Practice Problems</button>
        </div>
      </div>

      <div class="prep-layout">
        <aside class="card" style="padding:14px;">
          <div style="font-size:0.78rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);margin-bottom:10px;">
            ${escapeHtml(cat.title)} Topics
          </div>
          <div class="prep-topic-list">${topicButtonsHtml}</div>
        </aside>
        <div>${mainPaneHtml}</div>
      </div>
    `;

    root.querySelectorAll("[data-prep-cat]").forEach((btn) => {
      btn.onclick = () => {
        activeCatId = btn.dataset.prepCat;
        activeTopicId = prepData[activeCatId].topics[0].id;
        render();
      };
    });

    root.querySelectorAll("[data-prep-topic]").forEach((btn) => {
      btn.onclick = () => {
        activeTopicId = btn.dataset.prepTopic;
        render();
      };
    });

    root.querySelectorAll("[data-prep-mode]").forEach((btn) => {
      btn.onclick = () => {
        activeMode = btn.dataset.prepMode;
        render();
      };
    });

    const toggleReadBtn = document.getElementById("toggleReadNoteBtn");
    if (toggleReadBtn) {
      toggleReadBtn.onclick = () => {
        const idx = s.readNotes.indexOf(topic.id);
        if (idx >= 0) s.readNotes.splice(idx, 1);
        else {
          s.readNotes.push(topic.id);
          showToast(`Marked "${topic.title}" as read!`, "success");
        }
        state.save();
        render();
      };
    }

    const jumpBtn = document.getElementById("jumpPracticeBtn");
    if (jumpBtn) {
      jumpBtn.onclick = () => {
        activeMode = "practice";
        render();
      };
    }

    const backNotesBtn = document.getElementById("backToNotesBtn");
    if (backNotesBtn) {
      backNotesBtn.onclick = () => {
        activeMode = "notes";
        render();
      };
    }

    const resetQuizBtn = document.getElementById("resetTopicQuizBtn");
    if (resetQuizBtn) {
      resetQuizBtn.onclick = () => {
        topic.problems.forEach((q) => delete s.quizAnswers[q.id]);
        state.save();
        showToast("Quiz answers cleared for retry", "info");
        render();
      };
    }

    root.querySelectorAll("[data-q-id]").forEach((btn) => {
      btn.onclick = () => {
        const qId = btn.dataset.qId;
        const optIdx = Number(btn.dataset.optIdx);
        s.quizAnswers[qId] = optIdx;
        state.save();
        render();
      };
    });
  }

  render();
};
