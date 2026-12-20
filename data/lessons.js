window.LESSONS_DATA = [
  // MODULE 1: SQL BASE
  {
    id: "sql-1",
    module: "Модуль 1. SQL База",
    title: "Порядок выполнения SQL-запроса и фильтрация WHERE",
    duration: "15 мин",
    summary: "Почему алиас из SELECT нельзя использовать в WHERE и как база реально читает твой запрос.",
    body: [
      {
        heading: "Как база читает запрос на самом деле",
        text: "Мы пишем SELECT в самом начале, но база данных выполняет его почти в самом конце. Реальный порядок выполнения: FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT."
      },
      {
        heading: "Что из этого следует на практике",
        text: "Из-за этого порядка в WHERE нельзя сослаться на псевдоним (alias), который ты придумал в SELECT. А вот в ORDER BY уже можно, потому что ORDER BY выполняется после SELECT."
      }
    ],
    code: `-- ОШИБКА: база ещё не знает про alias "net_price" на шаге WHERE
SELECT id, price * 0.9 AS net_price
FROM orders
WHERE net_price > 1000;

-- ПРАВИЛЬНО:
SELECT id, price * 0.9 AS net_price
FROM orders
WHERE price * 0.9 > 1000
ORDER BY net_price DESC
LIMIT 20;`,
    trap: "На собеседованиях часто спрашивают: «Назови порядок выполнения операторов в SQL». Если путаешь WHERE и HAVING или не знаешь, почему алиас не работает в WHERE, это сразу минус.",
    check: {
      question: "В каком из этих блоков МОЖНО использовать псевдоним (AS total), объявленный в SELECT?",
      options: ["В WHERE", "В GROUP BY (в стандартном SQL)", "В ORDER BY", "В ON внутри JOIN"],
      correct: 2,
      explain: "ORDER BY выполняется после SELECT, поэтому псевдонимы из SELECT там уже видны."
    }
  },
  {
    id: "sql-2",
    module: "Модуль 1. SQL База",
    title: "GROUP BY, агрегатные функции и отличие WHERE от HAVING",
    duration: "20 мин",
    summary: "Схлопывание строк, подсчёт уникальных значений и фильтрация групп.",
    body: [
      {
        heading: "Как работает GROUP BY",
        text: "GROUP BY собирает строки с одинаковыми значениями в одну группу и применяет агрегатные функции: COUNT, SUM, AVG, MIN, MAX. Все колонки в SELECT, которые не обёрнуты в агрегатную функцию, обязаны быть перечислены в GROUP BY."
      },
      {
        heading: "WHERE против HAVING",
        text: "WHERE отсекает отдельные сырые строки ДО группировки. HAVING отсекает уже готовые группы ПОСЛЕ группировки. Например, сначала WHERE оставляет только оплаченные заказы, а потом HAVING оставляет только города с выручкой выше 100 000."
      },
      {
        heading: "COUNT(*) vs COUNT(col) vs COUNT(DISTINCT col)",
        text: "COUNT(*) считает все строки, включая NULL. COUNT(col) считает только непустые значения в колонке. COUNT(DISTINCT col) считает только уникальные непустые значения."
      }
    ],
    code: `SELECT
    city,
    COUNT(*) AS total_orders,
    COUNT(DISTINCT user_id) AS unique_buyers,
    SUM(amount) AS revenue
FROM orders
WHERE status = 'paid'
GROUP BY city
HAVING SUM(amount) > 100000
ORDER BY revenue DESC;`,
    trap: "Частая ошибка джунов: запихнуть условие по обычной колонке (status = 'paid') в HAVING вместо WHERE. База сначала сгруппирует миллионы лишних строк, и только потом их выбросит.",
    check: {
      question: "Какой оператор нужен, чтобы оставить только клиентов, сделавших больше 3 заказов?",
      options: ["WHERE COUNT(*) > 3", "HAVING COUNT(*) > 3", "GROUP BY COUNT(*) > 3", "FILTER COUNT(*) > 3"],
      correct: 1,
      explain: "Агрегатные функции (COUNT, SUM, AVG) фильтруются только через HAVING после GROUP BY."
    }
  },
  {
    id: "sql-3",
    module: "Модуль 1. SQL База",
    title: "INNER JOIN, LEFT JOIN и главная ловушка с NULL",
    duration: "20 мин",
    summary: "Объединение таблиц без потери данных и без случайного размножения строк.",
    body: [
      {
        heading: "Виды JOIN, которые нужны в 95% задач",
        text: "INNER JOIN оставляет только те строки, у которых нашлась пара в обеих таблицах. LEFT JOIN оставляет ВСЕ строки из левой таблицы, а если пары справа нет, подставляет NULL."
      },
      {
        heading: "Главная ловушка LEFT JOIN + WHERE",
        text: "Если после LEFT JOIN написать в WHERE условие на правую таблицу (например, WHERE o.status = 'paid'), то все строки с NULL справа отбросятся. Твой LEFT JOIN незаметно превратится в INNER JOIN. Чтобы сохранить пользователей без заказов, условие на правую таблицу переносят в ON."
      },
      {
        heading: "Поиск «тех, у кого нет заказов» (Anti-join)",
        text: "Делаешь LEFT JOIN и в WHERE пишешь o.id IS NULL. Это один из самых популярных паттернов на тестах."
      }
    ],
    code: `-- Все пользователи и число их оплаченных заказов (у кого нет -> 0)
SELECT
    u.id,
    COUNT(o.id) AS paid_orders
FROM users u
LEFT JOIN orders o
    ON u.id = o.user_id
   AND o.status = 'paid'
GROUP BY u.id;

-- Пользователи, которые вообще ни разу не делали заказов
SELECT u.id
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE o.id IS NULL;`,
    trap: "Обрати внимание: в первом запросе написано COUNT(o.id), а не COUNT(*). Если написать COUNT(*), то для пользователя без заказов строка с NULL всё равно посчитается как 1, а не 0.",
    check: {
      question: "Что вернёт COUNT(*) для пользователя без заказов после LEFT JOIN?",
      options: ["0", "NULL", "1", "Ошибку"],
      correct: 2,
      explain: "LEFT JOIN оставляет 1 строку с NULL в полях правой таблицы. COUNT(*) посчитает эту строку как 1. Нужно использовать COUNT(o.id)."
    }
  },
  {
    id: "sql-4",
    module: "Модуль 1. SQL База",
    title: "Подзапросы и CTE (WITH): как писать читаемый SQL",
    duration: "15 мин",
    summary: "Разбиваем сложную задачу на простые понятные шаги через WITH.",
    body: [
      {
        heading: "Зачем нужны CTE",
        text: "CTE (Common Table Expression) через конструкцию WITH позволяет вынести промежуточный расчёт в именованную временную таблицу. Вместо трёхэтажного нечитаемого подзапроса внутри FROM ты пишешь линейную цепочку шагов сверху вниз."
      },
      {
        heading: "Как это проверяют на собесах",
        text: "В реальной работе и на техсобесах читаемость кода оценивают почти так же строго, как правильность. Если задачу можно разбить на 2 шага (например, сначала посчитать сумму по пользователям, потом найти средний чек по сегментам), используй WITH."
      }
    ],
    code: `WITH user_totals AS (
    SELECT
        user_id,
        SUM(amount) AS total_spent
    FROM orders
    WHERE status = 'paid'
    GROUP BY user_id
)
SELECT
    COUNT(*) AS vip_users,
    AVG(total_spent) AS avg_vip_spent
FROM user_totals
WHERE total_spent >= 50000;`,
    trap: "Не забывай, что в PostgreSQL можно объявлять несколько CTE подряд через запятую (WITH step1 AS (...), step2 AS (...)), причём step2 может ссылаться на step1.",
    check: {
      question: "Как объявляют вторую CTE сразу после первой в одном запросе?",
      options: ["Пишут второе слово WITH", "Через точку с запятой", "Через запятую без повторного WITH", "В SQL нельзя делать две CTE"],
      correct: 2,
      explain: "Правильный синтаксис: WITH cte1 AS (...), cte2 AS (...) SELECT ... FROM cte2."
    }
  },

  // MODULE 2: SQL INTERN LEVEL
  {
    id: "sql-5",
    module: "Модуль 2. SQL Уровень стажировки",
    title: "Оконные функции: ROW_NUMBER, RANK, DENSE_RANK",
    duration: "25 мин",
    summary: "Главная тема всех тестов Т-Банка, Яндекса, Ozon и Авито. Нумерация и топы внутри групп.",
    body: [
      {
        heading: "Чем оконная функция отличается от GROUP BY",
        text: "GROUP BY схлопывает 100 строк в 5 групп. Оконная функция (OVER) считает значение по группе (PARTITION BY), но СОХРАНЯЕТ все исходные строки таблицы. Это позволяет одновременно видеть и детали конкретного заказа, и его номер по счёту у клиента."
      },
      {
        heading: "Разница трёх функций ранжирования",
        text: "Допустим, у нас зарплаты: 100, 100, 80. ROW_NUMBER() даст 1, 2, 3 (строго уникальные номера). RANK() даст 1, 1, 3 (пропускает двойку после ничьей). DENSE_RANK() даст 1, 1, 2 (без пропусков)."
      },
      {
        heading: "Классическая задача: топ-N в каждой категории",
        text: "Оконную функцию нельзя фильтровать напрямую в WHERE (она считается на шаге SELECT). Поэтому её всегда оборачивают в CTE, а снаружи ставят WHERE rn <= 3."
      }
    ],
    code: `WITH ranked_orders AS (
    SELECT
        user_id,
        order_id,
        amount,
        created_at,
        ROW_NUMBER() OVER (
            PARTITION BY user_id
            ORDER BY created_at DESC
        ) AS rn
    FROM orders
)
SELECT user_id, order_id, amount, created_at
FROM ranked_orders
WHERE rn = 1; -- последний заказ каждого клиента`,
    trap: "Вопрос с 90% собеседований: «Чем отличается RANK от DENSE_RANK?» Выучи пример 1, 1, 3 против 1, 1, 2 наизусть.",
    check: {
      question: "Есть значения 500, 500, 400. Какие ранги присвоит DENSE_RANK() по убыванию?",
      options: ["1, 2, 3", "1, 1, 3", "1, 1, 2", "1, 2, 2"],
      correct: 2,
      explain: "DENSE_RANK не делает пропусков после одинаковых значений: 1, 1, 2."
    }
  },
  {
    id: "sql-6",
    module: "Модуль 2. SQL Уровень стажировки",
    title: "Смещения LAG и LEAD: сравнение с прошлым периодом",
    duration: "20 мин",
    summary: "Считаем рост выручки месяц к месяцу (MoM) и интервал между покупками клиента.",
    body: [
      {
        heading: "Как работают LAG и LEAD",
        text: "LAG(col, 1) заглядывает на 1 строку назад внутри окна (предыдущее значение). LEAD(col, 1) заглядывает на 1 строку вперёд (следующее значение). Третьим аргументом можно передать значение по умолчанию вместо NULL."
      },
      {
        heading: "Где это применяют",
        text: "Две самые частые бизнес-задачи: посчитать, на сколько процентов выросла выручка по сравнению с прошлым месяцем, и найти количество дней между текущей и предыдущей покупкой клиента."
      }
    ],
    code: `WITH monthly AS (
    SELECT
        DATE_TRUNC('month', created_at) AS month,
        SUM(amount) AS revenue
    FROM orders
    WHERE status = 'paid'
    GROUP BY 1
)
SELECT
    month,
    revenue,
    LAG(revenue) OVER (ORDER BY month) AS prev_revenue,
    ROUND(
        (revenue - LAG(revenue) OVER (ORDER BY month)) * 100.0
        / NULLIF(LAG(revenue) OVER (ORDER BY month), 0),
        2
    ) AS growth_pct
FROM monthly;`,
    trap: "Всегда используй NULLIF(denominator, 0) при делении в SQL, иначе при нулевой выручке за прошлый месяц запрос упадёт с ошибкой деления на ноль. Плюс в PostgreSQL деление целого на целое (5 / 2) даёт 2, поэтому умножай на 100.0.",
    check: {
      question: "Какая функция позволяет взять дату ПРЕДЫДУЩЕГО заказа того же пользователя?",
      options: ["LEAD(created_at) OVER (PARTITION BY user_id ORDER BY created_at)", "LAG(created_at) OVER (PARTITION BY user_id ORDER BY created_at)", "FIRST_VALUE(created_at)", "PREV(created_at)"],
      correct: 1,
      explain: "LAG обращается к предыдущей строке в отсортированном окне."
    }
  },
  {
    id: "sql-7",
    module: "Модуль 2. SQL Уровень стажировки",
    title: "Накопительный итог (Running Total) и скользящее среднее",
    duration: "20 мин",
    summary: "SUM() OVER с ORDER BY, доля от общего и рамки окна ROWS BETWEEN.",
    body: [
      {
        heading: "Накопительная сумма",
        text: "Если написать SUM(amount) OVER (ORDER BY dt), база посчитает сумму с начала таблицы до текущей даты (нарастающий итог). Если убрать ORDER BY и оставить SUM(amount) OVER (), получишь общую сумму по всей таблице в каждой строке (удобно считать долю в процентах)."
      },
      {
        heading: "Скользящее среднее за 7 дней",
        text: "Для сглаживания графиков используют рамку окна: ROWS BETWEEN 6 PRECEDING AND CURRENT ROW (текущая строка и 6 предыдущих)."
      }
    ],
    code: `SELECT
    dt,
    daily_revenue,
    SUM(daily_revenue) OVER (ORDER BY dt) AS cumulative_revenue,
    ROUND(
        AVG(daily_revenue) OVER (
            ORDER BY dt
            ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
        ), 2
    ) AS moving_avg_7d,
    ROUND(
        daily_revenue * 100.0 / SUM(daily_revenue) OVER (), 2
    ) AS share_of_total_pct
FROM daily_sales;`,
    trap: "Если в колонке dt есть дубликаты дат, то RANGE BETWEEN (который стоит по умолчанию) сложит все одинаковые даты вместе, а ROWS BETWEEN возьмёт строго физическое число строк.",
    check: {
      question: "Что вернёт SUM(amount) OVER (PARTITION BY category) без ORDER BY внутри скобок?",
      options: ["Накопительную сумму внутри категории", "Общую сумму всей категории в каждой строке этой категории", "Ошибку синтаксиса", "Только первую строку категории"],
      correct: 1,
      explain: "Без ORDER BY окно охватывает всю партицию целиком, возвращая итоговую сумму категории в каждой её строке."
    }
  },
  {
    id: "sql-8",
    module: "Модуль 2. SQL Уровень стажировки",
    title: "Индексы, ключи и чтение плана запроса EXPLAIN",
    duration: "20 мин",
    summary: "Почему один запрос работает 15 секунд, а другой 20 миллисекунд.",
    body: [
      {
        heading: "Что такое индекс (B-Tree)",
        text: "Без индекса база делает Seq Scan (читает все 10 млн строк с диска подряд). Индекс это отсортированная структура (обычно B-Tree), как алфавитный указатель в книге. Он позволяет найти нужные строки за логарифмическое время (Index Scan)."
      },
      {
        heading: "Цена индекса",
        text: "Нельзя вешать индексы на все колонки подряд. Каждый индекс занимает место на диске и замедляет INSERT/UPDATE/DELETE, потому что при записи базе приходится обновлять и таблицу, и все её индексы."
      },
      {
        heading: "Что ломает индекс",
        text: "Если обернуть индексированную колонку в функцию (например, WHERE DATE_TRUNC('year', created_at) = '2026-01-01'), обычный индекс перестанет работать. Пиши через диапазон: WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'."
      }
    ],
    code: `-- Создаём индекс по дате
CREATE INDEX idx_orders_created_at ON orders(created_at);

-- Проверяем реальный план выполнения запроса
EXPLAIN ANALYZE
SELECT *
FROM orders
WHERE created_at >= '2026-12-01'
  AND created_at < '2027-01-01';`,
    trap: "На собесах на Data Engineer почти всегда спрашивают: «Почему нельзя повесить индексы на все столбцы таблицы?» Ответ: замедляется запись (INSERT/UPDATE) и растёт расход диска/памяти.",
    check: {
      question: "Какой способ фильтрации по 2026 году ПОЗВОЛИТ базе использовать индекс по created_at?",
      options: ["WHERE EXTRACT(YEAR FROM created_at) = 2026", "WHERE TO_CHAR(created_at, 'YYYY') = '2026'", "WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'", "Индекс работает одинаково во всех вариантах"],
      correct: 2,
      explain: "Применение функции к колонке в WHERE мешает использовать обычный B-Tree индекс. Диапазон >= и < использует индекс напрямую."
    }
  },

  // MODULE 3: PYTHON FOR DATA
  {
    id: "py-1",
    module: "Модуль 3. Python для данных",
    title: "Структуры данных: list, dict, set и сложность O(1) vs O(n)",
    duration: "15 мин",
    summary: "Как не написать скрипт, который будет работать 4 часа вместо 2 секунд.",
    body: [
      {
        heading: "Главное правило производительности в Python",
        text: "Список (list) и кортеж (tuple) хороши для хранения порядка, но поиск элемента x in my_list идёт перебором от начала до конца за O(n). Множество (set) и словарь (dict) устроены как хеш-таблицы: поиск ключа занимает O(1), мгновенно, даже если там миллион элементов."
      },
      {
        heading: "Безопасное чтение словарей",
        text: "При разборе JSON от API ключи часто пропадают. Вместо d['key'] (который роняет скрипт ошибкой KeyError) используй d.get('key', default_value)."
      }
    ],
    code: `# Быстрая проверка вхождения
banned_ids = {101, 205, 999} # set -> O(1)
active_orders = [o for o in orders if o["user_id"] not in banned_ids]

# Безопасное чтение вложенного JSON
discount = order.get("promo", {}).get("discount_pct", 0)`,
    trap: "Если положить цикл поиска внутри другого цикла по спискам на 100 тысяч строк, получится 10 миллиардов операций O(n*m) и скрипт зависнет. Переведи один из списков в set или dict до цикла.",
    check: {
      question: "Какая сложность поиска элемента `x in collection` для множества `set` в среднем?",
      options: ["O(n)", "O(log n)", "O(1)", "O(n^2)"],
      correct: 2,
      explain: "set реализован на основе хеш-таблицы, поэтому проверка вхождения в среднем выполняется за константное время O(1)."
    }
  },
  {
    id: "py-2",
    module: "Модуль 3. Python для данных",
    title: "Работа с REST API, requests, JSON и обработка ошибок",
    duration: "20 мин",
    summary: "Как Data Engineer забирает данные из внешних сервисов и не роняет пайплайн.",
    body: [
      {
        heading: "Базовый цикл работы с API",
        text: "Библиотека requests отправляет HTTP-запрос (обычно GET с параметрами params и заголовками headers). Обязательно передавай timeout (иначе скрипт может зависнуть навечно) и вызывай response.raise_for_status(), чтобы отловить коды 4xx/5xx."
      },
      {
        heading: "Секреты и токены",
        text: "Никогда не храни API-ключи и пароли от базы прямо в коде (тем более перед пушем на GitHub). Храни их в файле .env (добавленном в .gitignore) и читай через os.getenv('API_KEY')."
      }
    ],
    code: `import os
import requests

API_URL = "https://api.example.com/v1/orders"
TOKEN = os.getenv("API_TOKEN")

def fetch_orders(date_str: str) -> list[dict]:
    resp = requests.get(
        API_URL,
        headers={"Authorization": f"Bearer {TOKEN}"},
        params={"date": date_str},
        timeout=15,
    )
    resp.raise_for_status()
    return resp.json().get("items", [])`,
    trap: "На ревью пет-проекта зашитый в код пароль от базы или API-токен это мгновенный красный флаг. Всегда используй переменные окружения (.env).",
    check: {
      question: "Зачем в requests.get(..., timeout=15) обязательно указывать параметр timeout?",
      options: ["Чтобы ускорить интернет", "Чтобы скрипт не завис бесконечно, если внешний сервер не отвечает", "Без него requests не вернёт JSON", "Чтобы обойти лимиты API"],
      correct: 1,
      explain: "По умолчанию в requests таймаут не ограничен. Если сервер зависнет, твой ETL-пайплайн будет висеть вечно."
    }
  },
  {
    id: "py-3",
    module: "Модуль 3. Python для данных",
    title: "Pandas для аналитики и ETL: очистка, groupby, merge",
    duration: "25 мин",
    summary: "Топ-10 операций в pandas, которые закрывают 90% задач на тестах и в работе.",
    body: [
      {
        heading: "Чтение и первичная очистка",
        text: "pd.read_csv() / pd.read_excel() загружают файл в DataFrame. Первые команды осмотра: df.info(), df.head(), df.isna().sum(). Дубликаты убираются через df.drop_duplicates(subset=['order_id']), пропуски заполняются через df['amount'].fillna(0), даты приводятся через pd.to_datetime(df['created_at'])."
      },
      {
        heading: "Фильтрация, группировка и объединение",
        text: "Фильтрация: df[(df['status'] == 'paid') & (df['amount'] > 0)]. Группировка: df.groupby('city', as_index=False).agg(revenue=('amount', 'sum'), orders=('id', 'count')). Объединение двух таблиц: pd.merge(orders, users, on='user_id', how='left')."
      }
    ],
    code: `import pandas as pd

df = pd.read_csv("orders.csv")
df["created_at"] = pd.to_datetime(df["created_at"])
df = df.drop_duplicates(subset=["order_id"])
df["amount"] = df["amount"].fillna(0)

summary = (
    df[df["status"] == "paid"]
    .groupby("city", as_index=False)
    .agg(
        revenue=("amount", "sum"),
        unique_users=("user_id", "nunique"),
    )
    .sort_values("revenue", ascending=False)
)`,
    trap: "В pandas при объединении условий используют & и | (а не and / or), и каждое условие обязательно берут в круглые скобки: (df['a'] > 1) & (df['b'] < 5).",
    check: {
      question: "Какой метод pandas объединяет два DataFrame по ключу аналогично SQL LEFT JOIN?",
      options: ["pd.concat(df1, df2)", "pd.merge(df1, df2, on='user_id', how='left')", "df1.groupby(df2)", "df1.append(df2)"],
      correct: 1,
      explain: "pd.merge(..., how='left') это прямой аналог LEFT JOIN в SQL."
    }
  },

  // MODULE 4: DB, DWH, ETL
  {
    id: "etl-1",
    module: "Модуль 4. БД, DWH и ETL",
    title: "Устройство БД: Primary Key, Foreign Key и нормализация",
    duration: "15 мин",
    summary: "Как проектировать таблицы, чтобы данные не расползались и не плодили дубли.",
    body: [
      {
        heading: "Ключи таблицы",
        text: "PRIMARY KEY (первичный ключ) однозначно определяет каждую строку таблицы (уникальный и не NULL). FOREIGN KEY (внешний ключ) ссылается на PRIMARY KEY другой таблицы и гарантирует целостность: нельзя записать заказ с несуществующим user_id."
      },
      {
        heading: "OLTP против OLAP",
        text: "OLTP (PostgreSQL в приложении) оптимизирована под тысячи быстрых мелких записей (создать заказ, списать деньги). OLAP (ClickHouse, Greenplum, аналитическое DWH) оптимизирована под быстрое чтение и агрегацию миллионов строк для отчётов."
      }
    ],
    code: `CREATE TABLE users (
    user_id BIGINT PRIMARY KEY,
    email   TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE orders (
    order_id BIGINT PRIMARY KEY,
    user_id  BIGINT NOT NULL REFERENCES users(user_id),
    amount   NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
    status   TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL
);`,
    trap: "Деньги в SQL никогда не хранят в типе FLOAT (из-за ошибок округления 0.1 + 0.2 = 0.30000000000000004). Для денег всегда используют NUMERIC(12, 2) или хранят в копейках как BIGINT.",
    check: {
      question: "Какой тип данных правильно выбрать в PostgreSQL для хранения суммы заказа в рублях с копейками?",
      options: ["FLOAT / DOUBLE PRECISION", "TEXT", "NUMERIC(12, 2)", "BOOLEAN"],
      correct: 2,
      explain: "NUMERIC (или DECIMAL) хранит точные десятичные числа без погрешностей плавающей точки."
    }
  },
  {
    id: "etl-2",
    module: "Модуль 4. БД, DWH и ETL",
    title: "Слои DWH (raw -> dds -> mart) и идемпотентность ETL",
    duration: "25 мин",
    summary: "Архитектура, о которой спрашивают на каждом собеседовании Data Engineer.",
    body: [
      {
        heading: "Трёхслойная архитектура хранилища",
        text: "1) RAW / Staging: сырые данные «как пришли» из API или CRM, без изменений. 2) DDS (Detailed Data Store): очищенные, типизированные, дедуплицированные таблицы со связями. 3) DM / Marts (Витрины): готовые агрегированные таблицы под конкретные отчёты и дашборды (например, выручка по дням и городам)."
      },
      {
        heading: "Идемпотентность (главное слово в Data Engineering)",
        text: "Если твой скрипт загрузки данных за 15 декабря упал на середине и ты запустил его ещё раз (или 5 раз подряд), итоговая таблица должна выглядеть абсолютно одинаково, без задвоенных строк. Это достигается двумя способами: 1) UPSERT (INSERT ... ON CONFLICT DO UPDATE) или 2) DELETE за эту дату + INSERT внутри одной транзакции."
      }
    ],
    code: `-- Идемпотентная вставка (UPSERT) в PostgreSQL
INSERT INTO dds_orders (order_id, user_id, amount, status, updated_at)
VALUES (%s, %s, %s, %s, %s)
ON CONFLICT (order_id) DO UPDATE SET
    amount     = EXCLUDED.amount,
    status     = EXCLUDED.status,
    updated_at = EXCLUDED.updated_at;`,
    trap: "Если на собеседовании спросят «Что случится, если твой DAG/скрипт перезапустят дважды за один день?», правильный ответ: «Ничего плохого, он идемпотентный: использует UPSERT или транзакционный DELETE+INSERT по дате партиции».",
    check: {
      question: "Что означает слово «идемпотентность» применительно к ETL-скрипту?",
      options: ["Скрипт работает только один раз в жизни", "Повторный запуск скрипта за тот же период даёт тот же результат без дублей", "Скрипт написан на Python без библиотек", "Данные сжимаются в два раза"],
      correct: 1,
      explain: "Идемпотентность гарантирует безопасность перезапусков при сбоях сети или базы."
    }
  },

  // MODULE 5: GIT & DOCKER
  {
    id: "ops-1",
    module: "Модуль 5. Git и Docker",
    title: "Git и GitHub: рабочий минимум инженера",
    duration: "15 мин",
    summary: "Все команды Git, которые реально нужны каждый день, без лишней теории.",
    body: [
      {
        heading: "Ежедневный цикл работы",
        text: "git status (посмотреть, что изменилось) -> git add . (подготовить файлы) -> git commit -m 'Add ETL script' (сохранить снимок локально) -> git push (отправить на GitHub). Чтобы забрать свежий код коллег: git pull."
      },
      {
        heading: "Ветки и .gitignore",
        text: "Новые задачи не пишут напрямую в main. Создают ветку: git checkout -b feature/load-orders, делают коммиты, пушат и открывают Pull Request. В файл .gitignore обязательно добавляют .env, __pycache__/, .venv/ и временные CSV-файлы."
      }
    ],
    code: `# Начало новой задачи в отдельной ветке
git checkout -b feat/etl-orders
git status
git add src/etl.py sql/mart_sales.sql
git commit -m "Add idempotent loader for daily orders"
git push -u origin feat/etl-orders`,
    trap: "Никогда не коммить папку .venv (она весит сотни мегабайт) и файл .env с паролями. Всегда начинай репозиторий с файла .gitignore.",
    check: {
      question: "Какие файлы ОБЯЗАТЕЛЬНО нужно добавить в .gitignore в Python-проекте?",
      options: ["README.md и requirements.txt", ".env, .venv/ и __pycache__/", "Все .py файлы", "Dockerfile"],
      correct: 1,
      explain: "Секреты (.env), виртуальное окружение (.venv) и кэш Python (__pycache__) никогда не заливают в Git."
    }
  },
  {
    id: "ops-2",
    module: "Модуль 5. Git и Docker",
    title: "Docker и docker-compose: запускаем Python + PostgreSQL одной командой",
    duration: "20 мин",
    summary: "Почему любой пет-проект с docker-compose.yml сразу выглядит на уровень выше.",
    body: [
      {
        heading: "Зачем нужен Docker",
        text: "Образ (Image) это замороженный чертёж: нужная версия Python, установленные библиотеки из requirements.txt и твой код. Контейнер (Container) это запущенный экземпляр этого образа. Всё изолировано и одинаково работает на Windows, macOS и Linux-сервере."
      },
      {
        heading: "Зачем нужен docker-compose",
        text: "Обычно у инженера данных минимум 2 сервиса: база PostgreSQL и Python-скрипт (а позже ещё Airflow или Metabase). Файл docker-compose.yml описывает все сервисы сразу и поднимает всю инфраструктуру одной командой docker compose up -d."
      }
    ],
    code: `# docker-compose.yml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: dwh
      POSTGRES_USER: de_user
      POSTGRES_PASSWORD: \${DB_PASS}
    ports:
      - "5432:5432"
    volumes:
      - pg_data:/var/lib/postgresql/data

volumes:
  pg_data:`,
    trap: "Без секции volumes данные внутри контейнера PostgreSQL исчезнут после его пересоздания. Volumes сохраняют файлы базы на диске.",
    check: {
      question: "Зачем в docker-compose.yml для PostgreSQL прописывают секцию volumes?",
      options: ["Чтобы ускорить интернет", "Чтобы данные базы не удалились при перезапуске или удалении контейнера", "Чтобы открыть порт 5432", "Чтобы задать пароль"],
      correct: 1,
      explain: "Контейнеры эфемерны. Volume монтирует постоянное хранилище диска, чтобы база переживала перезапуски."
    }
  },

  // MODULE 6: INTERVIEW & METRICS
  {
    id: "int-1",
    module: "Модуль 6. Собеседования и проекты",
    title: "Базовые продуктовые метрики: DAU/MAU, Retention, LTV, CAC, Churn",
    duration: "15 мин",
    summary: "Словарь бизнеса, который спрашивают на стажировках в 2ГИС, Т-Банке, Ozon и Яндексе.",
    body: [
      {
        heading: "Главные 6 метрик",
        text: "DAU / WAU / MAU: число уникальных активных пользователей за день / неделю / месяц. Retention (удержание): какой процент пользователей, пришедших в день 0, вернулся на день 7 или 30. Churn (отток): процент ушедших клиентов. ARPU: средняя выручка на одного пользователя (Выручка / Все пользователи). ARPPU: средняя выручка на одного ПЛАТЯЩЕГО пользователя. LTV: сколько денег клиент приносит за всё время жизни, CAC: сколько стоит его привлечь (здоровый бизнес: LTV > 3 * CAC)."
      },
      {
        heading: "Как решать кейс «упала выручка на 15%»",
        text: "Не угадывай наугад, а иди по дереву метрик сверху вниз: 1) Проверить, не сломался ли трекинг / выгрузка данных. 2) Разложить выручку: Выручка = Трафик * Конверсия * Средний чек * Частота покупок. 3) Разбить по срезам: город, платформа (iOS/Android/Web), канал привлечения, категория товара. Найти конкретный сломанный сегмент."
      }
    ],
    code: `-- Дерево декомпозиции выручки:
-- Revenue = Users * Conversion_Rate * Orders_per_Buyer * AOV
-- 1. Проверка качества данных (нет ли падения логов?)
-- 2. Внешние факторы (праздники, сезонность, конкуренты)
-- 3. Разрез по платформам (Web / iOS / Android) и регионам`,
    trap: "Самый частый провал на продуктовом кейсе: сразу начать предлагать «запустить рекламу», даже не проверив, а не сломался ли сам сбор данных или кнопка оплаты на iOS.",
    check: {
      question: "С чего правильно начать разбор кейса «Вчера выручка в приложении упала на 20%»?",
      options: ["Предложить дать всем скидку 10%", "Проверить корректность данных/логирования и разложить выручку по срезам (платформа, регион, этап воронки)", "Уволить маркетолога", "Подождать ещё неделю"],
      correct: 1,
      explain: "Первым делом всегда исключают технический сбой в данных, затем декомпозируют метрику по срезам."
    }
  },
  {
    id: "int-2",
    module: "Модуль 6. Собеседования и проекты",
    title: "Как упаковать 2 пет-проекта и резюме стажёра без воды",
    duration: "15 мин",
    summary: "Что рекрутер и тимлид реально открывают в твоём GitHub за 30 секунд.",
    body: [
      {
        heading: "Анатомия сильного README.md на GitHub",
        text: "В каждом проекте сверху вниз: 1) В чём бизнес-задача (2 предложения). 2) Схема архитектуры (простая текстовая схема: API -> Python -> Postgres -> Витрины -> Дашборд). 3) Стек технологий. 4) Как запустить проект локально в 2 команды (docker compose up). 5) Скриншот итогового результата / дашборда."
      },
      {
        heading: "Чистое IT-резюме на 1 страницу",
        text: "Заголовок: «Стажёр Data Engineer / BI-аналитик (Python, SQL)». Вуз: НГТУ, Бизнес-информатика (реальный возраст открыт). Стек: строго то, что реально знаешь. Блок «Проекты»: 2 твоих репозитория с прямыми ссылками и конкретными инженерными деталями (идемпотентная загрузка, оконные SQL-витрины, Docker). Никаких карточек маркетплейсов и общих фраз про «системный подход»."
      }
    ],
    code: `# Пример сильного описания проекта в резюме:
ETL-пайплайн и витрина данных e-commerce (Python, PostgreSQL, Docker)
- Написал идемпотентный Python-загрузчик данных из REST API в слой raw/dds (UPSERT).
- Построил SQL-витрины (выручка, Retention, топ-товары) с оконными функциями и индексами.
- Упаковал сервис и PostgreSQL в docker-compose; добавил тесты качества данных.
GitHub: github.com/v-varaksin/ecommerce-etl-dwh`,
    trap: "Тимлид обязательно откроет твой самый верхний файл на GitHub и спросит «зачем ты тут написал именно эту строчку?». Никогда не пушь код, который сам не понимаешь.",
    check: {
      question: "Что тимлид смотрит в первую очередь, открыв ссылку на твой GitHub из резюме?",
      options: ["Количество звёзд на репозитории", "Понятный README (задача, архитектура, запуск) и чистоту кода без зашитых паролей", "Красивую анимацию на странице профиля", "Дату регистрации аккаунта"],
      correct: 1,
      explain: "Понятный README и аккуратный код без секретов сразу показывают инженерную культуру."
    }
  }
];
