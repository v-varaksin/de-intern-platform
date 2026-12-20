window.ROADMAP_DATA = [
  {
    week: 1,
    title: "SQL: уверенная база и агрегации",
    goal: "Свободно писать SELECT, WHERE, GROUP BY, HAVING, JOIN и подзапросы без подглядывания.",
    hours: "18–22 ч",
    external: [
      { name: "SQL Academy (задачи 1–35)", url: "https://sql-academy.org/ru/trainer" },
      { name: "PostgreSQL Tutorial", url: "https://www.postgresqltutorial.com/" }
    ],
    milestones: [
      { id: "w1_1", text: "Пройти уроки 1–4 в разделе «Теория» (SELECT, GROUP BY/HAVING, JOIN, CTE)" },
      { id: "w1_2", text: "Решить все базовые SQL-задачи в тренажёре платформы (SQL-01 .. SQL-07)" },
      { id: "w1_3", text: "Решить 25 задач на SQL Academy (JOIN и группировки)" },
      { id: "w1_4", text: "Разобрать ловушку LEFT JOIN + WHERE и разницу COUNT(*) vs COUNT(DISTINCT)" }
    ]
  },
  {
    week: 2,
    title: "SQL: уровень отборов (оконные функции и индексы)",
    goal: "Уверенно решать задачи с ROW_NUMBER, RANK, LAG/LEAD, накопительными итогами и понимать EXPLAIN.",
    hours: "20–24 ч",
    external: [
      { name: "LeetCode SQL 50", url: "https://leetcode.com/studyplan/top-sql-50/" },
      { name: "DataLemur (SQL Interview)", url: "https://datalemur.com/questions" }
    ],
    milestones: [
      { id: "w2_1", text: "Пройти уроки 5–8 (оконные функции, LAG/LEAD, накопительный итог, индексы)" },
      { id: "w2_2", text: "Решить задачи SQL-08 .. SQL-14 в тренажёре без подсказок" },
      { id: "w2_3", text: "Решить 20 задач на LeetCode SQL 50 (включая Medium)" },
      { id: "w2_4", text: "Решить 10 реальных собеседовательных задач на DataLemur" }
    ]
  },
  {
    week: 3,
    title: "Python для данных, API и Pandas",
    goal: "Уверенно работать со структурами данных, тянуть JSON из REST API, чистить таблицы в pandas.",
    hours: "18–22 ч",
    external: [
      { name: "Kaggle Pandas (бесплатный курс)", url: "https://www.kaggle.com/learn/pandas" },
      { name: "Документация requests", url: "https://requests.readthedocs.io/" }
    ],
    milestones: [
      { id: "w3_1", text: "Пройти уроки 9–11 (list/dict/set, API + JSON, pandas)" },
      { id: "w3_2", text: "Решить все задачи Python в тренажёре (PY-01 .. PY-08)" },
      { id: "w3_3", text: "Написать скрипт, который тянет курсы валют или погоду по API и сохраняет в CSV" },
      { id: "w3_4", text: "Повторить groupby, merge, fillna и базовую визуализацию в Jupyter" }
    ]
  },
  {
    week: 4,
    title: "PostgreSQL, DWH, ETL, Git и Docker",
    goal: "Понимать слои хранилища (raw/dds/mart), идемпотентность, базовый Git и упаковку в Docker Compose.",
    hours: "18–20 ч",
    external: [
      { name: "Learn Git Branching (интерактивно)", url: "https://learngitbranching.js.org/?locale=ru_RU" },
      { name: "Docker Get Started", url: "https://docs.docker.com/get-started/" }
    ],
    milestones: [
      { id: "w4_1", text: "Пройти уроки 12–15 (БД и ключи, слои DWH/ETL, Git/GitHub, Docker)" },
      { id: "w4_2", text: "Решить все задачи по ETL, БД, Git и Docker в тренажёре" },
      { id: "w4_3", text: "Поднять локальный PostgreSQL через docker-compose.yml и подключиться из Python" },
      { id: "w4_4", text: "Сделать первый чистый репозиторий на GitHub с веткой, коммитами и .gitignore" }
    ]
  },
  {
    week: 5,
    title: "Два боевых пет-проекта на GitHub",
    goal: "Собрать и задокументировать 2 проекта, которые ты сам понимаешь до каждой строки и готов защищать.",
    hours: "22–28 ч",
    external: [
      { name: "Kaggle Datasets", url: "https://www.kaggle.com/datasets" },
      { name: "Yandex DataLens (бесплатный BI)", url: "https://datalens.yandex.ru/" }
    ],
    milestones: [
      { id: "w5_1", text: "Собрать Проект 1: сквозной ETL-пайплайн (API -> Python -> PostgreSQL в Docker -> SQL-витрины)" },
      { id: "w5_2", text: "Добавить идемпотентность (UPSERT / ON CONFLICT), логирование и понятный README.md" },
      { id: "w5_3", text: "Собрать Проект 2: сквозной анализ датасета e-commerce (SQL + Pandas + дашборд в DataLens)" },
      { id: "w5_4", text: "Опубликовать оба проекта на GitHub со скриншотами и схемой архитектуры" }
    ]
  },
  {
    week: 6,
    title: "Собеседования, резюме и подача в волны",
    goal: "Закрыть 20 типовых вопросов техсобеса, собрать чистое IT-резюме и податься на 15+ стажировок.",
    hours: "15–20 ч",
    external: [
      { name: "Т-Образование (Т-Старт)", url: "https://education.tbank.ru/" },
      { name: "Young & Yandex", url: "https://yandex.ru/yaintern/" },
      { name: "Хабр Карьера", url: "https://career.habr.com/" }
    ],
    milestones: [
      { id: "w6_1", text: "Пройти уроки 16–18 (продуктовые метрики, разбор кейсов, оформление резюме)" },
      { id: "w6_2", text: "Пройти все 20 карточек симулятора собеседования в статусе «Знал»" },
      { id: "w6_3", text: "Собрать чистое IT-резюме на 1 страницу со ссылками на 2 проекта GitHub" },
      { id: "w6_4", text: "Подать заявки в Т-Банк, Яндекс, 2ГИС, ЦФТ (ШИФТ Лаб), Контур, СДЭК, Сбер, Ozon" }
    ]
  }
];
