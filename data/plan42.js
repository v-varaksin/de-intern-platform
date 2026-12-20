window.PLAN_42 = [
  // НЕДЕЛЯ 1: SQL БАЗА И JOIN
  { day: 1, week: 1, track: "SQL База", title: "Порядок выполнения SQL и фильтрация", lessons: ["sql-1"], tasks: ["SQL-01"], cards: ["ic-1"], extra: "Решить 5 базовых задач на sql-academy.org" },
  { day: 2, week: 1, track: "SQL База", title: "GROUP BY, агрегаты и HAVING", lessons: ["sql-2"], tasks: ["SQL-02", "SQL-03"], cards: ["ic-2", "ic-6"], extra: "Сравнить COUNT(*) и COUNT(DISTINCT) в песочнице" },
  { day: 3, week: 1, track: "SQL База", title: "Ловушки LEFT JOIN и Anti-join", lessons: ["sql-3"], tasks: ["SQL-04", "SQL-05"], cards: ["ic-3"], extra: "Решить 5 задач на JOIN в sql-academy.org" },
  { day: 4, week: 1, track: "SQL База", title: "Размножение строк при JOIN с дублями (Ozon/Т-Банк)", lessons: [], tasks: ["SQL-06"], cards: ["ic-5"], extra: "Поэкспериментировать с join_a и join_b в песочнице" },
  { day: 5, week: 1, track: "SQL База", title: "Подзапросы, CTE (WITH) и CASE WHEN", lessons: ["sql-4"], tasks: ["SQL-07", "SQL-08"], cards: [], extra: "Переписать вложенный запрос в 2 CTE" },
  { day: 6, week: 1, track: "SQL База", title: "Воронки и пропавшие события (Яндекс)", lessons: [], tasks: ["SQL-09", "SQL-10"], cards: ["ic-21"], extra: "Закрыть 10 задач на LeetCode SQL 50 (Easy)" },
  { day: 7, week: 1, track: "SQL База", title: "Контрольная недели 1", lessons: [], tasks: ["SQL-11"], cards: ["ic-1", "ic-2", "ic-3"], extra: "Повторить все задачи недели 1 в режиме собеседования (без подсказок)" },

  // НЕДЕЛЯ 2: SQL ОКОННЫЕ И ОПТИМИЗАЦИЯ
  { day: 8, week: 2, track: "SQL Оконные", title: "ROW_NUMBER, RANK, DENSE_RANK", lessons: ["sql-5"], tasks: ["SQL-12", "SQL-13"], cards: ["ic-4"], extra: "Выучить отличие 1,1,3 против 1,1,2" },
  { day: 9, week: 2, track: "SQL Оконные", title: "Топ-2 зарплаты в отделе и 2-я покупка (Яндекс/Т-Банк)", lessons: [], tasks: ["SQL-14", "SQL-15"], cards: [], extra: "Решить 5 задач на оконные на DataLemur" },
  { day: 10, week: 2, track: "SQL Оконные", title: "Смещения LAG и LEAD, рост MoM", lessons: ["sql-6"], tasks: ["SQL-16", "SQL-17"], cards: [], extra: "Проверить деление с NULLIF и 100.0 в песочнице" },
  { day: 11, week: 2, track: "SQL Оконные", title: "Накопительный итог и скользящее среднее 7д", lessons: ["sql-7"], tasks: ["SQL-18", "SQL-19"], cards: [], extra: "Разобрать разницу ROWS BETWEEN и RANGE BETWEEN" },
  { day: 12, week: 2, track: "SQL Оконные", title: "Retention Day-1 и когорты (Ozon/Авито)", lessons: [], tasks: ["SQL-20"], cards: ["ic-19"], extra: "Разобрать запрос Retention по таблице events" },
  { day: 13, week: 2, track: "SQL Оптимизация", title: "Индексы B-Tree, партиционирование и EXPLAIN", lessons: ["sql-8"], tasks: ["OPS-02"], cards: ["ic-7", "ic-8", "ic-22"], extra: "Запомнить 3 причины, что ломает индекс" },
  { day: 14, week: 2, track: "SQL Оптимизация", title: "Контрольная недели 2 (слепой SQL)", lessons: [], tasks: ["SQL-21", "SQL-22"], cards: ["ic-4", "ic-7", "ic-8"], extra: "Решить 5 задач на LeetCode SQL 50 (Medium) без подсказок" },

  // НЕДЕЛЯ 3: PYTHON, API, PANDAS, PARQUET
  { day: 15, week: 3, track: "Python", title: "Структуры list/dict/set и сложность O(1)", lessons: ["py-1"], tasks: ["PY-01", "PY-02"], cards: ["ic-9", "ic-10"], extra: "Повторить list/dict comprehensions" },
  { day: 16, week: 3, track: "Python", title: "Живой кодинг Яндекса/Авито: Counter и строки", lessons: [], tasks: ["PY-08", "PY-09"], cards: [], extra: "Решить задачу топ-N слов без стоп-слов" },
  { day: 17, week: 3, track: "Python", title: "Слияние интервалов и дедупликация потока", lessons: [], tasks: ["PY-10"], cards: [], extra: "Написать merge intervals на чистом Python" },
  { day: 18, week: 3, track: "Python", title: "REST API, requests, timeout, retry и .env", lessons: ["py-2"], tasks: ["PY-03", "PY-07"], cards: ["ic-11"], extra: "Написать локальный скрипт выгрузки курсов ЦБ РФ" },
  { day: 19, week: 3, track: "Python", title: "Pandas: очистка, groupby, merge", lessons: ["py-3"], tasks: ["PY-04", "PY-05", "PY-06"], cards: [], extra: "Пройти 3 урока бесплатного курса Kaggle Pandas" },
  { day: 20, week: 3, track: "Python", title: "Форматы данных: CSV, JSON и Parquet + logging/pytest", lessons: ["py-4"], tasks: ["PY-11"], cards: ["ic-23"], extra: "Разобрать, почему Parquet быстрее и компактнее CSV" },
  { day: 21, week: 3, track: "Python", title: "Контрольная недели 3", lessons: [], tasks: [], cards: ["ic-9", "ic-10", "ic-11", "ic-23"], extra: "Написать мини-скрипт: API -> pandas -> parquet + 1 pytest" },

  // НЕДЕЛЯ 4: DWH, SCD2, AIRFLOW, CLICKHOUSE, DBT
  { day: 22, week: 4, track: "DWH и БД", title: "Ключи, нормализация, Star vs Snowflake", lessons: ["etl-1"], tasks: ["OPS-01"], cards: ["ic-14", "ic-15", "ic-24"], extra: "Нарисовать схему Звезда для интернет-магазина" },
  { day: 23, week: 4, track: "DWH и БД", title: "Слои raw -> dds -> mart и идемпотентность (UPSERT)", lessons: ["etl-2"], tasks: ["SQL-23"], cards: ["ic-12", "ic-13"], extra: "Прогнать UPSERT дважды в SQL-тренажёре" },
  { day: 24, week: 4, track: "DWH и БД", title: "Историчность справочников: SCD Type 1 и Type 2", lessons: ["etl-3"], tasks: ["OPS-07"], cards: ["ic-25"], extra: "Разобрать закрытие старой версии строки через valid_to" },
  { day: 25, week: 4, track: "Оркестрация", title: "Apache Airflow: DAG, операторы, XCom, backfill", lessons: ["etl-4"], tasks: ["OPS-08"], cards: ["ic-26"], extra: "Понять, почему в XCom нельзя передавать DataFrame" },
  { day: 26, week: 4, track: "OLAP и dbt", title: "ClickHouse (MergeTree) и основы dbt", lessons: ["etl-5"], tasks: ["OPS-09"], cards: ["ic-27", "ic-28"], extra: "Сравнить PostgreSQL и ClickHouse по сценариям" },
  { day: 27, week: 4, track: "Big Data (база)", title: "Обзорно: Apache Spark и Kafka для стажёра", lessons: ["etl-6"], tasks: [], cards: ["ic-29", "ic-30"], extra: "Запомнить Lazy Evaluation, Shuffle, Data Skew и топики Kafka" },
  { day: 28, week: 4, track: "DWH и БД", title: "Контрольная недели 4", lessons: [], tasks: [], cards: ["ic-12", "ic-13", "ic-25", "ic-26", "ic-27"], extra: "Пройти все DWH/ETL карточки вслух без подглядывания" },

  // НЕДЕЛЯ 5: LINUX, GIT, DOCKER + ПРОЕКТ 1
  { day: 29, week: 5, track: "Linux и Git", title: "Linux CLI, Bash, логи и процессы", lessons: ["ops-0"], tasks: ["OPS-10"], cards: ["ic-31"], extra: "Потренировать grep, tail, ps, chmod" },
  { day: 30, week: 5, track: "Linux и Git", title: "Git, ветки, PR и .gitignore", lessons: ["ops-1"], tasks: ["OPS-03", "OPS-04"], cards: ["ic-16"], extra: "Пройти первые 8 уровней Learn Git Branching" },
  { day: 31, week: 5, track: "Docker", title: "Dockerfile и docker-compose (Python + PostgreSQL)", lessons: ["ops-2"], tasks: ["OPS-05", "OPS-06"], cards: ["ic-17"], extra: "Поднять локальный PostgreSQL в Docker Compose" },
  { day: 32, week: 5, track: "Проект 1", title: "Старт Проекта 1: репо, Docker, схемы raw/dds/mart", lessons: [], tasks: [], cards: [], extra: "Закрыть шаги 1–3 Проекта 1 на вкладке «Пет-проекты»" },
  { day: 33, week: 5, track: "Проект 1", title: "Проект 1: идемпотентный Python-загрузчик + тесты", lessons: [], tasks: [], cards: [], extra: "Написать загрузчик API -> PostgreSQL с UPSERT и логами" },
  { day: 34, week: 5, track: "Проект 1", title: "Проект 1: SQL-витрины (LAG, скользящее) + README", lessons: [], tasks: [], cards: [], extra: "Оформить README со схемой архитектуры и запуском" },
  { day: 35, week: 5, track: "Проект 2", title: "Старт Проекта 2: датасет Kaggle + проверка качества", lessons: [], tasks: [], cards: [], extra: "Скачать e-commerce датасет, проверить дубли и пропуски" },

  // НЕДЕЛЯ 6: ПРОЕКТ 2, МЕТРИКИ, A/B, ПОДАЧА
  { day: 36, week: 6, track: "Проект 2", title: "Проект 2: SQL-витрины (Retention, RFM, MoM)", lessons: [], tasks: [], cards: [], extra: "Написать 5 чистых аналитических витрин в GitHub" },
  { day: 37, week: 6, track: "Проект 2", title: "Проект 2: BI-дашборд в DataLens + бизнес-выводы", lessons: [], tasks: [], cards: [], extra: "Собрать дашборд и добавить скриншот + 5 выводов в README" },
  { day: 38, week: 6, track: "Метрики и A/B", title: "Продуктовые метрики и дерево декомпозиции", lessons: ["int-1"], tasks: [], cards: ["ic-18", "ic-19", "ic-20"], extra: "Разобрать вслух кейс «упала выручка на 20%»" },
  { day: 39, week: 6, track: "Метрики и A/B", title: "Основы статистики и A/B-тестов (p-value, alpha/beta)", lessons: ["int-3"], tasks: [], cards: ["ic-32", "ic-33"], extra: "Выучить правильное определение p-value" },
  { day: 40, week: 6, track: "Упаковка", title: "Чистое IT-резюме и аудит GitHub-профиля", lessons: ["int-2"], tasks: [], cards: [], extra: "Закрепить 2 проекта на GitHub, собрать резюме на 1 страницу" },
  { day: 41, week: 6, track: "Симуляция", title: "Пробное техническое интервью (SQL + Python + DWH)", lessons: [], tasks: [], cards: ["ic-4", "ic-12", "ic-20", "ic-25", "ic-26"], extra: "Пройти все 33 карточки в режиме «На повторение»" },
  { day: 42, week: 6, track: "Подача", title: "Первая волна подач на стажировки", lessons: [], tasks: [], cards: [], extra: "Отправить заявки в Т-Банк, Яндекс, 2ГИС, ЦФТ (ШИФТ Лаб), Контур, СДЭК, Сбер, Ozon" }
];

