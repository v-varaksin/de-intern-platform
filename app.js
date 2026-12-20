(function () {
  const STORAGE_KEY = "de_intern_prep_state_v1";

  const defaultState = {
    roadmapDone: {},
    lessonsDone: {},
    tasksDone: {},
    taskCode: {},
    cardsKnown: {},
    projectsDone: {},
    activeDays: {},
    activeLessonId: window.LESSONS_DATA[0].id,
    activeTaskId: window.TASKS_DATA[0].id,
    activeCardIdx: 0
  };

  let state = loadState();
  let currentView = "dashboard";
  let currentTopicFilter = "all";
  let currentCardFilter = "all";
  let cardRevealed = false;
  let hintLevel = 0;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      return Object.assign(structuredClone(defaultState), JSON.parse(raw));
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    const today = new Date().toISOString().slice(0, 10);
    state.activeDays[today] = true;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
    updateGlobalCounters();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function calcStats() {
    const roadmapTotal = window.ROADMAP_DATA.reduce((s, w) => s + w.milestones.length, 0);
    const roadmapDone = Object.values(state.roadmapDone).filter(Boolean).length;

    const lessonsTotal = window.LESSONS_DATA.length;
    const lessonsDone = Object.values(state.lessonsDone).filter(Boolean).length;

    const tasksTotal = window.TASKS_DATA.length;
    const tasksDone = Object.values(state.tasksDone).filter(Boolean).length;

    const cardsTotal = window.INTERVIEW_DATA.cards.length;
    const cardsDone = Object.values(state.cardsKnown).filter(Boolean).length;

    const projTotal = window.INTERVIEW_DATA.projects.reduce((s, p) => s + p.steps.length, 0);
    const projDone = Object.values(state.projectsDone).filter(Boolean).length;

    const allTotal = roadmapTotal + lessonsTotal + tasksTotal + cardsTotal + projTotal;
    const allDone = roadmapDone + lessonsDone + tasksDone + cardsDone + projDone;
    const pct = allTotal ? Math.round((allDone / allTotal) * 100) : 0;

    return {
      roadmapTotal, roadmapDone,
      lessonsTotal, lessonsDone,
      tasksTotal, tasksDone,
      cardsTotal, cardsDone,
      projTotal, projDone,
      allTotal, allDone, pct,
      daysCount: Object.keys(state.activeDays).length
    };
  }

  function updateGlobalCounters() {
    const st = calcStats();
    document.getElementById("nav-total-pct").textContent = `${st.pct}%`;
    document.getElementById("nav-roadmap-cnt").textContent = `${st.roadmapDone}/${st.roadmapTotal}`;
    document.getElementById("nav-lessons-cnt").textContent = `${st.lessonsDone}/${st.lessonsTotal}`;
    document.getElementById("nav-tasks-cnt").textContent = `${st.tasksDone}/${st.tasksTotal}`;
    document.getElementById("nav-cards-cnt").textContent = `${st.cardsDone}/${st.cardsTotal}`;
    document.getElementById("nav-proj-cnt").textContent = `${st.projDone}/${st.projTotal}`;
    document.getElementById("sidebar-pct").textContent = `${st.pct}%`;
    document.getElementById("sidebar-bar").style.width = `${st.pct}%`;
  }

  function switchView(view) {
    currentView = view;
    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.view === view);
    });
    document.querySelectorAll(".view").forEach(v => {
      v.classList.toggle("active", v.id === `view-${view}`);
    });
    renderCurrentView();
  }

  function renderCurrentView() {
    updateGlobalCounters();
    if (currentView === "dashboard") renderDashboard();
    if (currentView === "roadmap") renderRoadmap();
    if (currentView === "lessons") renderLessons();
    if (currentView === "trainer") renderTrainer();
    if (currentView === "interview") renderInterview();
    if (currentView === "projects") renderProjects();
  }

  // ================= DASHBOARD =================
  function renderDashboard() {
    const st = calcStats();
    document.getElementById("dash-stats").innerHTML = `
      <div class="stat-card">
        <div class="muted" style="font-size:12px;">Общий прогресс</div>
        <div class="stat-val">${st.pct}%</div>
        <div class="bar-track"><div class="bar-fill" style="width:${st.pct}%"></div></div>
      </div>
      <div class="stat-card">
        <div class="muted" style="font-size:12px;">Уроки теории</div>
        <div class="stat-val">${st.lessonsDone} / ${st.lessonsTotal}</div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((st.lessonsDone / st.lessonsTotal) * 100)}%"></div></div>
      </div>
      <div class="stat-card">
        <div class="muted" style="font-size:12px;">Задачи в тренажёре</div>
        <div class="stat-val">${st.tasksDone} / ${st.tasksTotal}</div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((st.tasksDone / st.tasksTotal) * 100)}%"></div></div>
      </div>
      <div class="stat-card">
        <div class="muted" style="font-size:12px;">Активных дней</div>
        <div class="stat-val">${st.daysCount}</div>
        <div class="muted" style="font-size:12px;">Карточки собеса: ${st.cardsDone}/${st.cardsTotal}</div>
      </div>
    `;

    const nextLesson = window.LESSONS_DATA.find(l => !state.lessonsDone[l.id]);
    const nextTask = window.TASKS_DATA.find(t => !state.tasksDone[t.id]);

    document.getElementById("dash-next-block").innerHTML = `
      <p class="eyebrow">Рекомендуемый следующий шаг</p>
      <div class="stack" style="gap:10px; margin-top:8px;">
        <div class="check-row" style="justify-content:space-between; align-items:center;" id="go-next-lesson">
          <div>
            <div class="muted" style="font-size:12px;">Теория</div>
            <strong>${nextLesson ? escapeHtml(nextLesson.title) : "Все 15 уроков пройдены"}</strong>
          </div>
          <span class="badge">${nextLesson ? nextLesson.duration : "Готово"}</span>
        </div>
        <div class="check-row" style="justify-content:space-between; align-items:center;" id="go-next-task">
          <div>
            <div class="muted" style="font-size:12px;">Практика в тренажёре</div>
            <strong>${nextTask ? `${nextTask.id}: ${escapeHtml(nextTask.title)}` : "Все 28 задач решены"}</strong>
          </div>
          <span class="badge">${nextTask ? nextTask.level : "Готово"}</span>
        </div>
      </div>
    `;

    document.getElementById("go-next-lesson").onclick = () => {
      if (nextLesson) state.activeLessonId = nextLesson.id;
      switchView("lessons");
    };
    document.getElementById("go-next-task").onclick = () => {
      if (nextTask) state.activeTaskId = nextTask.id;
      switchView("trainer");
    };
  }

  document.getElementById("btn-continue").addEventListener("click", () => {
    const nextLesson = window.LESSONS_DATA.find(l => !state.lessonsDone[l.id]);
    if (nextLesson) {
      state.activeLessonId = nextLesson.id;
      switchView("lessons");
      return;
    }
    const nextTask = window.TASKS_DATA.find(t => !state.tasksDone[t.id]);
    if (nextTask) {
      state.activeTaskId = nextTask.id;
      switchView("trainer");
      return;
    }
    switchView("projects");
  });

  // ================= ROADMAP =================
  function renderRoadmap() {
    const st = calcStats();
    document.getElementById("roadmap-summary").textContent = `${st.roadmapDone} / ${st.roadmapTotal} этапов`;
    const container = document.getElementById("roadmap-list");

    container.innerHTML = window.ROADMAP_DATA.map(w => {
      const doneInWeek = w.milestones.filter(m => state.roadmapDone[m.id]).length;
      const pct = Math.round((doneInWeek / w.milestones.length) * 100);
      return `
        <div class="card">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
            <div>
              <span class="mono muted" style="font-size:12px;">Неделя ${w.week} · ${w.hours}</span>
              <h2 style="margin-top:2px;">${escapeHtml(w.title)}</h2>
            </div>
            <span class="badge ${doneInWeek === w.milestones.length ? "ok" : ""}">${doneInWeek} / ${w.milestones.length}</span>
          </div>
          <p class="muted" style="margin:0 0 12px;">${escapeHtml(w.goal)}</p>
          <div class="bar-track" style="margin-bottom:14px;"><div class="bar-fill" style="width:${pct}%"></div></div>
          <div class="stack" style="gap:8px;">
            ${w.milestones.map(m => `
              <label class="check-row ${state.roadmapDone[m.id] ? "done" : ""}">
                <input type="checkbox" data-mid="${m.id}" ${state.roadmapDone[m.id] ? "checked" : ""} />
                <span>${escapeHtml(m.text)}</span>
              </label>
            `).join("")}
          </div>
          <div class="ext-links">
            ${w.external.map(e => `<a class="badge" href="${e.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(e.name)} ↗</a>`).join("")}
          </div>
        </div>
      `;
    }).join("");

    container.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener("change", () => {
        state.roadmapDone[cb.dataset.mid] = cb.checked;
        saveState();
        renderRoadmap();
      });
    });
  }

  // ================= LESSONS =================
  function renderLessons() {
    const st = calcStats();
    document.getElementById("lessons-summary").textContent = `${st.lessonsDone} / ${st.lessonsTotal} пройдено`;

    const grouped = {};
    window.LESSONS_DATA.forEach(l => {
      if (!grouped[l.module]) grouped[l.module] = [];
      grouped[l.module].push(l);
    });

    const sidebar = document.getElementById("lessons-sidebar");
    sidebar.innerHTML = Object.entries(grouped).map(([mod, items]) => `
      <div class="list-group-title">${escapeHtml(mod)}</div>
      ${items.map(l => `
        <button type="button" class="list-btn ${state.activeLessonId === l.id ? "active" : ""}" data-lid="${l.id}">
          <span>${escapeHtml(l.title)}</span>
          <span class="status-dot ${state.lessonsDone[l.id] ? "done" : ""}"></span>
        </button>
      `).join("")}
    `).join("");

    sidebar.querySelectorAll(".list-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activeLessonId = btn.dataset.lid;
        saveState();
        renderLessons();
      });
    });

    const lesson = window.LESSONS_DATA.find(l => l.id === state.activeLessonId) || window.LESSONS_DATA[0];
    const lessonIdx = window.LESSONS_DATA.indexOf(lesson);
    const isDone = Boolean(state.lessonsDone[lesson.id]);

    const viewer = document.getElementById("lesson-viewer");
    viewer.innerHTML = `
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
        <span class="mono muted" style="font-size:12px;">${escapeHtml(lesson.module)} · ${lesson.duration}</span>
        <span class="badge ${isDone ? "ok" : ""}">${isDone ? "Пройдено" : "Не пройдено"}</span>
      </div>
      <h2 style="font-size:18px; margin-bottom:6px;">${escapeHtml(lesson.title)}</h2>
      <p class="muted" style="margin:0 0 16px;">${escapeHtml(lesson.summary)}</p>

      ${lesson.body.map(sec => `
        <div style="margin-bottom:14px;">
          <h3>${escapeHtml(sec.heading)}</h3>
          <p style="margin:0; color:var(--text);">${escapeHtml(sec.text)}</p>
        </div>
      `).join("")}

      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:16px;">
        <span class="eyebrow" style="margin:0;">Пример кода</span>
        <button type="button" class="btn-ghost" id="btn-copy-lesson-code" style="padding:4px 10px; font-size:12px;">Копировать</button>
      </div>
      <pre>${escapeHtml(lesson.code)}</pre>

      <div class="callout trap">
        <strong>Ловушка на собеседовании:</strong> ${escapeHtml(lesson.trap)}
      </div>

      <div class="check-box">
        <p class="eyebrow">Мини-проверка понимания</p>
        <div style="font-weight:500; margin-bottom:6px;">${escapeHtml(lesson.check.question)}</div>
        <div id="lesson-check-opts">
          ${lesson.check.options.map((opt, i) => `
            <button type="button" class="opt-btn" data-opt="${i}">${escapeHtml(opt)}</button>
          `).join("")}
        </div>
        <div id="lesson-check-feedback" style="margin-top:10px; font-size:13px;"></div>
      </div>

      <div class="btn-row" style="justify-content:space-between; margin-top:20px; padding-top:16px; border-top:1px solid var(--border);">
        <button type="button" class="btn-ghost" id="btn-toggle-lesson">
          ${isDone ? "Снять отметку" : "Отметить урок пройденным"}
        </button>
        ${lessonIdx < window.LESSONS_DATA.length - 1 ? `<button type="button" class="btn-primary" id="btn-next-lesson">Следующий урок</button>` : ""}
      </div>
    `;

    document.getElementById("btn-copy-lesson-code").onclick = (e) => {
      navigator.clipboard?.writeText(lesson.code);
      e.target.textContent = "Скопировано";
      setTimeout(() => { e.target.textContent = "Копировать"; }, 1200);
    };

    const optsWrap = document.getElementById("lesson-check-opts");
    const fb = document.getElementById("lesson-check-feedback");
    optsWrap.querySelectorAll(".opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const chosen = Number(btn.dataset.opt);
        optsWrap.querySelectorAll(".opt-btn").forEach(b => b.classList.remove("correct", "wrong"));
        if (chosen === lesson.check.correct) {
          btn.classList.add("correct");
          fb.innerHTML = `<div class="callout ok" style="margin:0;"><strong>Верно.</strong> ${escapeHtml(lesson.check.explain)}</div>`;
        } else {
          btn.classList.add("wrong");
          fb.innerHTML = `<div class="callout err" style="margin:0;"><strong>Неверно.</strong> ${escapeHtml(lesson.check.explain)}</div>`;
        }
      });
    });

    document.getElementById("btn-toggle-lesson").onclick = () => {
      state.lessonsDone[lesson.id] = !isDone;
      saveState();
      renderLessons();
    };

    const btnNext = document.getElementById("btn-next-lesson");
    if (btnNext) {
      btnNext.onclick = () => {
        state.lessonsDone[lesson.id] = true;
        state.activeLessonId = window.LESSONS_DATA[lessonIdx + 1].id;
        saveState();
        renderLessons();
      };
    }
  }

  // ================= TRAINER =================
  document.querySelectorAll("#trainer-filters .pill").forEach(btn => {
    btn.addEventListener("click", () => {
      currentTopicFilter = btn.dataset.topic;
      document.querySelectorAll("#trainer-filters .pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const filtered = getFilteredTasks();
      if (filtered.length && !filtered.some(t => t.id === state.activeTaskId)) {
        state.activeTaskId = filtered[0].id;
      }
      hintLevel = 0;
      renderTrainer();
    });
  });

  function getFilteredTasks() {
    return currentTopicFilter === "all"
      ? window.TASKS_DATA
      : window.TASKS_DATA.filter(t => t.topic === currentTopicFilter);
  }

  function renderTrainer() {
    const st = calcStats();
    document.getElementById("trainer-summary").textContent = `${st.tasksDone} / ${st.tasksTotal} решено`;

    const filtered = getFilteredTasks();
    const sidebar = document.getElementById("tasks-sidebar");
    sidebar.innerHTML = filtered.map(t => `
      <button type="button" class="list-btn ${state.activeTaskId === t.id ? "active" : ""}" data-tid="${t.id}">
        <div>
          <div class="mono muted" style="font-size:11px;">${t.id} · ${t.level}</div>
          <div>${escapeHtml(t.title)}</div>
        </div>
        <span class="status-dot ${state.tasksDone[t.id] ? "done" : ""}"></span>
      </button>
    `).join("");

    sidebar.querySelectorAll(".list-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activeTaskId = btn.dataset.tid;
        hintLevel = 0;
        saveState();
        renderTrainer();
      });
    });

    const task = filtered.find(t => t.id === state.activeTaskId) || filtered[0];
    if (!task) return;
    const isSolved = Boolean(state.tasksDone[task.id]);
    const savedCode = state.taskCode[task.id] !== undefined ? state.taskCode[task.id] : task.starter;

    const ws = document.getElementById("task-workspace");
    ws.innerHTML = `
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
        <span class="mono muted" style="font-size:12px;">${task.id} · ${task.topic} · ${task.level}</span>
        <span class="badge ${isSolved ? "ok" : ""}">${isSolved ? "Решено" : "В работе"}</span>
      </div>
      <h2 style="font-size:18px; margin-bottom:8px;">${escapeHtml(task.title)}</h2>
      <p style="margin:0 0 12px;">${escapeHtml(task.prompt)}</p>

      <div class="eyebrow">Схема / входные данные</div>
      <pre style="margin-top:6px;">${escapeHtml(task.schema)}</pre>

      <label for="task-editor" class="eyebrow" style="display:block; margin-top:14px;">Твоё решение</label>
      <textarea id="task-editor" class="code-input" spellcheck="false">${escapeHtml(savedCode)}</textarea>

      <div class="btn-row">
        <button type="button" class="btn-primary" id="btn-check-task">Проверить решение</button>
        <button type="button" class="btn-ghost" id="btn-hint-task">Подсказка (${hintLevel}/${task.hints.length})</button>
        <button type="button" class="btn-ghost" id="btn-show-sol">Показать решение</button>
        <button type="button" class="btn-ghost" id="btn-mark-solved">${isSolved ? "Снять отметку" : "Засчитать вручную"}</button>
      </div>

      <div id="task-feedback"></div>
      <div id="task-hints"></div>
      <div id="task-solution"></div>
    `;

    const editor = document.getElementById("task-editor");
    editor.addEventListener("input", () => {
      state.taskCode[task.id] = editor.value;
      saveState();
    });
    editor.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        editor.value = editor.value.substring(0, start) + "    " + editor.value.substring(end);
        editor.selectionStart = editor.selectionEnd = start + 4;
        state.taskCode[task.id] = editor.value;
      }
    });

    document.getElementById("btn-check-task").onclick = () => {
      const code = editor.value.trim();
      const fb = document.getElementById("task-feedback");
      if (!code) {
        fb.innerHTML = `<div class="callout err">Поле решения пустое. Напиши запрос или код и нажми «Проверить».</div>`;
        return;
      }
      const missing = task.checks.filter(c => !c.re.test(code));
      if (missing.length === 0) {
        state.tasksDone[task.id] = true;
        saveState();
        fb.innerHTML = `<div class="callout ok"><strong>Все ключевые условия выполнены. Задача засчитана.</strong><br/><span class="muted">${escapeHtml(task.explain)}</span></div>`;
        const idxInList = filtered.findIndex(t => t.id === task.id);
        if (idxInList < filtered.length - 1) {
          fb.innerHTML += `<div style="margin-top:8px;"><button type="button" class="btn-primary" id="btn-go-next-task">К следующей задаче</button></div>`;
          document.getElementById("btn-go-next-task").onclick = () => {
            state.activeTaskId = filtered[idxInList + 1].id;
            hintLevel = 0;
            renderTrainer();
          };
        }
        updateGlobalCounters();
        sidebar.querySelector(`[data-tid="${task.id}"] .status-dot`)?.classList.add("done");
      } else {
        fb.innerHTML = `
          <div class="callout err">
            <strong>Пока не всё сходится. Чего не хватает:</strong>
            <ul style="margin:6px 0 0; padding-left:18px;">
              ${missing.map(m => `<li>${escapeHtml(m.msg)}</li>`).join("")}
            </ul>
          </div>
        `;
      }
    };

    const hintsBox = document.getElementById("task-hints");
    function drawHints() {
      if (hintLevel === 0) { hintsBox.innerHTML = ""; return; }
      hintsBox.innerHTML = task.hints.slice(0, hintLevel).map((h, i) => `
        <div class="callout"><strong>Подсказка ${i + 1}:</strong> ${escapeHtml(h)}</div>
      `).join("");
    }
    drawHints();

    document.getElementById("btn-hint-task").onclick = (e) => {
      if (hintLevel < task.hints.length) hintLevel++;
      e.target.textContent = `Подсказка (${hintLevel}/${task.hints.length})`;
      drawHints();
    };

    document.getElementById("btn-show-sol").onclick = () => {
      document.getElementById("task-solution").innerHTML = `
        <div style="margin-top:14px;">
          <div class="eyebrow">Эталонное решение</div>
          <pre>${escapeHtml(task.solution)}</pre>
          <p class="muted" style="margin:0;">${escapeHtml(task.explain)}</p>
        </div>
      `;
    };

    document.getElementById("btn-mark-solved").onclick = () => {
      state.tasksDone[task.id] = !isSolved;
      saveState();
      renderTrainer();
    };
  }

  // ================= INTERVIEW FLASHCARDS =================
  document.getElementById("cf-all").onclick = () => {
    currentCardFilter = "all";
    document.getElementById("cf-all").classList.add("active");
    document.getElementById("cf-todo").classList.remove("active");
    state.activeCardIdx = 0;
    cardRevealed = false;
    renderInterview();
  };
  document.getElementById("cf-todo").onclick = () => {
    currentCardFilter = "todo";
    document.getElementById("cf-todo").classList.add("active");
    document.getElementById("cf-all").classList.remove("active");
    state.activeCardIdx = 0;
    cardRevealed = false;
    renderInterview();
  };

  function renderInterview() {
    const cards = currentCardFilter === "all"
      ? window.INTERVIEW_DATA.cards
      : window.INTERVIEW_DATA.cards.filter(c => !state.cardsKnown[c.id]);

    const stage = document.getElementById("flashcard-stage");
    if (cards.length === 0) {
      stage.innerHTML = `
        <div>
          <h2>Все 20 вопросов отмечены как «Знал»</h2>
          <p class="muted">Переключись на фильтр «Все», если хочешь повторить базу перед собеседованием.</p>
        </div>
      `;
    } else {
      if (state.activeCardIdx >= cards.length) state.activeCardIdx = 0;
      const c = cards[state.activeCardIdx];
      const known = Boolean(state.cardsKnown[c.id]);

      stage.innerHTML = `
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <span class="badge">${escapeHtml(c.tag)}</span>
            <span class="mono muted" style="font-size:12px;">Карточка ${state.activeCardIdx + 1} / ${cards.length}</span>
          </div>
          <h2 style="font-size:18px; line-height:1.45;">${escapeHtml(c.q)}</h2>
          ${cardRevealed ? `<div class="callout ok" style="margin-top:16px;">${escapeHtml(c.a)}</div>` : ""}
        </div>
        <div class="btn-row" style="justify-content:space-between; padding-top:12px; border-top:1px solid var(--border);">
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-reveal">${cardRevealed ? "Скрыть ответ" : "Показать ответ"}</button>
            <button type="button" class="btn-ghost" id="btn-card-known">${known ? "Убрать из «Знал»" : "Отметить «Знал»"}</button>
          </div>
          <div class="btn-row">
            <button type="button" class="btn-ghost" id="btn-card-prev">Назад</button>
            <button type="button" class="btn-ghost" id="btn-card-next">Дальше</button>
          </div>
        </div>
      `;

      document.getElementById("btn-reveal").onclick = () => {
        cardRevealed = !cardRevealed;
        renderInterview();
      };
      document.getElementById("btn-card-known").onclick = () => {
        state.cardsKnown[c.id] = !known;
        cardRevealed = false;
        saveState();
        renderInterview();
      };
      document.getElementById("btn-card-prev").onclick = () => {
        state.activeCardIdx = (state.activeCardIdx - 1 + cards.length) % cards.length;
        cardRevealed = false;
        renderInterview();
      };
      document.getElementById("btn-card-next").onclick = () => {
        state.activeCardIdx = (state.activeCardIdx + 1) % cards.length;
        cardRevealed = false;
        renderInterview();
      };
    }

    const overview = document.getElementById("cards-overview");
    overview.innerHTML = cards.map((c, i) => `
      <button type="button" class="mini-card ${i === state.activeCardIdx ? "active" : ""} ${state.cardsKnown[c.id] ? "known" : ""}" data-ci="${i}">
        <div class="mono muted" style="font-size:11px;">${c.tag} ${state.cardsKnown[c.id] ? "· OK" : ""}</div>
        <div style="margin-top:4px;">${escapeHtml(c.q.slice(0, 52))}${c.q.length > 52 ? "..." : ""}</div>
      </button>
    `).join("");

    overview.querySelectorAll(".mini-card").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activeCardIdx = Number(btn.dataset.ci);
        cardRevealed = false;
        renderInterview();
      });
    });
  }

  // ================= PROJECTS =================
  function renderProjects() {
    const st = calcStats();
    document.getElementById("projects-summary").textContent = `${st.projDone} / ${st.projTotal} шагов`;
    const list = document.getElementById("projects-list");

    list.innerHTML = window.INTERVIEW_DATA.projects.map(p => {
      const done = p.steps.filter(s => state.projectsDone[s.id]).length;
      const pct = Math.round((done / p.steps.length) * 100);
      return `
        <div class="card">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
            <h2 style="margin:0;">${escapeHtml(p.title)}</h2>
            <span class="badge ${done === p.steps.length ? "ok" : ""}">${done} / ${p.steps.length}</span>
          </div>
          <div class="mono muted" style="font-size:12px; margin-bottom:8px;">Стек: ${escapeHtml(p.stack)}</div>
          <p class="muted" style="margin:0 0 12px;">${escapeHtml(p.goal)}</p>
          <div class="bar-track" style="margin-bottom:14px;"><div class="bar-fill" style="width:${pct}%"></div></div>
          <div class="stack" style="gap:8px;">
            ${p.steps.map(s => `
              <label class="check-row ${state.projectsDone[s.id] ? "done" : ""}">
                <input type="checkbox" data-pid="${s.id}" ${state.projectsDone[s.id] ? "checked" : ""} />
                <span>${escapeHtml(s.text)}</span>
              </label>
            `).join("")}
          </div>
        </div>
      `;
    }).join("");

    list.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener("change", () => {
        state.projectsDone[cb.dataset.pid] = cb.checked;
        saveState();
        renderProjects();
      });
    });
  }

  // ================= NAV & BACKUP =================
  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.getElementById("btn-export").onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "de-prep-progress.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  document.getElementById("input-import").onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        state = Object.assign(structuredClone(defaultState), parsed);
        saveState();
        renderCurrentView();
      } catch {
        alert("Не удалось прочитать файл прогресса.");
      }
    };
    reader.readAsText(file);
  };

  document.getElementById("btn-reset").onclick = () => {
    if (!confirm("Сбросить весь прогресс на этой платформе?")) return;
    state = structuredClone(defaultState);
    localStorage.removeItem(STORAGE_KEY);
    renderCurrentView();
  };

  // Init
  renderCurrentView();
})();
