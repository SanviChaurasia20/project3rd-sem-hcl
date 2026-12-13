window.PrepHire = window.PrepHire || {};

(function () {
  const STORAGE_KEY = "prephire_state_v1";

  const defaultState = {
    theme: "dark",
    savedJobs: [],
    appliedJobs: {},
    customJobs: [],
    readNotes: [],
    quizAnswers: {},
    solvedDsa: [],
    starredDsa: [],
    dsaNotes: {},
    openDsaTopics: ["topic-arrays"]
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return { ...structuredClone(defaultState), ...parsed };
    } catch {
      return structuredClone(defaultState);
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues gracefully
    }
    if (window.PrepHire.updateSidebarMetrics) {
      window.PrepHire.updateSidebarMetrics();
    }
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all 0.2s ease";
      setTimeout(() => el.remove(), 220);
    }, 2600);
  }

  function openModal(headerHtml, bodyHtml) {
    const overlay = document.getElementById("modalOverlay");
    const headerEl = document.getElementById("modalHeaderContent");
    const bodyEl = document.getElementById("modalBody");
    if (!overlay || !headerEl || !bodyEl) return;
    headerEl.innerHTML = headerHtml;
    bodyEl.innerHTML = bodyHtml;
    overlay.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    const overlay = document.getElementById("modalOverlay");
    if (!overlay) return;
    overlay.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function getAllJobs() {
    return [...(state.customJobs || []), ...(window.PREPHIRE_DATA.jobs || [])];
  }

  function getAllDsaProblems() {
    const topics = window.PREPHIRE_DATA.dsaTopics || [];
    return topics.flatMap((t) => t.problems.map((p) => ({ ...p, topicId: t.id, topicTitle: t.title })));
  }

  function getAllPrepTopics() {
    const prep = window.PREPHIRE_DATA.prep || {};
    return Object.values(prep).flatMap((cat) =>
      cat.topics.map((t) => ({ ...t, categoryId: cat.id, categoryTitle: cat.title }))
    );
  }

  function getMetrics() {
    const allDsa = getAllDsaProblems();
    const solvedCount = state.solvedDsa.filter((id) => allDsa.some((p) => p.id === id)).length;
    const dsaPct = allDsa.length ? Math.round((solvedCount / allDsa.length) * 100) : 0;

    const allTopics = getAllPrepTopics();
    const readCount = state.readNotes.filter((id) => allTopics.some((t) => t.id === id)).length;
    const allQuestions = allTopics.flatMap((t) => t.problems);
    const answeredCount = Object.keys(state.quizAnswers).length;
    const correctCount = allQuestions.filter((q) => state.quizAnswers[q.id] === q.answer).length;

    const prepUnitsTotal = allTopics.length + allQuestions.length;
    const prepUnitsDone = readCount + answeredCount;
    const prepPct = prepUnitsTotal ? Math.round((prepUnitsDone / prepUnitsTotal) * 100) : 0;

    const readinessPct = Math.round(dsaPct * 0.55 + prepPct * 0.45);
    const appliedCount = Object.keys(state.appliedJobs).length;
    const savedCount = state.savedJobs.length;

    return {
      totalJobs: getAllJobs().length,
      appliedCount,
      savedCount,
      dsaTotal: allDsa.length,
      dsaSolved: solvedCount,
      dsaPct,
      topicsTotal: allTopics.length,
      topicsRead: readCount,
      questionsTotal: allQuestions.length,
      questionsAnswered: answeredCount,
      questionsCorrect: correctCount,
      readinessPct
    };
  }

  window.PrepHire.state = {
    get: () => state,
    save: saveState,
    reset: () => {
      const currentTheme = state.theme;
      state = { ...structuredClone(defaultState), theme: currentTheme };
      saveState();
    }
  };
  window.PrepHire.escapeHtml = escapeHtml;
  window.PrepHire.showToast = showToast;
  window.PrepHire.openModal = openModal;
  window.PrepHire.closeModal = closeModal;
  window.PrepHire.getAllJobs = getAllJobs;
  window.PrepHire.getAllDsaProblems = getAllDsaProblems;
  window.PrepHire.getAllPrepTopics = getAllPrepTopics;
  window.PrepHire.getMetrics = getMetrics;
})();
