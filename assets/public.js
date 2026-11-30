(() => {
  const storageKey = "engineering-practice-v1";
  let scores = Object.create(null);
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (saved && typeof saved === "object") {
      for (const [id, value] of Object.entries(saved)) {
        if (Object.hasOwn(quizKeys, id) && Number.isInteger(value) && value >= 0 && value <= quizKeys[id].length) {
          scores[id] = value;
        }
      }
    }
  } catch {}
  const views = [...document.querySelectorAll(".public-view")];
  const byId = new Map(views.map(view => [view.id, view]));
  function hashId() {
    try { return decodeURIComponent(location.hash.slice(1)); } catch { return ""; }
  }
  function renderPage(focusPage) {
    const requested = hashId();
    if (requested === "main") return;
    const section = requested && !byId.has(requested) ? document.getElementById(requested) : null;
    const selected = byId.get(requested) || section?.closest(".public-view") || byId.get("overview");
    for (const view of views) view.hidden = view !== selected;
    for (const link of document.querySelectorAll(".sidebar .navlink")) {
      const active = link.getAttribute("href") === "#" + selected.id;
      link.classList.toggle("selected", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    document.querySelector(".mobile-chapters").open = false;
    document.title = selected.id === "overview" ? "Инженерная практика" : selected.querySelector("h1").textContent + " · Инженерная практика";
    if (!selected.dataset.math && window.renderMathInElement) {
      for (const element of selected.querySelectorAll(".mathtext")) {
        window.renderMathInElement(element, {delimiters:[{left:"$$",right:"$$",display:true},{left:"$",right:"$",display:false}],trust:false,maxExpand:300});
      }
      selected.dataset.math = "ready";
    }
    if (focusPage || section) {
      const heading = section?.querySelector("h2") || selected.querySelector("h1");
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
      if (section) section.scrollIntoView();
      else window.scrollTo({top:0});
    }
  }
  function refreshProgress() {
    document.getElementById("completed").textContent = Object.keys(scores).length;
    document.getElementById("total").textContent = Object.values(scores).reduce((sum, result) => sum + result, 0);
    for (const node of document.querySelectorAll("[data-progress]")) {
      const id = node.dataset.progress;
      node.textContent = Object.hasOwn(scores,id) ? "Тест " + scores[id] + " / " + quizKeys[id].length : "Открыть урок";
    }
    const next = Object.keys(quizKeys).find(id => !Object.hasOwn(scores,id));
    const resume = document.getElementById("resume");
    resume.href = next ? "#lesson-" + next : "#module-1";
    resume.textContent = next ? (Object.keys(scores).length ? "Продолжить обучение" : "Начать обучение") : "Повторить уроки";
  }
  for (const form of document.querySelectorAll("[data-quiz]")) {
    const id = form.dataset.quiz;
    const keys = quizKeys[id];
    const status = form.querySelector(".quiz-status");
    if (Object.hasOwn(scores, id)) status.textContent = "Лучший результат: " + scores[id] + " из " + keys.length + ".";
    form.addEventListener("submit", event => {
      event.preventDefault();
      const values = new FormData(form);
      const correct = keys.map((answer, index) => values.get("q" + index) === String(answer));
      const score = correct.filter(Boolean).length;
      for (const [i, field] of [...form.querySelectorAll("fieldset")].entries()) {
        field.dataset.result = correct[i] ? "correct" : "review";
      }
      scores[id] = Math.max(scores[id] ?? 0, score);
      let storageStatus = "";
      try { localStorage.setItem(storageKey, JSON.stringify(scores)); }
      catch { storageStatus = " Браузер не разрешил сохранить результат после закрытия вкладки."; }
      status.textContent = "Результат: " + score + " из " + keys.length + ". " +
        correct.map((value, index) => "Вопрос " + (index + 1) + (value ? " верно." : " стоит повторить.")).join(" ") + storageStatus;
      refreshProgress();
    });
  }
  addEventListener("hashchange", () => renderPage(true));
  refreshProgress();
  renderPage(false);
})();