window.WEEK_RESOURCES = {
  1: [
    { name: "SQL Academy (тренажёр)", url: "https://sql-academy.org/ru/trainer" },
    { name: "LeetCode SQL 50", url: "https://leetcode.com/studyplan/top-sql-50/" }
  ],
  2: [
    { name: "DataLemur (реальные вопросы)", url: "https://datalemur.com/questions" },
    { name: "PostgreSQL Window Functions", url: "https://www.postgresql.org/docs/current/tutorial-window.html" }
  ],
  3: [
    { name: "Kaggle Pandas (бесплатно)", url: "https://www.kaggle.com/learn/pandas" },
    { name: "Requests Docs", url: "https://requests.readthedocs.io/" }
  ],
  4: [
    { name: "Apache Airflow Concepts", url: "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/index.html" },
    { name: "ClickHouse MergeTree", url: "https://clickhouse.com/docs/en/engines/table-engines/mergetree-family/mergetree" },
    { name: "dbt Learn", url: "https://learn.getdbt.com/" }
  ],
  5: [
    { name: "Learn Git Branching", url: "https://learngitbranching.js.org/?locale=ru_RU" },
    { name: "Docker Get Started", url: "https://docs.docker.com/get-started/" }
  ],
  6: [
    { name: "Т-Образование (Т-Старт)", url: "https://education.tbank.ru/" },
    { name: "Young & Yandex", url: "https://yandex.ru/yaintern/" },
    { name: "ШИФТ Лаб (ЦФТ, НСК/онлайн)", url: "https://shiftproject.ru/" },
    { name: "Хабр Карьера", url: "https://career.habr.com/" },
    { name: "Yandex DataLens", url: "https://datalens.yandex.ru/" }
  ]
};
