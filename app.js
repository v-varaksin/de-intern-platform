(function () {
  const STORAGE_KEY = "de_workbench_state_v2";

  const defaultState = {
    lessonsDone: {},
    tasksDone: {},
    taskCode: {},
    cardsKnown: {},
    projectsDone: {},
    dayExtrasDone: {},
    activityLog: {}, // { 'YYYY-MM-DD': count }
    selectedDay: 1,
    activeLessonId: window.LESSONS_DATA[0].id,
    activeTaskId: window.TASKS_DATA[0].id,
    activeCardIdx: 0,
    blindMode: false
  };

  let state = loadState();
  let currentView = "dashboard";
  let topicFilter = "all";
  let compFilter = "all";
  let cardFilter = "all";
  let cardRevealed = false;
  let hintLevel = 0;

  // Live SQLite WASM instance
  let SQL_ENGINE = null;
  let sqlReady = false;
  let sqlErrorReason = null;

  initSqlEngine();

  async function initSqlEngine() {
    const statusNav = document.getElementById("nav-sql-status");
    const badge = document.getElementById("sandbox-engine-badge");
    if (typeof initSqlJs !== "function") {
      sqlErrorReason = "sql-wasm.js не загружен";
      if (badge) badge.textContent = "Резервный режим";
      return;
    }
    try {
      SQL_ENGINE = await initSqlJs({
        locateFile: file => `vendor/${file}`
      });
      sqlReady = true;
      if (statusNav) statusNav.textContent = "Live";
      if (badge) {
        badge.textContent = "SQLite WASM активен";
        badge.classList.add("ok");
      }
      if (currentView === "trainer") renderTrainer();
    } catch (err) {
      sqlErrorReason = err?.message || "CORS на file://";
      if (statusNav) statusNav.textContent = "Offline";
      if (badge) badge.textContent = "Нужен HTTP-сервер или GitHub Pages";
    }
  }

  function createFreshDb() {
    const db = new SQL_ENGINE.Database();
    db.run(window.SQL_SEED);
    return db;
  }

  function execSqlSelect(query) {
    const db = createFreshDb();
    try {
      const t0 = performance.now();
      const res = db.exec(query);
      const ms = (performance.now() - t0).toFixed(1);
      if (!res.length) return { ok: true, columns: [], values: [], ms };
      return { ok: true, columns: res[0].columns, values: res[0].values, ms };
    } catch (e) {
      return { ok: false, error: e.message };
    } finally {
      db.close();
    }
  }

  function execSqlDml(userSql, verifySql) {
    const db = createFreshDb();
    try {
      const t0 = performance.now();
      db.run(userSql);
      const res = db.exec(verifySql);
      const ms = (performance.now() - t0).toFixed(1);
      if (!res.length) return { ok: true, columns: [], values: [], ms };
      return { ok: true, columns: res[0].columns, values: res[0].values, ms };
    } catch (e) {
      return { ok: false, error: e.message };
    } finally {
      db.close();
    }
  }

  function normCell(v) {
    if (v === null || v === undefined) return "NULL";
    if (typeof v === "number") return Number(v.toFixed(2)).toString();
    const num = Number(v);
    if (v !== "" && !Number.isNaN(num) && String(v).trim() !== "" && /^-?\d+(\.\d+)?$/.test(String(v).trim())) {
      return Number(num.toFixed(2)).toString();
    }
    return String(v).trim();
  }

  function compareResultSets(userRows, expRows, ordered) {
    if (userRows.length !== expRows.length) return false;
    const uNorm = userRows.map(r => r.map(normCell).join("||"));
    const eNorm = expRows.map(r => r.map(normCell).join("||"));
    if (ordered) {
      return uNorm.every((row, i) => row === eNorm[i]);
    }
    uNorm.sort();
    eNorm.sort();
    return uNorm.every((row, i) => row === eNorm[i]);
  }

  function renderSqlTableHtml(columns, values) {
    if (!columns || !columns.length) {
      return `<div class="muted small" style="padding:10px;">Запрос выполнен (0 строк возвращено)</div>`;
    }
    return `
      <div class="sql-table-wrap">
        <table class="sql-table">
          <thead><tr>${columns.map(c => `<th>${escapeHtml(c)}</th>`).join("")}</tr></thead>
          <tbody>
            ${values.map(row => `<tr>${row.map(cell => cell === null ? `<td class="null-val">NULL</td>` : `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  // ================= STATE & ACTIVITY =================
  function todayStr(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      return Object.assign(structuredClone(defaultState), JSON.parse(raw));
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState(logAction = false) {
    if (logAction) {
      const t = todayStr(0);
      state.activityLog[t] = (state.activityLog[t] || 0) + 1;
    }
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    updateGlobalCounters();
  }

  function calcStreak() {
    let streak = 0;
    let offset = 0;
    if (!state.activityLog[todayStr(0)]) offset = -1;
    while (state.activityLog[todayStr(offset)] > 0) {
      streak++;
      offset--;
    }
    return streak;
  }

  function isDayComplete(dayObj) {
    const lessonsOk = dayObj.lessons.every(id => state.lessonsDone[id]);
    const tasksOk = dayObj.tasks.every(id => state.tasksDone[id]);
    const cardsOk = dayObj.cards.every(id => state.cardsKnown[id]);
    const extraOk = Boolean(state.dayExtrasDone[dayObj.day]);
    const total = dayObj.lessons.length + dayObj.tasks.length + dayObj.cards.length + 1;
    const done =
      dayObj.lessons.filter(id => state.lessonsDone[id]).length +
      dayObj.tasks.filter(id => state.tasksDone[id]).length +
      dayObj.cards.filter(id => state.cardsKnown[id]).length +
      (extraOk ? 1 : 0);
    return { done, total, complete: done === total, started: done > 0 };
  }

  function calcStats() {
    const lessonsTotal = window.LESSONS_DATA.length;
    const lessonsDone = Object.values(state.lessonsDone).filter(Boolean).length;

    const tasksTotal = window.TASKS_DATA.length;
    const tasksDone = Object.values(state.tasksDone).filter(Boolean).length;

    const cardsTotal = window.INTERVIEW_DATA.cards.length;
    const cardsDone = Object.values(state.cardsKnown).filter(Boolean).length;

    const projTotal = window.INTERVIEW_DATA.projects.reduce((s, p) => s + p.steps.length, 0);
    const projDone = Object.values(state.projectsDone).filter(Boolean).length;

    const daysDone = window.PLAN_42.filter(d => isDayComplete(d).complete).length;

    const allTotal = lessonsTotal + tasksTotal + cardsTotal + projTotal;
    const allDone = lessonsDone + tasksDone + cardsDone + projDone;
    const pct = allTotal ? Math.round((allDone / allTotal) * 100) : 0;

    return {
      lessonsTotal, lessonsDone,
      tasksTotal, tasksDone,
      cardsTotal, cardsDone,
      projTotal, projDone,
      daysDone,
      allTotal, allDone, pct,
      streak: calcStreak(),
      todayActions: state.activityLog[todayStr(0)] || 0
    };
  }

  function getFirstOpenDay() {
    const open = window.PLAN_42.find(d => !isDayComplete(d).complete);
    return open ? open.day : 42;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function updateGlobalCounters() {
    const st = calcStats();
    document.getElementById("nav-total-pct").textContent = `${st.pct}%`;
    document.getElementById("nav-days-cnt").textContent = `${st.daysDone}/42`;
    document.getElementById("nav-lessons-cnt").textContent = `${st.lessonsDone}/${st.lessonsTotal}`;
    document.getElementById("nav-tasks-cnt").textContent = `${st.tasksDone}/${st.tasksTotal}`;
    document.getElementById("nav-cards-cnt").textContent = `${st.cardsDone}/${st.cardsTotal}`;
    document.getElementById("nav-proj-cnt").textContent = `${st.projDone}/${st.projTotal}`;
    document.getElementById("sidebar-pct").textContent = `${st.pct}%`;
    document.getElementById("sidebar-bar").style.width = `${st.pct}%`;
    document.getElementById("sidebar-streak").textContent = `${st.streak} дн`;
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
    if (currentView === "calendar") renderCalendar();
    if (currentView === "lessons") renderLessons();
    if (currentView === "trainer") renderTrainer();
    if (currentView === "sandbox") renderSandbox();
    if (currentView === "interview") renderInterview();
    if (currentView === "projects") renderProjects();
  }

  // ================= DASHBOARD =================
  function renderDashboard() {
    const st = calcStats();
    const curDayNum = getFirstOpenDay();
    const curDay = window.PLAN_42.find(d => d.day === curDayNum) || window.PLAN_42[0];
    document.getElementById("btn-continue").textContent = `Продолжить День ${curDay.day}`;

    document.getElementById("dash-stats").innerHTML = `
      <div class="stat-card">
        <div class="muted small">Общая готовность</div>
        <div class="stat-val">${st.pct}%</div>
        <div class="bar-track"><div class="bar-fill ${st.pct >= 80 ? "ok" : ""}" style="width:${st.pct}%"></div></div>
      </div>
      <div class="stat-card">
        <div class="muted small">Задачи с собесов</div>
        <div class="stat-val">${st.tasksDone} / ${st.tasksTotal}</div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((st.tasksDone / st.tasksTotal) * 100)}%"></div></div>
      </div>
      <div class="stat-card">
        <div class="muted small">Пройдено дней</div>
        <div class="stat-val">${st.daysDone} / 42</div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((st.daysDone / 42) * 100)}%"></div></div>
      </div>
      <div class="stat-card">
        <div class="muted small">Серия активности</div>
        <div class="stat-val" style="color:var(--accent);">${st.streak} дн</div>
        <div class="muted small">Сегодня действий: ${st.todayActions}</div>
      </div>
    `;

    // 56-day (8 weeks) activity heatmap
    const hm = document.getElementById("activity-heatmap");
    const hmInfo = document.getElementById("heatmap-info");
    const cells = [];
    for (let i = -55; i <= 0; i++) {
      const ds = todayStr(i);
      const cnt = state.activityLog[ds] || 0;
      const lv = cnt === 0 ? 0 : cnt <= 1 ? 1 : cnt <= 3 ? 2 : cnt <= 6 ? 3 : 4;
      cells.push({ ds, cnt, lv, isToday: i === 0 });
    }
    hm.innerHTML = cells.map(c => `
      <div class="hm-cell lv${c.lv} ${c.isToday ? "today" : ""}" data-ds="${c.ds}" data-cnt="${c.cnt}" title="${c.ds}: ${c.cnt} действий"></div>
    `).join("");

    hm.querySelectorAll(".hm-cell").forEach(el => {
      el.addEventListener("mouseenter", () => {
        hmInfo.textContent = `${el.dataset.ds}: ${el.dataset.cnt} выполненных действий`;
      });
    });

    document.getElementById("today-goal-label").textContent = `Цель дня: ${Math.min(st.todayActions, 3)} / 3 действий`;

    // Today's focused card
    const dayProg = isDayComplete(curDay);
    const todayCard = document.getElementById("dash-today-card");
    todayCard.innerHTML = `
      <div class="card-head">
        <div>
          <span class="badge accent">День ${curDay.day} · Неделя ${curDay.week}</span>
          <h2 style="margin-top:8px;">${escapeHtml(curDay.title)}</h2>
        </div>
        <span class="mono small muted">${dayProg.done}/${dayProg.total}</span>
      </div>
      <div class="stack" style="gap:8px;">
        ${curDay.lessons.map(id => {
          const l = window.LESSONS_DATA.find(x => x.id === id);
          if (!l) return "";
          const done = Boolean(state.lessonsDone[id]);
          return `<div class="check-row ${done ? "done" : ""}" data-jump-lesson="${id}" style="justify-content:space-between;">
            <span><strong>Урок:</strong> ${escapeHtml(l.title)}</span>
            <span class="badge ${done ? "ok" : ""}">${done ? "OK" : "Открыть"}</span>
          </div>`;
        }).join("")}
        ${curDay.tasks.map(id => {
          const t = window.TASKS_DATA.find(x => x.id === id);
          if (!t) return "";
          const done = Boolean(state.tasksDone[id]);
          return `<div class="check-row ${done ? "done" : ""}" data-jump-task="${id}" style="justify-content:space-between;">
            <span><strong>Задача ${t.id}:</strong> ${escapeHtml(t.title)}</span>
            <span class="badge ${done ? "ok" : ""}">${done ? "OK" : "Решить"}</span>
          </div>`;
        }).join("")}
        <label class="check-row ${state.dayExtrasDone[curDay.day] ? "done" : ""}">
          <input type="checkbox" id="dash-extra-cb" ${state.dayExtrasDone[curDay.day] ? "checked" : ""} />
          <span><strong>Практика дня:</strong> ${escapeHtml(curDay.extra)}</span>
        </label>
      </div>
    `;

    todayCard.querySelectorAll("[data-jump-lesson]").forEach(el => {
      el.onclick = () => { state.activeLessonId = el.dataset.jumpLesson; switchView("lessons"); };
    });
    todayCard.querySelectorAll("[data-jump-task]").forEach(el => {
      el.onclick = () => {
        state.activeTaskId = el.dataset.jumpTask;
        topicFilter = "all";
        compFilter = "all";
        hintLevel = 0;
        switchView("trainer");
      };
    });
    document.getElementById("dash-extra-cb").onchange = (e) => {
      state.dayExtrasDone[curDay.day] = e.target.checked;
      saveState(e.target.checked);
      renderDashboard();
    };

    // Competency matrix
    const comps = [
      {
        name: "SQL База и JOIN",
        items: [
          ...window.LESSONS_DATA.filter(l => l.competency === "SQL Core").map(l => Boolean(state.lessonsDone[l.id])),
          ...window.TASKS_DATA.filter(t => t.topic === "SQL База").map(t => Boolean(state.tasksDone[t.id]))
        ]
      },
      {
        name: "SQL Оконные и Оптимизация",
        items: [
          ...window.LESSONS_DATA.filter(l => l.competency === "SQL Window").map(l => Boolean(state.lessonsDone[l.id])),
          ...window.TASKS_DATA.filter(t => t.topic === "SQL Оконные").map(t => Boolean(state.tasksDone[t.id]))
        ]
      },
      {
        name: "Python, API, Pandas, Parquet",
        items: [
          ...window.LESSONS_DATA.filter(l => l.competency === "Python").map(l => Boolean(state.lessonsDone[l.id])),
          ...window.TASKS_DATA.filter(t => t.topic === "Python").map(t => Boolean(state.tasksDone[t.id]))
        ]
      },
      {
        name: "DWH, SCD2, Airflow, ClickHouse",
        items: [
          ...window.LESSONS_DATA.filter(l => l.competency === "DWH & ETL").map(l => Boolean(state.lessonsDone[l.id])),
          ...window.TASKS_DATA.filter(t => t.topic === "БД и ETL").map(t => Boolean(state.tasksDone[t.id]))
        ]
      },
      {
        name: "Linux, Git и Docker",
        items: [
          ...window.LESSONS_DATA.filter(l => l.competency === "Linux, Git & Docker").map(l => Boolean(state.lessonsDone[l.id])),
          ...window.TASKS_DATA.filter(t => t.topic === "Git и Docker").map(t => Boolean(state.tasksDone[t.id]))
        ]
      },
      {
        name: "Метрики, A/B и 2 проекта",
        items: [
          ...window.LESSONS_DATA.filter(l => l.competency === "Metrics & Cases").map(l => Boolean(state.lessonsDone[l.id])),
          ...window.INTERVIEW_DATA.projects.flatMap(p => p.steps.map(s => Boolean(state.projectsDone[s.id])))
        ]
      }
    ];

    const badge = document.getElementById("readiness-badge");
    if (st.pct >= 80) { badge.textContent = "Готов к подаче в бигтех"; badge.className = "badge ok"; }
    else if (st.pct >= 45) { badge.textContent = "Средний прогресс"; badge.className = "badge accent"; }
    else { badge.textContent = "Набор базы"; badge.className = "badge"; }

    document.getElementById("competency-matrix").innerHTML = comps.map(c => {
      const ok = c.items.filter(Boolean).length;
      const tot = c.items.length || 1;
      const p = Math.round((ok / tot) * 100);
      return `
        <div class="comp-item">
          <div class="comp-top">
            <span>${c.name}</span>
            <span class="mono small">${p}%</span>
          </div>
          <div class="bar-track"><div class="bar-fill ${p === 100 ? "ok" : ""}" style="width:${p}%"></div></div>
          <div class="muted small mono" style="margin-top:6px;">${ok} / ${tot} пунктов</div>
        </div>
      `;
    }).join("");
  }

  document.getElementById("btn-continue").onclick = () => {
    state.selectedDay = getFirstOpenDay();
    switchView("calendar");
  };
  document.getElementById("btn-open-sandbox").onclick = () => switchView("sandbox");

  // ================= 42-DAY CALENDAR =================
  function renderCalendar() {
    const st = calcStats();
    document.getElementById("calendar-summary").textContent = `Закрыто дней: ${st.daysDone} / 42`;

    const weekNames = {
      1: "Неделя 1 · SQL База и JOIN",
      2: "Неделя 2 · Оконные функции и оптимизация",
      3: "Неделя 3 · Python, API, Pandas, Parquet",
      4: "Неделя 4 · DWH, SCD2, Airflow, ClickHouse",
      5: "Неделя 5 · Linux, Git, Docker + Проект 1",
      6: "Неделя 6 · Проект 2, Метрики, A/B, Подача"
    };

    const gridWrap = document.getElementById("days-grid-wrap");
    let html = "";
    for (let w = 1; w <= 6; w++) {
      const days = window.PLAN_42.filter(d => d.week === w);
      const doneW = days.filter(d => isDayComplete(d).complete).length;
      html += `
        <div>
          <div class="week-block-head">
            <span>${weekNames[w]}</span>
            <span class="mono">${doneW}/7</span>
          </div>
          <div class="week-row">
            ${days.map(d => {
              const pr = isDayComplete(d);
              const cls = pr.complete ? "done" : pr.started ? "partial" : "";
              const sel = state.selectedDay === d.day ? "selected" : "";
              return `<button type="button" class="day-tile ${cls} ${sel}" data-day="${d.day}">
                <span>Д${d.day}</span>
                <span class="day-tile-sub">${pr.done}/${pr.total}</span>
              </button>`;
            }).join("")}
          </div>
        </div>
      `;
    }
    gridWrap.innerHTML = html;

    gridWrap.querySelectorAll(".day-tile").forEach(btn => {
      btn.onclick = () => {
        state.selectedDay = Number(btn.dataset.day);
        saveState(false);
        renderCalendar();
      };
    });

    const d = window.PLAN_42.find(x => x.day === state.selectedDay) || window.PLAN_42[0];
    const pr = isDayComplete(d);
    const resources = window.WEEK_RESOURCES[d.week] || [];

    const pane = document.getElementById("day-detail-pane");
    pane.innerHTML = `
      <div class="card-head">
        <div>
          <span class="badge accent">День ${d.day} из 42 · ${escapeHtml(d.track)}</span>
          <h2 style="font-size:17px; margin-top:8px;">${escapeHtml(d.title)}</h2>
        </div>
        <span class="badge ${pr.complete ? "ok" : ""}">${pr.complete ? "День закрыт" : `${pr.done}/${pr.total}`}</span>
      </div>

      <div class="stack" style="gap:9px;">
        ${d.lessons.map(id => {
          const l = window.LESSONS_DATA.find(x => x.id === id);
          if (!l) return "";
          const ok = Boolean(state.lessonsDone[id]);
          return `<div class="check-row ${ok ? "done" : ""}" data-open-lesson="${id}" style="justify-content:space-between;">
            <span><strong>Урок:</strong> ${escapeHtml(l.title)}</span>
            <span class="badge ${ok ? "ok" : ""}">${ok ? "Пройден" : "Читать"}</span>
          </div>`;
        }).join("")}

        ${d.tasks.map(id => {
          const t = window.TASKS_DATA.find(x => x.id === id);
          if (!t) return "";
          const ok = Boolean(state.tasksDone[id]);
          return `<div class="check-row ${ok ? "done" : ""}" data-open-task="${id}" style="justify-content:space-between;">
            <span><strong>Задача ${t.id} (${t.company}):</strong> ${escapeHtml(t.title)}</span>
            <span class="badge ${ok ? "ok" : ""}">${ok ? "Решена" : "Решить"}</span>
          </div>`;
        }).join("")}

        ${d.cards.length ? `
          <div class="check-row" id="day-open-cards" style="justify-content:space-between;">
            <span><strong>Вопросы собеса:</strong> ${d.cards.length} карточек по теме дня</span>
            <span class="badge">${d.cards.filter(id => state.cardsKnown[id]).length}/${d.cards.length}</span>
          </div>
        ` : ""}

        <label class="check-row ${state.dayExtrasDone[d.day] ? "done" : ""}">
          <input type="checkbox" id="day-extra-check" ${state.dayExtrasDone[d.day] ? "checked" : ""} />
          <span><strong>Внешняя практика:</strong> ${escapeHtml(d.extra)}</span>
        </label>
      </div>

      ${resources.length ? `
        <div style="margin-top:16px; padding-top:14px; border-top:1px solid var(--border);">
          <div class="eyebrow">Ресурсы недели ${d.week}</div>
          <div class="btn-row" style="margin-top:8px;">
            ${resources.map(r => `<a class="badge" href="${r.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.name)} ↗</a>`).join("")}
          </div>
        </div>
      ` : ""}
    `;

    pane.querySelectorAll("[data-open-lesson]").forEach(el => {
      el.onclick = () => { state.activeLessonId = el.dataset.openLesson; switchView("lessons"); };
    });
    pane.querySelectorAll("[data-open-task]").forEach(el => {
      el.onclick = () => {
        state.activeTaskId = el.dataset.openTask;
        topicFilter = "all";
        compFilter = "all";
        hintLevel = 0;
        switchView("trainer");
      };
    });
    const openCardsBtn = document.getElementById("day-open-cards");
    if (openCardsBtn) {
      openCardsBtn.onclick = () => {
        const firstIdx = window.INTERVIEW_DATA.cards.findIndex(c => c.id === d.cards[0]);
        if (firstIdx >= 0) state.activeCardIdx = firstIdx;
        cardFilter = "all";
        cardRevealed = false;
        switchView("interview");
      };
    }
    document.getElementById("day-extra-check").onchange = (e) => {
      state.dayExtrasDone[d.day] = e.target.checked;
      saveState(e.target.checked);
      renderCalendar();
    };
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
      btn.onclick = () => {
        state.activeLessonId = btn.dataset.lid;
        saveState(false);
        renderLessons();
      };
    });

    const lesson = window.LESSONS_DATA.find(l => l.id === state.activeLessonId) || window.LESSONS_DATA[0];
    const lessonIdx = window.LESSONS_DATA.indexOf(lesson);
    const isDone = Boolean(state.lessonsDone[lesson.id]);

    const viewer = document.getElementById("lesson-viewer");
    viewer.innerHTML = `
      <div class="card-head" style="margin-bottom:10px;">
        <span class="mono muted small">${escapeHtml(lesson.module)} · ${lesson.duration}</span>
        <span class="badge ${isDone ? "ok" : ""}">${isDone ? "Пройдено" : "Не пройдено"}</span>
      </div>
      <h2 style="font-size:18px; margin-bottom:6px;">${escapeHtml(lesson.title)}</h2>
      <p class="muted" style="margin:0 0 16px;">${escapeHtml(lesson.summary)}</p>

      ${lesson.body.map(sec => `
        <div style="margin-bottom:14px;">
          <h3>${escapeHtml(sec.heading)}</h3>
          <p style="margin:0;">${escapeHtml(sec.text)}</p>
        </div>
      `).join("")}

      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:16px;">
        <span class="eyebrow" style="margin:0;">Пример кода</span>
        <button type="button" class="btn-ghost" id="btn-copy-lcode" style="padding:4px 10px; font-size:12px;">Копировать</button>
      </div>
      <pre>${escapeHtml(lesson.code)}</pre>

      <div class="callout trap">
        <strong>Ловушка на собеседовании:</strong> ${escapeHtml(lesson.trap)}
      </div>

      <div style="margin-top:18px; padding-top:14px; border-top:1px solid var(--border);">
        <p class="eyebrow">Мини-проверка</p>
        <div style="font-weight:500; margin-bottom:6px;">${escapeHtml(lesson.check.question)}</div>
        <div id="lesson-opts">
          ${lesson.check.options.map((o, i) => `<button type="button" class="opt-btn" data-o="${i}">${escapeHtml(o)}</button>`).join("")}
        </div>
        <div id="lesson-fb" style="margin-top:8px;"></div>
      </div>

      <div class="btn-row" style="justify-content:space-between; margin-top:18px; padding-top:14px; border-top:1px solid var(--border);">
        <button type="button" class="btn-ghost" id="btn-toggle-lesson">
          ${isDone ? "Снять отметку" : "Отметить пройденным"}
        </button>
        ${lessonIdx < window.LESSONS_DATA.length - 1 ? `<button type="button" class="btn-primary" id="btn-next-lesson">Следующий урок</button>` : ""}
      </div>
    `;

    document.getElementById("btn-copy-lcode").onclick = (e) => {
      navigator.clipboard?.writeText(lesson.code);
      e.target.textContent = "Скопировано";
      setTimeout(() => { e.target.textContent = "Копировать"; }, 1200);
    };

    const opts = document.getElementById("lesson-opts");
    const fb = document.getElementById("lesson-fb");
    opts.querySelectorAll(".opt-btn").forEach(b => {
      b.onclick = () => {
        const ch = Number(b.dataset.o);
        opts.querySelectorAll(".opt-btn").forEach(x => x.classList.remove("correct", "wrong"));
        if (ch === lesson.check.correct) {
          b.classList.add("correct");
          fb.innerHTML = `<div class="callout ok" style="margin:0;"><strong>Верно.</strong> ${escapeHtml(lesson.check.explain)}</div>`;
        } else {
          b.classList.add("wrong");
          fb.innerHTML = `<div class="callout err" style="margin:0;"><strong>Неверно.</strong> ${escapeHtml(lesson.check.explain)}</div>`;
        }
      };
    });

    document.getElementById("btn-toggle-lesson").onclick = () => {
      const next = !isDone;
      state.lessonsDone[lesson.id] = next;
      saveState(next);
      renderLessons();
    };

    const btnNext = document.getElementById("btn-next-lesson");
    if (btnNext) {
      btnNext.onclick = () => {
        const newlyDone = !state.lessonsDone[lesson.id];
        state.lessonsDone[lesson.id] = true;
        state.activeLessonId = window.LESSONS_DATA[lessonIdx + 1].id;
        saveState(newlyDone);
        renderLessons();
      };
    }
  }

  // ================= TRAINER (LIVE SQLITE + CODE) =================
  const blindCb = document.getElementById("toggle-blind-mode");
  blindCb.checked = Boolean(state.blindMode);
  blindCb.onchange = () => {
    state.blindMode = blindCb.checked;
    saveState(false);
    renderTrainer();
  };

  document.querySelectorAll("#trainer-topic-filters .pill").forEach(btn => {
    btn.onclick = () => {
      topicFilter = btn.dataset.topic;
      document.querySelectorAll("#trainer-topic-filters .pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      syncActiveTask();
      renderTrainer();
    };
  });

  document.querySelectorAll("#trainer-company-filters .pill").forEach(btn => {
    btn.onclick = () => {
      compFilter = btn.dataset.comp;
      document.querySelectorAll("#trainer-company-filters .pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      syncActiveTask();
      renderTrainer();
    };
  });

  function getFilteredTasks() {
    return window.TASKS_DATA.filter(t => {
      const okTopic = topicFilter === "all" || t.topic === topicFilter;
      const okComp = compFilter === "all" || t.company.includes(compFilter);
      return okTopic && okComp;
    });
  }

  function syncActiveTask() {
    const f = getFilteredTasks();
    if (f.length && !f.some(t => t.id === state.activeTaskId)) {
      state.activeTaskId = f[0].id;
      hintLevel = 0;
    }
  }

  function renderTrainer() {
    const st = calcStats();
    document.getElementById("trainer-summary").textContent = `${st.tasksDone} / ${st.tasksTotal} решено`;

    const filtered = getFilteredTasks();
    const sidebar = document.getElementById("tasks-sidebar");
    if (!filtered.length) {
      sidebar.innerHTML = `<div class="muted small" style="padding:12px;">Нет задач под выбранные фильтры</div>`;
      document.getElementById("task-workspace").innerHTML = `<p class="muted">Сбрось один из фильтров сверху.</p>`;
      return;
    }

    sidebar.innerHTML = filtered.map(t => `
      <button type="button" class="list-btn ${state.activeTaskId === t.id ? "active" : ""}" data-tid="${t.id}">
        <div>
          <div class="mono muted" style="font-size:11px;">${t.id} · ${escapeHtml(t.company)} · ${t.level}</div>
          <div>${escapeHtml(t.title)}</div>
        </div>
        <span class="status-dot ${state.tasksDone[t.id] ? "done" : ""}"></span>
      </button>
    `).join("");

    sidebar.querySelectorAll(".list-btn").forEach(btn => {
      btn.onclick = () => {
        state.activeTaskId = btn.dataset.tid;
        hintLevel = 0;
        saveState(false);
        renderTrainer();
      };
    });

    const task = filtered.find(t => t.id === state.activeTaskId) || filtered[0];
    const isSolved = Boolean(state.tasksDone[task.id]);
    const isSqlLive = task.engine === "sql" || task.engine === "sql_dml";
    const savedCode = state.taskCode[task.id] !== undefined ? state.taskCode[task.id] : task.starter;

    // Live table preview HTML for SQL tasks
    let tablesPreviewHtml = "";
    if (isSqlLive && task.tables && sqlReady) {
      tablesPreviewHtml = `
        <details class="preview-details" style="margin:10px 0;">
          <summary>Показать входные таблицы (${task.tables.join(", ")})</summary>
          ${task.tables.map(tbl => {
            const r = execSqlSelect(`SELECT * FROM ${tbl} LIMIT 12;`);
            return `<div style="margin-top:8px;"><span class="mono small muted">${tbl}</span>${renderSqlTableHtml(r.columns, r.values)}</div>`;
          }).join("")}
        </details>
      `;
    } else if (task.schema) {
      tablesPreviewHtml = `<div class="eyebrow">Входные данные / схема</div><pre style="margin-top:6px;">${escapeHtml(task.schema)}</pre>`;
    } else if (task.tables) {
      tablesPreviewHtml = `<div class="eyebrow">Таблицы</div><pre style="margin-top:6px;">${task.tables.map(name => {
        const meta = window.SQL_TABLES_META.find(m => m.name.includes(name));
        return meta ? `${name}(${meta.cols})` : name;
      }).join("\n")}</pre>`;
    }

    const ws = document.getElementById("task-workspace");
    ws.innerHTML = `
      <div class="card-head" style="margin-bottom:8px;">
        <div class="btn-row">
          <span class="badge accent">${escapeHtml(task.company)}</span>
          <span class="badge">${task.id} · ${escapeHtml(task.level)}</span>
          ${isSqlLive ? `<span class="badge ${sqlReady ? "ok" : ""}">${sqlReady ? "Live SQLite" : "SQL Offline"}</span>` : ""}
        </div>
        <span class="badge ${isSolved ? "ok" : ""}">${isSolved ? "Решено" : "В работе"}</span>
      </div>

      <h2 style="font-size:18px; margin-bottom:8px;">${escapeHtml(task.title)}</h2>
      <p style="margin:0 0 12px;">${escapeHtml(task.prompt)}</p>

      ${tablesPreviewHtml}

      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px;">
        <label for="task-editor" class="eyebrow" style="margin:0;">Твоё решение</label>
        <span class="mono small muted">Ctrl + Enter для проверки</span>
      </div>
      <textarea id="task-editor" class="code-input" spellcheck="false">${escapeHtml(savedCode)}</textarea>

      <div class="btn-row">
        <button type="button" class="btn-primary" id="btn-check-task">${isSqlLive && sqlReady ? "Запустить и проверить" : "Проверить решение"}</button>
        ${!state.blindMode ? `
          <button type="button" class="btn-ghost" id="btn-hint-task">Подсказка (${hintLevel}/${task.hints.length})</button>
          <button type="button" class="btn-ghost" id="btn-show-sol">Решение и разбор</button>
        ` : `<span class="muted small">Режим собеса: подсказки скрыты</span>`}
        <button type="button" class="btn-ghost" id="btn-reset-code">Сбросить код</button>
      </div>

      <div id="task-feedback"></div>
      <div id="task-hints"></div>
      <div id="task-solution"></div>
    `;

    const editor = document.getElementById("task-editor");
    editor.addEventListener("input", () => {
      state.taskCode[task.id] = editor.value;
      saveState(false);
    });
    editor.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const s = editor.selectionStart, end = editor.selectionEnd;
        editor.value = editor.value.substring(0, s) + "    " + editor.value.substring(end);
        editor.selectionStart = editor.selectionEnd = s + 4;
        state.taskCode[task.id] = editor.value;
      } else if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        runTaskCheck();
      }
    });

    function runTaskCheck() {
      const code = editor.value.trim();
      const fb = document.getElementById("task-feedback");
      if (!code) {
        fb.innerHTML = `<div class="callout err">Поле пустое. Напиши решение и запусти проверку.</div>`;
        return;
      }

      // LIVE SQL SELECT GRADING
      if (task.engine === "sql" && sqlReady) {
        const userRes = execSqlSelect(code);
        if (!userRes.ok) {
          fb.innerHTML = `<div class="callout err"><strong>Ошибка SQLite:</strong> ${escapeHtml(userRes.error)}</div>`;
          return;
        }
        const expRes = execSqlSelect(task.solution);
        const passed = compareResultSets(userRes.values, expRes.values, Boolean(task.ordered));

        if (passed) {
          const newlyDone = !state.tasksDone[task.id];
          state.tasksDone[task.id] = true;
          saveState(newlyDone);
          const nextIdx = filtered.findIndex(t => t.id === task.id) + 1;
          fb.innerHTML = `
            <div class="callout ok">
              <strong>Тест пройден (${userRes.values.length} строк · ${userRes.ms} мс).</strong><br/>
              <span class="muted">${escapeHtml(task.explain)}</span>
              ${nextIdx < filtered.length ? `<div style="margin-top:10px;"><button type="button" class="btn-primary" id="btn-go-next">Следующая задача</button></div>` : ""}
            </div>
            <div class="eyebrow" style="margin-top:10px;">Вывод твоего запроса</div>
            ${renderSqlTableHtml(userRes.columns, userRes.values)}
          `;
          sidebar.querySelector(`[data-tid="${task.id}"] .status-dot`)?.classList.add("done");
          const btnGo = document.getElementById("btn-go-next");
          if (btnGo) btnGo.onclick = () => { state.activeTaskId = filtered[nextIdx].id; hintLevel = 0; renderTrainer(); };
        } else {
          fb.innerHTML = `
            <div class="callout err">
              <strong>Результат не совпал с эталоном</strong> (получено строк: ${userRes.values.length}, ожидалось: ${expRes.values.length}${task.ordered ? ", порядок строк важен" : ""}).
            </div>
            <div class="eyebrow" style="margin-top:10px;">Твой вывод (${userRes.ms} мс)</div>
            ${renderSqlTableHtml(userRes.columns, userRes.values)}
            <div class="eyebrow" style="margin-top:12px;">Ожидаемый результат</div>
            ${renderSqlTableHtml(expRes.columns, expRes.values)}
          `;
        }
        return;
      }

      // LIVE SQL DML/DDL GRADING
      if (task.engine === "sql_dml" && sqlReady) {
        if (task.extraChecks) {
          const miss = task.extraChecks.filter(c => !c.re.test(code));
          if (miss.length) {
            fb.innerHTML = `<div class="callout err"><strong>Не хватает инженерных требований:</strong><ul style="margin:6px 0 0; padding-left:18px;">${miss.map(m => `<li>${escapeHtml(m.msg)}</li>`).join("")}</ul></div>`;
            return;
          }
        }
        const res = execSqlDml(code, task.verifySql);
        if (!res.ok) {
          fb.innerHTML = `<div class="callout err"><strong>Ошибка SQLite:</strong> ${escapeHtml(res.error)}</div>`;
          return;
        }
        const passed = compareResultSets(res.values, task.expectedRows, true);
        if (passed) {
          const newlyDone = !state.tasksDone[task.id];
          state.tasksDone[task.id] = true;
          saveState(newlyDone);
          fb.innerHTML = `
            <div class="callout ok"><strong>Выполнено и проверено на живой базе (${res.ms} мс).</strong><br/><span class="muted">${escapeHtml(task.explain)}</span></div>
            ${renderSqlTableHtml(res.columns, res.values)}
          `;
          sidebar.querySelector(`[data-tid="${task.id}"] .status-dot`)?.classList.add("done");
        } else {
          fb.innerHTML = `<div class="callout err">Запрос выполнился, но состояние таблицы не совпало с ожидаемым.</div>${renderSqlTableHtml(res.columns, res.values)}`;
        }
        return;
      }

      // PYTHON / OPS / FALLBACK CONSTRUCT GRADING
      const checks = task.checks || task.extraChecks || [{ re: /\bselect\b|\binsert\b|\bcreate\b/i, msg: "Напиши корректный SQL-запрос" }];
      const missing = checks.filter(c => !c.re.test(code));
      if (missing.length === 0) {
        const newlyDone = !state.tasksDone[task.id];
        state.tasksDone[task.id] = true;
        saveState(newlyDone);
        const nextIdx = filtered.findIndex(t => t.id === task.id) + 1;
        fb.innerHTML = `
          <div class="callout ok">
            <strong>Все ключевые конструкции на месте. Задача засчитана.</strong><br/>
            <span class="muted">${escapeHtml(task.explain)}</span>
            ${nextIdx < filtered.length ? `<div style="margin-top:10px;"><button type="button" class="btn-primary" id="btn-go-next">Следующая задача</button></div>` : ""}
          </div>
        `;
        sidebar.querySelector(`[data-tid="${task.id}"] .status-dot`)?.classList.add("done");
        const btnGo = document.getElementById("btn-go-next");
        if (btnGo) btnGo.onclick = () => { state.activeTaskId = filtered[nextIdx].id; hintLevel = 0; renderTrainer(); };
      } else {
        fb.innerHTML = `<div class="callout err"><strong>Чего не хватает:</strong><ul style="margin:6px 0 0; padding-left:18px;">${missing.map(m => `<li>${escapeHtml(m.msg)}</li>`).join("")}</ul></div>`;
      }
    }

    document.getElementById("btn-check-task").onclick = runTaskCheck;
    document.getElementById("btn-reset-code").onclick = () => {
      editor.value = task.starter;
      state.taskCode[task.id] = task.starter;
      saveState(false);
    };

    const hintsBox = document.getElementById("task-hints");
    function drawHints() {
      if (state.blindMode || hintLevel === 0) { hintsBox.innerHTML = ""; return; }
      hintsBox.innerHTML = task.hints.slice(0, hintLevel).map((h, i) => `
        <div class="callout"><strong>Подсказка ${i + 1}:</strong> ${escapeHtml(h)}</div>
      `).join("");
    }
    drawHints();

    const btnHint = document.getElementById("btn-hint-task");
    if (btnHint) {
      btnHint.onclick = () => {
        if (hintLevel < task.hints.length) hintLevel++;
        btnHint.textContent = `Подсказка (${hintLevel}/${task.hints.length})`;
        drawHints();
      };
    }

    const btnSol = document.getElementById("btn-show-sol");
    if (btnSol) {
      btnSol.onclick = () => {
        document.getElementById("task-solution").innerHTML = `
          <div style="margin-top:14px;">
            <div class="eyebrow">Эталонное решение</div>
            <pre>${escapeHtml(task.solution)}</pre>
            <p class="muted small" style="margin:0;">${escapeHtml(task.explain)}</p>
          </div>
        `;
      };
    }
  }

  // ================= SQL SANDBOX =================
  function renderSandbox() {
    const list = document.getElementById("sandbox-tables");
    list.innerHTML = `
      <div class="list-group-title">Таблицы учебной БД</div>
      ${window.SQL_TABLES_META.map(t => `
        <button type="button" class="list-btn" data-tbl="${t.name.split(" ")[0]}">
          <div>
            <div class="mono" style="font-weight:600; font-size:12px;">${escapeHtml(t.name)}</div>
            <div class="muted small" style="margin-top:2px;">${escapeHtml(t.desc)}</div>
          </div>
        </button>
      `).join("")}
    `;

    const ed = document.getElementById("sandbox-editor");
    const out = document.getElementById("sandbox-output");

    function runSandbox() {
      if (!sqlReady) {
        out.innerHTML = `<div class="callout err">SQLite WebAssembly не загрузился (${escapeHtml(sqlErrorReason || "открой через GitHub Pages или python -m http.server")}).</div>`;
        return;
      }
      const q = ed.value.trim();
      if (!q) return;
      const res = execSqlSelect(q);
      if (!res.ok) {
        out.innerHTML = `<div class="callout err"><strong>Ошибка SQLite:</strong> ${escapeHtml(res.error)}</div>`;
      } else {
        out.innerHTML = `
          <div class="muted small mono" style="margin-bottom:6px;">Строк: ${res.values.length} · ${res.ms} мс</div>
          ${renderSqlTableHtml(res.columns, res.values)}
        `;
      }
    }

    list.querySelectorAll(".list-btn").forEach(btn => {
      btn.onclick = () => {
        const tbl = btn.dataset.tbl;
        ed.value = `SELECT * FROM ${tbl} LIMIT 20;`;
        runSandbox();
      };
    });

    document.getElementById("btn-run-sandbox").onclick = runSandbox;
    document.getElementById("btn-clear-sandbox").onclick = () => { ed.value = ""; out.innerHTML = ""; };
    ed.onkeydown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); runSandbox(); }
    };
  }

  // ================= INTERVIEW FLASHCARDS =================
  document.getElementById("cf-all").onclick = () => {
    cardFilter = "all";
    document.getElementById("cf-all").classList.add("active");
    document.getElementById("cf-todo").classList.remove("active");
    state.activeCardIdx = 0; cardRevealed = false;
    renderInterview();
  };
  document.getElementById("cf-todo").onclick = () => {
    cardFilter = "todo";
    document.getElementById("cf-todo").classList.add("active");
    document.getElementById("cf-all").classList.remove("active");
    state.activeCardIdx = 0; cardRevealed = false;
    renderInterview();
  };

  function renderInterview() {
    const cards = cardFilter === "all"
      ? window.INTERVIEW_DATA.cards
      : window.INTERVIEW_DATA.cards.filter(c => !state.cardsKnown[c.id]);

    const stage = document.getElementById("flashcard-stage");
    if (!cards.length) {
      stage.innerHTML = `<div><h2>Все 33 вопроса отмечены как «Знал»</h2><p class="muted">Переключись на «Все», чтобы прогнать повторение перед собеседованием.</p></div>`;
    } else {
      if (state.activeCardIdx >= cards.length) state.activeCardIdx = 0;
      const c = cards[state.activeCardIdx];
      const known = Boolean(state.cardsKnown[c.id]);
      stage.innerHTML = `
        <div>
          <div class="card-head" style="margin-bottom:10px;">
            <span class="badge accent">${escapeHtml(c.tag)}</span>
            <span class="mono muted small">Карточка ${state.activeCardIdx + 1} / ${cards.length}</span>
          </div>
          <h2 style="font-size:18px; line-height:1.45;">${escapeHtml(c.q)}</h2>
          ${cardRevealed ? `<div class="callout ok" style="margin-top:14px;">${escapeHtml(c.a)}</div>` : ""}
        </div>
        <div class="btn-row" style="justify-content:space-between; padding-top:12px; border-top:1px solid var(--border);">
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-reveal">${cardRevealed ? "Скрыть ответ" : "Показать ответ"}</button>
            <button type="button" class="btn-ghost" id="btn-known">${known ? "Убрать из «Знал»" : "Отметить «Знал»"}</button>
          </div>
          <div class="btn-row">
            <button type="button" class="btn-ghost" id="btn-cprev">Назад</button>
            <button type="button" class="btn-ghost" id="btn-cnext">Дальше</button>
          </div>
        </div>
      `;

      document.getElementById("btn-reveal").onclick = () => { cardRevealed = !cardRevealed; renderInterview(); };
      document.getElementById("btn-known").onclick = () => {
        const next = !known;
        state.cardsKnown[c.id] = next;
        cardRevealed = false;
        saveState(next);
        renderInterview();
      };
      document.getElementById("btn-cprev").onclick = () => { state.activeCardIdx = (state.activeCardIdx - 1 + cards.length) % cards.length; cardRevealed = false; renderInterview(); };
      document.getElementById("btn-cnext").onclick = () => { state.activeCardIdx = (state.activeCardIdx + 1) % cards.length; cardRevealed = false; renderInterview(); };
    }

    const overview = document.getElementById("cards-overview");
    overview.innerHTML = cards.map((c, i) => `
      <button type="button" class="mini-card ${i === state.activeCardIdx ? "active" : ""} ${state.cardsKnown[c.id] ? "known" : ""}" data-ci="${i}">
        <div class="mono muted" style="font-size:11px;">${escapeHtml(c.tag)} ${state.cardsKnown[c.id] ? "· OK" : ""}</div>
        <div style="margin-top:4px;">${escapeHtml(c.q.slice(0, 52))}${c.q.length > 52 ? "..." : ""}</div>
      </button>
    `).join("");

    overview.querySelectorAll(".mini-card").forEach(b => {
      b.onclick = () => { state.activeCardIdx = Number(b.dataset.ci); cardRevealed = false; renderInterview(); };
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
          <div class="card-head" style="margin-bottom:8px;">
            <h2 style="margin:0;">${escapeHtml(p.title)}</h2>
            <span class="badge ${done === p.steps.length ? "ok" : ""}">${done} / ${p.steps.length}</span>
          </div>
          <div class="mono muted small" style="margin-bottom:8px;">Стек: ${escapeHtml(p.stack)}</div>
          <p class="muted" style="margin:0 0 12px;">${escapeHtml(p.goal)}</p>
          <div class="bar-track" style="margin-bottom:14px;"><div class="bar-fill ${pct === 100 ? "ok" : ""}" style="width:${pct}%"></div></div>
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
      cb.onchange = () => {
        state.projectsDone[cb.dataset.pid] = cb.checked;
        saveState(cb.checked);
        renderProjects();
      };
    });
  }

  // ================= NAV & BACKUP =================
  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.onclick = () => switchView(btn.dataset.view);
  });

  document.getElementById("btn-export").onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "de-workbench-progress.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  document.getElementById("input-import").onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        state = Object.assign(structuredClone(defaultState), JSON.parse(reader.result));
        saveState(false);
        renderCurrentView();
      } catch {
        alert("Не удалось прочитать файл прогресса.");
      }
    };
    reader.readAsText(file);
  };

  document.getElementById("btn-reset").onclick = () => {
    if (!confirm("Сбросить весь прогресс и историю активности?")) return;
    state = structuredClone(defaultState);
    localStorage.removeItem(STORAGE_KEY);
    renderCurrentView();
  };

  renderCurrentView();
})();
