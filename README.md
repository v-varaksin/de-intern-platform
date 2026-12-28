# DE Workbench

![Platform Preview](preview.png)

Интерактивная платформа подготовки к стажировкам **Data Engineer**, **BI-аналитика** и **Data Analyst** за 42 дня.

Внутри встроен движок **SQLite WebAssembly (`sql.js`)**: все SQL-задачи выполняются прямо в браузере на реальных таблицах с автоматической сверкой результата, без бэкенда и регистрации.

## Возможности

![Platform Preview](preview.png)

- **Живой SQL-тренажёр и Песочница:** 23 SQL-задачи + 2 DDL/DML-задачи выполняются в реальной базе SQLite прямо в браузере (поддержка CTE, оконных функций `ROW_NUMBER`, `DENSE_RANK`, `LAG`, `ROWS BETWEEN`, `ON CONFLICT DO UPDATE`). Есть сравнение твоего вывода с эталонной таблицей и режим собеседования без подсказок.
- **Реальный банк задач (44 задачи):** собраны типовые задачи с отборов Яндекса, Т-Банка, Ozon, Авито, 2ГИС, ЦФТ и Сбера по SQL, Python (`Counter`, `Merge Intervals`, `requests`, `pandas`, `Parquet`), DWH (`SCD Type 2`, `UPSERT`), Apache Airflow, ClickHouse (`MergeTree`), Linux CLI, Git и Docker.
- **План на 42 дня и Календарь успехов:** ежедневная программа с привязкой к урокам, задачам и карточкам, 8-недельная тепловая карта активности, серия дней (streak) и матрица готовности по 6 компетенциям.
- **База знаний (24 урока):** структурированная теория по всему стеку стажёра с разбором ловушек на собеседованиях и мини-проверками.
- **Симулятор техсобеса (33 карточки) и 2 пет-проекта:** устные вопросы с фильтром повторения + пошаговые чек-листы для сборки двух репозиториев на GitHub.

## Архитектура

![Platform Preview](preview.png)

```text
de-intern-platform/
├── index.html          # Интерфейс SPA (7 разделов)

![Platform Preview](preview.png)
├── styles.css          # Тёмная тёплая палитра (warm obsidian + amber), адаптивная вёрстка

![Platform Preview](preview.png)
├── app.js              # Логика тренажёра, SQLite WASM автопроверка, heatmap, localStorage

![Platform Preview](preview.png)
├── vendor/
│   ├── sql-wasm.js     # Движок SQLite WebAssembly

![Platform Preview](preview.png)
│   └── sql-wasm.wasm
└── data/
    ├── sql_seed.js     # Учебная БД (8 таблиц: users, orders, events, employees, daily_sales...)

![Platform Preview](preview.png)
    ├── plan42.js       # 42-дневный календарный план + ресурсы по неделям

![Platform Preview](preview.png)
    ├── lessons.js      # 24 урока теории

![Platform Preview](preview.png)
    ├── tasks.js        # 44 практические задачи с автопроверками и подсказками

![Platform Preview](preview.png)
    └── interview.js    # 33 карточки техсобеса и ТЗ двух проектов

![Platform Preview](preview.png)
```

## Локальный запуск

![Platform Preview](preview.png)

Для работы WebAssembly (SQLite в браузере) открой проект через любой локальный HTTP-сервер (или напрямую на GitHub Pages):

```bash
python -m http.server 8000
```
