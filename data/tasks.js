window.TASKS_DATA = [
  // ================= SQL: 23 LIVE-ЗАДАЧИ (РЕАЛЬНОЕ ВЫПОЛНЕНИЕ В SQLITE) =================
  {
    id: "SQL-01",
    engine: "sql",
    topic: "SQL База",
    company: "База",
    level: "База",
    ordered: true,
    title: "Оплаченные заказы дороже 10 000",
    prompt: "Из таблицы orders выведи order_id, user_id и amount для всех оплаченных заказов (status = 'paid') с суммой больше 10000. Отсортируй по убыванию amount (при равенстве по order_id ASC) и возьми первые 5 строк.",
    tables: ["orders"],
    starter: "SELECT order_id, user_id, amount\nFROM orders\nWHERE ",
    hints: [
      "Соедини условия через AND: status = 'paid' AND amount > 10000.",
      "В конце добавь ORDER BY amount DESC, order_id ASC LIMIT 5."
    ],
    solution: `SELECT order_id, user_id, amount
FROM orders
WHERE status = 'paid'
  AND amount > 10000
ORDER BY amount DESC, order_id ASC
LIMIT 5;`,
    explain: "Базовый порядок: FROM -> WHERE -> SELECT -> ORDER BY -> LIMIT."
  },
  {
    id: "SQL-02",
    engine: "sql",
    topic: "SQL База",
    company: "База",
    level: "База",
    ordered: true,
    title: "Выручка по городам с фильтром HAVING",
    prompt: "Посчитай для каждого города (city) число оплаченных заказов (orders_cnt) и суммарную выручку (revenue = SUM(amount)) среди status = 'paid'. Оставь только города с выручкой больше 50000. Отсортируй по revenue DESC.",
    tables: ["orders"],
    starter: "SELECT city, COUNT(*) AS orders_cnt, SUM(amount) AS revenue\nFROM orders\n",
    hints: [
      "status = 'paid' фильтруется в WHERE ДО группировки.",
      "Фильтр по сумме SUM(amount) > 50000 идёт в HAVING ПОСЛЕ GROUP BY city."
    ],
    solution: `SELECT
    city,
    COUNT(*) AS orders_cnt,
    SUM(amount) AS revenue
FROM orders
WHERE status = 'paid'
GROUP BY city
HAVING SUM(amount) > 50000
ORDER BY revenue DESC;`,
    explain: "WHERE режет сырые строки до группировки, HAVING режет уже сгруппированные агрегаты."
  },
  {
    id: "SQL-03",
    engine: "sql",
    topic: "SQL База",
    company: "2ГИС",
    level: "База",
    ordered: true,
    title: "Уникальные покупатели по месяцам",
    prompt: "Для каждого месяца (month = strftime('%Y-%m', created_at)) посчитай общее число оплаченных заказов (total_orders) и число уникальных покупателей (unique_buyers). Отсортируй по month ASC.",
    tables: ["orders"],
    starter: "SELECT\n    strftime('%Y-%m', created_at) AS month,\n    \nFROM orders\nWHERE status = 'paid'\nGROUP BY 1\nORDER BY 1;",
    hints: [
      "Общее число заказов: COUNT(*), уникальные покупатели: COUNT(DISTINCT user_id).",
      "В SQLite месяц удобно доставать через strftime('%Y-%m', created_at)."
    ],
    solution: `SELECT
    strftime('%Y-%m', created_at) AS month,
    COUNT(*) AS total_orders,
    COUNT(DISTINCT user_id) AS unique_buyers
FROM orders
WHERE status = 'paid'
GROUP BY 1
ORDER BY 1;`,
    explain: "COUNT(*) считает заказы, COUNT(DISTINCT user_id) считает уникальных клиентов."
  },
  {
    id: "SQL-04",
    engine: "sql",
    topic: "SQL База",
    company: "Т-Банк",
    level: "База+",
    ordered: true,
    title: "Ловушка LEFT JOIN + оплаченные заказы",
    prompt: "Выведи id, name всех пользователей из users и количество их оплаченных заказов (paid_orders, status = 'paid'). Пользователи без оплаченных заказов должны остаться с результатом 0. Отсортируй по u.id ASC.",
    tables: ["users", "orders"],
    starter: "SELECT u.id, u.name, COUNT(o.order_id) AS paid_orders\nFROM users u\nLEFT JOIN orders o ",
    hints: [
      "Условие o.status = 'paid' перенеси в ON через AND, иначе LEFT JOIN превратится в INNER JOIN.",
      "Считай именно COUNT(o.order_id), а не COUNT(*)."
    ],
    solution: `SELECT
    u.id,
    u.name,
    COUNT(o.order_id) AS paid_orders
FROM users u
LEFT JOIN orders o
    ON u.id = o.user_id
   AND o.status = 'paid'
GROUP BY u.id, u.name
ORDER BY u.id ASC;`,
    explain: "Условие на правую таблицу в ON сохраняет строки с NULL, а COUNT(o.order_id) честно возвращает 0."
  },
  {
    id: "SQL-05",
    engine: "sql",
    topic: "SQL База",
    company: "Яндекс",
    level: "База+",
    ordered: true,
    title: "Anti-join: клиенты без единого заказа",
    prompt: "Найди id и name пользователей из users, у которых вообще нет ни одной записи в orders. Отсортируй по u.id ASC.",
    tables: ["users", "orders"],
    starter: "SELECT u.id, u.name\nFROM users u\n",
    hints: [
      "Сделай LEFT JOIN orders o ON u.id = o.user_id.",
      "Оставь строки, где o.order_id IS NULL."
    ],
    solution: `SELECT u.id, u.name
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE o.order_id IS NULL
ORDER BY u.id ASC;`,
    explain: "Классический Anti-join: работает надёжно даже при наличии NULL, в отличие от NOT IN."
  },
  {
    id: "SQL-06",
    engine: "sql",
    topic: "SQL База",
    company: "Ozon / Т-Банк",
    level: "Средний",
    ordered: false,
    title: "Размножение строк при JOIN с дублями",
    prompt: "Реальная задача Ozon и Т-Банка. Есть join_a (4, 5, 6) и join_b (4, 4, 5, 5, 7). Выведи одной строкой 3 числа: inner_cnt, left_cnt, cross_cnt (количество строк при INNER JOIN, LEFT JOIN и CROSS JOIN по полю id).",
    tables: ["join_a", "join_b"],
    starter: "SELECT\n    (SELECT COUNT(*) FROM join_a a INNER JOIN join_b b ON a.id = b.id) AS inner_cnt,\n    ",
    hints: [
      "Посчитай три скалярных подзапроса в одном SELECT: INNER JOIN, LEFT JOIN и CROSS JOIN.",
      "Правильные числа: INNER = 4, LEFT = 5, CROSS = 15."
    ],
    solution: `SELECT
    (SELECT COUNT(*) FROM join_a a INNER JOIN join_b b ON a.id = b.id) AS inner_cnt,
    (SELECT COUNT(*) FROM join_a a LEFT JOIN join_b b ON a.id = b.id) AS left_cnt,
    (SELECT COUNT(*) FROM join_a a CROSS JOIN join_b b) AS cross_cnt;`,
    explain: "Дубли в правом ключе умножают строки: 4 даёт 2 строки, 5 даёт 2 строки (INNER=4). Для LEFT добавляется 6->NULL (5). CROSS = 3 * 5 = 15."
  },
  {
    id: "SQL-07",
    engine: "sql",
    topic: "SQL База",
    company: "Т-Банк",
    level: "Средний",
    ordered: false,
    title: "CTE: количество и средний чек VIP-клиентов",
    prompt: "Через WITH сначала посчитай общую сумму оплаченных заказов (status = 'paid') каждого user_id. Во внешнем запросе выведи vip_cnt (сколько клиентов потратили >= 30000) и avg_vip (средняя их сумма, округлённая через ROUND(..., 2)).",
    tables: ["orders"],
    starter: "WITH user_totals AS (\n    \n)\nSELECT ",
    hints: [
      "Внутри CTE: SELECT user_id, SUM(amount) AS total_spent FROM orders WHERE status = 'paid' GROUP BY user_id.",
      "Снаружи: SELECT COUNT(*) AS vip_cnt, ROUND(AVG(total_spent), 2) AS avg_vip FROM user_totals WHERE total_spent >= 30000."
    ],
    solution: `WITH user_totals AS (
    SELECT user_id, SUM(amount) AS total_spent
    FROM orders
    WHERE status = 'paid'
    GROUP BY user_id
)
SELECT
    COUNT(*) AS vip_cnt,
    ROUND(AVG(total_spent), 2) AS avg_vip
FROM user_totals
WHERE total_spent >= 30000;`,
    explain: "Двухшаговые агрегаты (среднее от сумм) всегда чище и безопаснее писать через CTE."
  },
  {
    id: "SQL-08",
    engine: "sql",
    topic: "SQL База",
    company: "Ozon",
    level: "Средний",
    ordered: true,
    title: "Сегментация заказов через CASE WHEN",
    prompt: "Раздели оплаченные заказы (status = 'paid') на сегменты: amount < 10000 -> 'small', от 10000 до 25000 включительно -> 'medium', больше 25000 -> 'large'. Выведи segment и cnt (число заказов). Отсортируй по cnt DESC, segment ASC.",
    tables: ["orders"],
    starter: "SELECT\n    CASE\n        WHEN amount < 10000 THEN 'small'\n        \n    END AS segment,\n    COUNT(*) AS cnt\nFROM orders\nWHERE status = 'paid'\nGROUP BY segment\nORDER BY cnt DESC, segment ASC;",
    hints: [
      "Вторая ветка: WHEN amount <= 25000 THEN 'medium', третья: ELSE 'large'.",
      "Не забудь WHERE status = 'paid' и GROUP BY segment."
    ],
    solution: `SELECT
    CASE
        WHEN amount < 10000 THEN 'small'
        WHEN amount <= 25000 THEN 'medium'
        ELSE 'large'
    END AS segment,
    COUNT(*) AS cnt
FROM orders
WHERE status = 'paid'
GROUP BY segment
ORDER BY cnt DESC, segment ASC;`,
    explain: "CASE WHEN проверяет ветки сверху вниз и останавливается на первом совпадении."
  },
  {
    id: "SQL-09",
    engine: "sql",
    topic: "SQL База",
    company: "Яндекс",
    level: "Средний",
    ordered: true,
    title: "Добавили в корзину, но не купили",
    prompt: "Реальная задача Яндекса. В таблице events найди уникальные user_id, у которых было событие 'cart', но НИ РАЗУ не было события 'purchase'. Отсортируй по user_id ASC.",
    tables: ["events"],
    starter: "SELECT DISTINCT c.user_id\nFROM events c\n",
    hints: [
      "Сделай LEFT JOIN events p ON c.user_id = p.user_id AND p.event_type = 'purchase'.",
      "Отфильтруй WHERE c.event_type = 'cart' AND p.event_id IS NULL (либо через NOT EXISTS)."
    ],
    solution: `SELECT DISTINCT c.user_id
FROM events c
LEFT JOIN events p
    ON c.user_id = p.user_id
   AND p.event_type = 'purchase'
WHERE c.event_type = 'cart'
  AND p.event_id IS NULL
ORDER BY c.user_id ASC;`,
    explain: "Именно так ищут «брошенные корзины» в продуктовой аналитике и воронках."
  },
  {
    id: "SQL-10",
    engine: "sql",
    topic: "SQL База",
    company: "2ГИС / Сбер",
    level: "База+",
    ordered: true,
    title: "Data Quality: поиск дублей email",
    prompt: "Найди в таблице users все email, которые встречаются больше 1 раза. Выведи email и cnt (количество повторений). Отсортируй по email ASC.",
    tables: ["users"],
    starter: "SELECT email, COUNT(*) AS cnt\nFROM users\n",
    hints: [
      "Сгруппируй по email.",
      "Оставь дубли через HAVING COUNT(*) > 1."
    ],
    solution: `SELECT email, COUNT(*) AS cnt
FROM users
GROUP BY email
HAVING COUNT(*) > 1
ORDER BY email ASC;`,
    explain: "Первая проверка качества данных перед загрузкой в DDS-слой."
  },
  {
    id: "SQL-11",
    engine: "sql",
    topic: "SQL База",
    company: "Авито",
    level: "Средний",
    ordered: false,
    title: "Конверсия из регистрации в покупку (%)",
    prompt: "По таблицам users и orders посчитай conversion_pct: процент пользователей, сделавших хотя бы 1 оплаченный заказ (status = 'paid'), округлённый до 2 знаков.",
    tables: ["users", "orders"],
    starter: "SELECT\n    ROUND(\n        \n    , 2) AS conversion_pct\nFROM users u\nLEFT JOIN orders o ",
    hints: [
      "LEFT JOIN orders o ON u.id = o.user_id AND o.status = 'paid'.",
      "Используй COUNT(DISTINCT o.user_id) * 100.0 / NULLIF(COUNT(DISTINCT u.id), 0)."
    ],
    solution: `SELECT
    ROUND(
        COUNT(DISTINCT o.user_id) * 100.0
        / NULLIF(COUNT(DISTINCT u.id), 0),
        2
    ) AS conversion_pct
FROM users u
LEFT JOIN orders o
    ON u.id = o.user_id
   AND o.status = 'paid';`,
    explain: "Умножение на 100.0 спасает от целочисленного деления, DISTINCT спасает от размножения строк после JOIN."
  },
  {
    id: "SQL-12",
    engine: "sql",
    topic: "SQL Оконные",
    company: "Т-Банк",
    level: "Уровень отбора",
    ordered: true,
    title: "Последний оплаченный заказ каждого клиента",
    prompt: "Для каждого user_id в orders выведи его самый последний оплаченный заказ (status = 'paid'): user_id, order_id, amount, created_at. Отсортируй итог по user_id ASC.",
    tables: ["orders"],
    starter: "WITH ranked AS (\n    SELECT\n        user_id, order_id, amount, created_at,\n        ROW_NUMBER() OVER (\n            \n        ) AS rn\n    FROM orders\n    WHERE status = 'paid'\n)\nSELECT user_id, order_id, amount, created_at\nFROM ranked\nWHERE rn = 1\nORDER BY user_id ASC;",
    hints: [
      "Внутри OVER напиши PARTITION BY user_id ORDER BY created_at DESC, order_id DESC.",
      "Снаружи отфильтруй WHERE rn = 1."
    ],
    solution: `WITH ranked AS (
    SELECT
        user_id, order_id, amount, created_at,
        ROW_NUMBER() OVER (
            PARTITION BY user_id
            ORDER BY created_at DESC, order_id DESC
        ) AS rn
    FROM orders
    WHERE status = 'paid'
)
SELECT user_id, order_id, amount, created_at
FROM ranked
WHERE rn = 1
ORDER BY user_id ASC;`,
    explain: "Стандартный паттерн дедупликации и получения актуального состояния сущности."
  },
  {
    id: "SQL-13",
    engine: "sql",
    topic: "SQL Оконные",
    company: "Яндекс / Т-Банк",
    level: "Уровень отбора",
    ordered: true,
    title: "Вторая по счёту покупка клиента",
    prompt: "Классическая кандидатская задача Яндекса и Т-Банка. Выведи user_id, order_id, amount, created_at для ВТОРОЙ по дате оплаченной покупки (status = 'paid') каждого пользователя. Отсортируй по user_id ASC.",
    tables: ["orders"],
    starter: "WITH ranked AS (\n    \n)\nSELECT user_id, order_id, amount, created_at\nFROM ranked\n",
    hints: [
      "Пронумеруй оплаченные заказы каждого клиента от старого к новому: ORDER BY created_at ASC, order_id ASC.",
      "Снаружи оставь только WHERE rn = 2 (клиенты с 1 покупкой автоматически отсеются)."
    ],
    solution: `WITH ranked AS (
    SELECT
        user_id, order_id, amount, created_at,
        ROW_NUMBER() OVER (
            PARTITION BY user_id
            ORDER BY created_at ASC, order_id ASC
        ) AS rn
    FROM orders
    WHERE status = 'paid'
)
SELECT user_id, order_id, amount, created_at
FROM ranked
WHERE rn = 2
ORDER BY user_id ASC;`,
    explain: "Сортировка по возрастанию даты + фильтр rn = 2 мгновенно находит вторую покупку."
  },
  {
    id: "SQL-14",
    engine: "sql",
    topic: "SQL Оконные",
    company: "Яндекс / LeetCode",
    level: "Уровень отбора",
    ordered: true,
    title: "Топ-2 уникальные зарплаты в каждом отделе",
    prompt: "Из employees и departments выведи dept_name, name, salary для сотрудников с топ-2 уникальными зарплатами в своём отделе (равные зарплаты сохраняем). Отсортируй по dept_name ASC, salary DESC, emp_id ASC.",
    tables: ["employees", "departments"],
    starter: "WITH ranked AS (\n    SELECT\n        d.dept_name, e.emp_id, e.name, e.salary,\n        \n    FROM employees e\n    JOIN departments d ON e.dept_id = d.dept_id\n)\nSELECT dept_name, name, salary\nFROM ranked\n",
    hints: [
      "Используй DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk.",
      "Во внешнем запросе поставь WHERE rnk <= 2 и ORDER BY dept_name ASC, salary DESC, emp_id ASC."
    ],
    solution: `WITH ranked AS (
    SELECT
        d.dept_name,
        e.emp_id,
        e.name,
        e.salary,
        DENSE_RANK() OVER (
            PARTITION BY e.dept_id
            ORDER BY e.salary DESC
        ) AS rnk
    FROM employees e
    JOIN departments d ON e.dept_id = d.dept_id
)
SELECT dept_name, name, salary
FROM ranked
WHERE rnk <= 2
ORDER BY dept_name ASC, salary DESC, emp_id ASC;`,
    explain: "В отделе Data Engineering две зарплаты 240000 (ранг 1) и одна 190000 (ранг 2). Только DENSE_RANK выведет всех троих."
  },
  {
    id: "SQL-15",
    engine: "sql",
    topic: "SQL Оконные",
    company: "Сбер / 2ГИС",
    level: "Уровень отбора",
    ordered: true,
    title: "Зарплата выше средней по отделу",
    prompt: "Выведи name, dept_id и salary сотрудников из employees, чья зарплата строго выше средней зарплаты в их отделе. Отсортируй по emp_id ASC.",
    tables: ["employees"],
    starter: "WITH with_avg AS (\n    SELECT\n        emp_id, name, dept_id, salary,\n        AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg\n    FROM employees\n)\nSELECT ",
    hints: [
      "Оконная функция AVG(salary) OVER (PARTITION BY dept_id) добавляет среднее по отделу к каждой строке.",
      "Снаружи отфильтруй WHERE salary > dept_avg."
    ],
    solution: `WITH with_avg AS (
    SELECT
        emp_id, name, dept_id, salary,
        AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg
    FROM employees
)
SELECT name, dept_id, salary
FROM with_avg
WHERE salary > dept_avg
ORDER BY emp_id ASC;`,
    explain: "Оконный AVG избегает лишнего GROUP BY + повторного JOIN с той же таблицей."
  },
  {
    id: "SQL-16",
    engine: "sql",
    topic: "SQL Оконные",
    company: "Ozon",
    level: "Уровень отбора",
    ordered: true,
    title: "Дневная динамика выручки (LAG)",
    prompt: "По таблице daily_sales выведи dt, revenue, prev_revenue (выручка прошлого дня) и diff (revenue - prev_revenue). Отсортируй по dt ASC.",
    tables: ["daily_sales"],
    starter: "SELECT\n    dt,\n    revenue,\n    \nFROM daily_sales\nORDER BY dt ASC;",
    hints: [
      "Предыдущая строка берётся через LAG(revenue) OVER (ORDER BY dt).",
      "diff = revenue - LAG(revenue) OVER (ORDER BY dt)."
    ],
    solution: `SELECT
    dt,
    revenue,
    LAG(revenue) OVER (ORDER BY dt) AS prev_revenue,
    revenue - LAG(revenue) OVER (ORDER BY dt) AS diff
FROM daily_sales
ORDER BY dt ASC;`,
    explain: "Базовый приём для сравнения соседних периодов в отчётности."
  },
  {
    id: "SQL-17",
    engine: "sql",
    topic: "SQL Оконные",
    company: "Авито / Яндекс",
    level: "Уровень отбора",
    ordered: true,
    title: "Дней между соседними покупками клиента",
    prompt: "Для оплаченных заказов (status = 'paid') выведи user_id, order_id, created_at и days_since_prev (разница в днях от предыдущей покупки ЭТОГО ЖЕ клиента). Первые покупки (где прошлой нет) не выводи. Подсказка SQLite: разница дат = CAST(julianday(created_at) - julianday(prev_dt) AS INTEGER). Отсортируй по user_id ASC, created_at ASC.",
    tables: ["orders"],
    starter: "WITH prev_orders AS (\n    SELECT\n        user_id, order_id, created_at,\n        LAG(created_at) OVER (\n            \n        ) AS prev_dt\n    FROM orders\n    WHERE status = 'paid'\n)\nSELECT ",
    hints: [
      "В LAG обязательно укажи PARTITION BY user_id ORDER BY created_at ASC, order_id ASC.",
      "Снаружи отфильтруй WHERE prev_dt IS NOT NULL и посчитай CAST(julianday(created_at) - julianday(prev_dt) AS INTEGER)."
    ],
    solution: `WITH prev_orders AS (
    SELECT
        user_id, order_id, created_at,
        LAG(created_at) OVER (
            PARTITION BY user_id
            ORDER BY created_at ASC, order_id ASC
        ) AS prev_dt
    FROM orders
    WHERE status = 'paid'
)
SELECT
    user_id,
    order_id,
    created_at,
    CAST(julianday(created_at) - julianday(prev_dt) AS INTEGER) AS days_since_prev
FROM prev_orders
WHERE prev_dt IS NOT NULL
ORDER BY user_id ASC, created_at ASC;`,
    explain: "В PostgreSQL вместо julianday пишут просто (created_at::date - prev_dt::date). Суть паттерна (LAG + PARTITION BY user_id) идентична."
  },
  {
    id: "SQL-18",
    engine: "sql",
    topic: "SQL Оконные",
    company: "Т-Банк",
    level: "Уровень отбора",
    ordered: true,
    title: "Накопительная выручка (Running Total)",
    prompt: "По таблице daily_sales выведи dt, revenue и running_total (выручка нарастающим итогом с 1 декабря по текущий день). Отсортируй по dt ASC.",
    tables: ["daily_sales"],
    starter: "SELECT\n    dt,\n    revenue,\n    \nFROM daily_sales\nORDER BY dt ASC;",
    hints: [
      "Используй SUM(revenue) OVER (ORDER BY dt ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW).",
      "Можно короче: SUM(revenue) OVER (ORDER BY dt) AS running_total."
    ],
    solution: `SELECT
    dt,
    revenue,
    SUM(revenue) OVER (ORDER BY dt) AS running_total
FROM daily_sales
ORDER BY dt ASC;`,
    explain: "Нарастающий итог по дате нужен в каждом первом финансовом дашборде."
  },
  {
    id: "SQL-19",
    engine: "sql",
    topic: "SQL Оконные",
    company: "Яндекс",
    level: "Уровень отбора",
    ordered: true,
    title: "Скользящее среднее выручки за 3 дня",
    prompt: "По daily_sales выведи dt, revenue и ma_3d (скользящее среднее за текущий и 2 предыдущих дня, округлённое через ROUND(..., 2)). Отсортируй по dt ASC.",
    tables: ["daily_sales"],
    starter: "SELECT\n    dt,\n    revenue,\n    ROUND(AVG(revenue) OVER (\n        \n    ), 2) AS ma_3d\nFROM daily_sales\nORDER BY dt ASC;",
    hints: [
      "3 дня = 2 предыдущих + текущий.",
      "Внутри OVER напиши: ORDER BY dt ROWS BETWEEN 2 PRECEDING AND CURRENT ROW."
    ],
    solution: `SELECT
    dt,
    revenue,
    ROUND(
        AVG(revenue) OVER (
            ORDER BY dt
            ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
        ),
        2
    ) AS ma_3d
FROM daily_sales
ORDER BY dt ASC;`,
    explain: "Рамка ROWS BETWEEN 2 PRECEDING AND CURRENT ROW точно ограничивает окно физическими строками."
  },
  {
    id: "SQL-20",
    engine: "sql",
    topic: "SQL Оконные",
    company: "Ozon / Авито",
    level: "Уровень отбора",
    ordered: false,
    title: "Retention 1-го дня (D1 Retention)",
    prompt: "Реальная задача Ozon и Авито. В таблице events найди процент пользователей (d1_retention_pct, ROUND(..., 2)), у которых есть ЛЮБОЕ событие ровно на следующий день (event_date = date(signup_date, '+1 day')) после их события 'signup'.",
    tables: ["events"],
    starter: "WITH signups AS (\n    SELECT user_id, MIN(event_date) AS signup_dt\n    FROM events\n    WHERE event_type = 'signup'\n    GROUP BY user_id\n)\nSELECT ",
    hints: [
      "Приджойнь events e к signups s через LEFT JOIN ON s.user_id = e.user_id AND e.event_date = date(s.signup_dt, '+1 day').",
      "Посчитай ROUND(COUNT(DISTINCT e.user_id) * 100.0 / COUNT(DISTINCT s.user_id), 2)."
    ],
    solution: `WITH signups AS (
    SELECT user_id, MIN(event_date) AS signup_dt
    FROM events
    WHERE event_type = 'signup'
    GROUP BY user_id
)
SELECT
    ROUND(
        COUNT(DISTINCT e.user_id) * 100.0
        / NULLIF(COUNT(DISTINCT s.user_id), 0),
        2
    ) AS d1_retention_pct
FROM signups s
LEFT JOIN events e
    ON s.user_id = e.user_id
   AND e.event_date = date(s.signup_dt, '+1 day');`,
    explain: "Из 7 зарегистрировавшихся (id 1..7) на следующий день вернулись 4 человека (1, 2, 4, 7) -> 57.14%. В PostgreSQL вместо date(s.signup_dt, '+1 day') пишут s.signup_dt + INTERVAL '1 day'."
  },
  {
    id: "SQL-21",
    engine: "sql",
    topic: "SQL Оконные",
    company: "Яндекс / Т-Банк",
    level: "Уровень отбора",
    ordered: true,
    title: "Дни с ростом выручки 2 дня подряд",
    prompt: "Из daily_sales выведи dt и revenue для всех дней, когда выручка была строго выше предыдущего дня, а предыдущий день был строго выше позапрошлого (rev > prev1 AND prev1 > prev2). Отсортируй по dt ASC.",
    tables: ["daily_sales"],
    starter: "WITH lagged AS (\n    SELECT\n        dt, revenue,\n        LAG(revenue, 1) OVER (ORDER BY dt) AS prev1,\n        LAG(revenue, 2) OVER (ORDER BY dt) AS prev2\n    FROM daily_sales\n)\nSELECT ",
    hints: [
      "Используй два LAG с шагами 1 и 2 внутри CTE.",
      "Снаружи отфильтруй WHERE revenue > prev1 AND prev1 > prev2."
    ],
    solution: `WITH lagged AS (
    SELECT
        dt,
        revenue,
        LAG(revenue, 1) OVER (ORDER BY dt) AS prev1,
        LAG(revenue, 2) OVER (ORDER BY dt) AS prev2
    FROM daily_sales
)
SELECT dt, revenue
FROM lagged
WHERE revenue > prev1
  AND prev1 > prev2
ORDER BY dt ASC;`,
    explain: "Задачи на серии подряд идущих событий (streaks) легко решаются через LAG(col, 1) и LAG(col, 2)."
  },
  {
    id: "SQL-22",
    engine: "sql",
    topic: "SQL Оконные",
    company: "2ГИС",
    level: "Средний",
    ordered: true,
    title: "Доля каждого города в общей выручке (%)",
    prompt: "По оплаченным заказам (status = 'paid') выведи city, revenue (сумма города) и share_pct (доля города от всей выручки в %, округлённая до 2 знаков). Отсортируй по revenue DESC.",
    tables: ["orders"],
    starter: "WITH city_rev AS (\n    SELECT city, SUM(amount) AS revenue\n    FROM orders\n    WHERE status = 'paid'\n    GROUP BY city\n)\nSELECT ",
    hints: [
      "Внешний SELECT считает долю через оконную сумму всей таблицы: SUM(revenue) OVER ().",
      "ROUND(revenue * 100.0 / SUM(revenue) OVER (), 2) AS share_pct."
    ],
    solution: `WITH city_rev AS (
    SELECT city, SUM(amount) AS revenue
    FROM orders
    WHERE status = 'paid'
    GROUP BY city
)
SELECT
    city,
    revenue,
    ROUND(revenue * 100.0 / SUM(revenue) OVER (), 2) AS share_pct
FROM city_rev
ORDER BY revenue DESC;`,
    explain: "SUM(revenue) OVER () без PARTITION BY и ORDER BY даёт общую сумму по всем строкам."
  },
  {
    id: "SQL-23",
    engine: "sql_dml",
    topic: "БД и ETL",
    company: "Т-Банк / Ozon",
    level: "Уровень отбора",
    title: "Идемпотентный UPSERT в dds_orders",
    prompt: "В dds_orders уже есть строка (101, 2000, 'pending'). Напиши идемпотентный запрос INSERT ... ON CONFLICT, который обновит заказ 101 на сумму 2500 и статус 'paid' без ошибки дубликата ключа.",
    tables: ["dds_orders"],
    starter: "INSERT INTO dds_orders (order_id, amount, status)\nVALUES (101, 2500, 'paid')\n",
    verifySql: "SELECT order_id, amount, status FROM dds_orders ORDER BY order_id;",
    expectedRows: [[101, 2500, "paid"], [102, 4500, "paid"]],
    hints: [
      "В PostgreSQL и SQLite UPSERT пишется через ON CONFLICT(order_id) DO UPDATE SET ...",
      "Используй excluded.amount и excluded.status для обновления новыми значениями."
    ],
    solution: `INSERT INTO dds_orders (order_id, amount, status)
VALUES (101, 2500, 'paid')
ON CONFLICT (order_id) DO UPDATE SET
    amount = excluded.amount,
    status = excluded.status;`,
    explain: "Запрос можно выполнить 1 раз или 10 раз подряд: в таблице останется ровно одна актуальная строка 101."
  },

  // ================= PYTHON: 11 ЗАДАЧ =================
  {
    id: "PY-01",
    engine: "code",
    topic: "Python",
    company: "База",
    level: "База",
    title: "Быстрая фильтрация через set (O(1))",
    prompt: "Дан список заказов orders (словари с ключом 'user_id') и список banned_list. Переведи banned_list в set и собери список clean_orders без заблокированных пользователей.",
    schema: "orders = [{'id': 1, 'user_id': 10}, ...]\nbanned_list = [10, 25, 40]",
    starter: "banned_set = \nclean_orders = ",
    checks: [
      { re: /\bset\s*\(\s*banned_list\s*\)/i, msg: "Переведи banned_list в set(banned_list)" },
      { re: /\bnot\s+in\b/i, msg: "Проверь отсутствие user_id через not in banned_set" }
    ],
    hints: [
      "banned_set = set(banned_list).",
      "clean_orders = [o for o in orders if o['user_id'] not in banned_set]."
    ],
    solution: `banned_set = set(banned_list)
clean_orders = [o for o in orders if o["user_id"] not in banned_set]`,
    explain: "Поиск в set идёт за O(1) вместо O(n) в списке."
  },
  {
    id: "PY-02",
    engine: "code",
    topic: "Python",
    company: "База",
    level: "База",
    title: "Безопасное чтение JSON через .get()",
    prompt: "Достань из словаря item значение ключа 'discount' (если ключа нет, вернуть 0) и запиши в discount.",
    schema: "item = {'id': 42, 'price': 1500}",
    starter: "discount = ",
    checks: [
      { re: /item\.get\s*\(\s*['"]discount['"]\s*,\s*0\s*\)/i, msg: "Используй item.get('discount', 0)" }
    ],
    hints: [
      "Метод .get(key, default) не бросает KeyError.",
      "discount = item.get('discount', 0)."
    ],
    solution: `discount = item.get("discount", 0)`,
    explain: "Спасает ETL-парсеры от падения при неполных ответах API."
  },
  {
    id: "PY-03",
    engine: "code",
    topic: "Python",
    company: "2ГИС",
    level: "База+",
    title: "GET-запрос к REST API с timeout и проверкой кода",
    prompt: "Напиши GET-запрос через requests к url с параметром timeout=15, проверь статус ответа через raise_for_status() и сохрани JSON в data.",
    schema: "import requests\nurl = 'https://api.example.com/v1/rates'",
    starter: "resp = requests.get(\n",
    checks: [
      { re: /requests\.get\s*\([\s\S]*timeout\s*=\s*\d+/i, msg: "Передай timeout=... в requests.get" },
      { re: /raise_for_status\s*\(\s*\)/i, msg: "Вызови resp.raise_for_status()" },
      { re: /\.json\s*\(\s*\)/i, msg: "Распарси JSON через resp.json()" }
    ],
    hints: [
      "resp = requests.get(url, timeout=15)",
      "resp.raise_for_status() и data = resp.json()"
    ],
    solution: `resp = requests.get(url, timeout=15)
resp.raise_for_status()
data = resp.json()`,
    explain: "Без timeout скрипт может зависнуть навечно, без raise_for_status пропустит ошибку 500."
  },
  {
    id: "PY-04",
    engine: "code",
    topic: "Python",
    company: "Т-Банк",
    level: "Средний",
    title: "Pandas: очистка дублей и пропусков",
    prompt: "В DataFrame df удали дубликаты по колонке 'order_id' и заполни пропуски (NaN) в колонке 'amount' нулями.",
    schema: "df: order_id, user_id, amount, status",
    starter: "df = df.",
    checks: [
      { re: /drop_duplicates\s*\([\s\S]*order_id/i, msg: "Используй drop_duplicates(subset=['order_id'])" },
      { re: /fillna\s*\(\s*0\s*\)/i, msg: "Заполни пропуски через fillna(0)" }
    ],
    hints: [
      "df = df.drop_duplicates(subset=['order_id'])",
      "df['amount'] = df['amount'].fillna(0)"
    ],
    solution: `df = df.drop_duplicates(subset=["order_id"])
df["amount"] = df["amount"].fillna(0)`,
    explain: "Обязательные первые шаги перед расчётом любых метрик в pandas."
  },
  {
    id: "PY-05",
    engine: "code",
    topic: "Python",
    company: "Ozon",
    level: "Средний",
    title: "Pandas: фильтрация и groupby по городам",
    prompt: "Отфильтруй df по status == 'paid' и посчитай суммарную выручку (amount) по каждому городу (city).",
    schema: "df: order_id, city, amount, status",
    starter: "result = ",
    checks: [
      { re: /status['"]\s*\]\s*==\s*['"]paid['"]/i, msg: "Отфильтруй df[df['status'] == 'paid']" },
      { re: /groupby\s*\(\s*['"]city['"]/i, msg: "Сгруппируй через groupby('city')" },
      { re: /sum\s*\(/i, msg: "Посчитай сумму по колонке amount" }
    ],
    hints: [
      "paid = df[df['status'] == 'paid']",
      "result = paid.groupby('city', as_index=False)['amount'].sum()"
    ],
    solution: `result = (
    df[df["status"] == "paid"]
    .groupby("city", as_index=False)["amount"]
    .sum()
)`,
    explain: "Прямой аналог SQL WHERE + GROUP BY + SUM."
  },
  {
    id: "PY-06",
    engine: "code",
    topic: "Python",
    company: "Ozon",
    level: "Средний",
    title: "Pandas: LEFT JOIN двух DataFrame",
    prompt: "Объедини orders с users по колонке 'user_id' по принципу LEFT JOIN, результат запиши в merged.",
    schema: "orders(order_id, user_id, amount)\nusers(user_id, city)",
    starter: "merged = ",
    checks: [
      { re: /merge\s*\(/i, msg: "Используй pd.merge(...) или orders.merge(...)" },
      { re: /on\s*=\s*['"]user_id['"]/i, msg: "Укажи on='user_id'" },
      { re: /how\s*=\s*['"]left['"]/i, msg: "Укажи how='left'" }
    ],
    hints: [
      "pd.merge(orders, users, on='user_id', how='left').",
      "Параметр how='left' сохраняет все строки из orders."
    ],
    solution: `merged = pd.merge(orders, users, on="user_id", how="left")`,
    explain: "После merge всегда проверяй len(merged) == len(orders), чтобы убедиться, что справа нет дублей ключей."
  },
  {
    id: "PY-07",
    engine: "code",
    topic: "Python",
    company: "База+",
    level: "База+",
    title: "Секреты из переменных окружения",
    prompt: "Прочитай пароль от PostgreSQL из переменной окружения DB_PASSWORD с помощью модуля os.",
    schema: "import os",
    starter: "db_password = ",
    checks: [
      { re: /os\.(getenv|environ\.get)\s*\(\s*['"]DB_PASSWORD['"]/i, msg: "Используй os.getenv('DB_PASSWORD')" }
    ],
    hints: [
      "Используй os.getenv('DB_PASSWORD').",
      "Никогда не храни пароль строкой в репозитории."
    ],
    solution: `db_password = os.getenv("DB_PASSWORD")`,
    explain: "Стандарт безопасности для всех Python-проектов."
  },
  {
    id: "PY-08",
    engine: "code",
    topic: "Python",
    company: "Яндекс",
    level: "Уровень отбора",
    title: "Подсчёт частоты событий на чистом Python",
    prompt: "Без pandas посчитай частоту каждого события в списке events = ['click', 'view', 'click', 'buy'] и сохрани в словарь counts.",
    schema: "events = ['click', 'view', 'click', 'buy']",
    starter: "counts = {}\nfor e in events:\n    ",
    checks: [
      { re: /counts\s*\[\s*e\s*\]\s*=\s*counts\.get\s*\(\s*e\s*,\s*0\s*\)\s*\+\s*1|Counter\s*\(\s*events\s*\)/i, msg: "Используй counts[e] = counts.get(e, 0) + 1 или Counter(events)" }
    ],
    hints: [
      "counts[e] = counts.get(e, 0) + 1 внутри цикла.",
      "Либо from collections import Counter; counts = Counter(events)."
    ],
    solution: `counts = {}
for e in events:
    counts[e] = counts.get(e, 0) + 1`,
    explain: "Часто дают на разогреве лайв-кодинга в Яндексе без библиотек."
  },
  {
    id: "PY-09",
    engine: "code",
    topic: "Python",
    company: "Яндекс / Авито",
    level: "Уровень отбора",
    title: "Топ-5 слов в логах без стоп-слов",
    prompt: "Реальная задача Яндекса и Авито. Дан текст text и множество stop_words. Приведи слова к нижнему регистру, убери стоп-слова и верни топ-5 самых частых слов через collections.Counter.",
    schema: "from collections import Counter\ntext = 'Error timeout error db ok timeout'\nstop_words = {'ok'}",
    starter: "words = [w.lower() for w in text.split() if ]\ntop_5 = ",
    checks: [
      { re: /\.lower\s*\(\s*\)/i, msg: "Приведи слова к нижнему регистру через .lower()" },
      { re: /\bnot\s+in\s+stop_words\b/i, msg: "Исключи стоп-слова: not in stop_words" },
      { re: /Counter\s*\([\s\S]*\)\.most_common\s*\(\s*5\s*\)/i, msg: "Возьми топ-5 через Counter(words).most_common(5)" }
    ],
    hints: [
      "Фильтруй через list comprehension: [w.lower() for w in text.split() if w.lower() not in stop_words].",
      "Топ-5: Counter(words).most_common(5)."
    ],
    solution: `words = [w.lower() for w in text.split() if w.lower() not in stop_words]
top_5 = Counter(words).most_common(5)`,
    explain: "Сложность O(n log k), чисто, коротко и без единого лишнего цикла."
  },
  {
    id: "PY-10",
    engine: "code",
    topic: "Python",
    company: "Яндекс / DE",
    level: "Уровень отбора",
    title: "Слияние пересекающихся интервалов (Merge Intervals)",
    prompt: "Классическая алгоритмическая задача для Data Engineer. Дан список интервалов intervals = [[1, 3], [2, 6], [8, 10]]. Отсортируй их по началу и объедини пересекающиеся в список merged.",
    schema: "intervals = [[1, 3], [2, 6], [8, 10]]  # -> [[1, 6], [8, 10]]",
    starter: "intervals.sort(key=lambda x: x[0])\nmerged = []\nfor start, end in intervals:\n    ",
    checks: [
      { re: /sort\s*\(/i, msg: "Сначала отсортируй интервалы по start" },
      { re: /merged\s*\[\s*-1\s*\]\s*\[\s*1\s*\]/i, msg: "Сравнивай start с концом последнего интервала merged[-1][1]" },
      { re: /\bmax\s*\(/i, msg: "При пересечении расширяй конец через max(merged[-1][1], end)" }
    ],
    hints: [
      "Если merged пуст или merged[-1][1] < start, просто добавляй [start, end].",
      "Иначе обновляй правую границу: merged[-1][1] = max(merged[-1][1], end)."
    ],
    solution: `intervals.sort(key=lambda x: x[0])
merged = []
for start, end in intervals:
    if not merged or merged[-1][1] < start:
        merged.append([start, end])
    else:
        merged[-1][1] = max(merged[-1][1], end)`,
    explain: "Эта же логика используется при склейке пользовательских сессий и интервалов SCD Type 2."
  },
  {
    id: "PY-11",
    engine: "code",
    topic: "Python",
    company: "Т-Банк / Ozon",
    level: "Средний",
    title: "Колонночное чтение Parquet и юнит-тест",
    prompt: "Прочитай из файла 'orders.parquet' ТОЛЬКО две колонки ['order_id', 'amount'] с помощью pandas и напиши простую проверку assert, что в 'amount' нет отрицательных значений.",
    schema: "import pandas as pd",
    starter: "df = pd.read_parquet(\n",
    checks: [
      { re: /read_parquet\s*\([\s\S]*columns\s*=/i, msg: "Передай columns=['order_id', 'amount'] в pd.read_parquet" },
      { re: /\bassert\b/i, msg: "Добавь проверку assert (df['amount'] >= 0).all()" }
    ],
    hints: [
      "df = pd.read_parquet('orders.parquet', columns=['order_id', 'amount']).",
      "assert (df['amount'] >= 0).all()."
    ],
    solution: `df = pd.read_parquet("orders.parquet", columns=["order_id", "amount"])
assert (df["amount"] >= 0).all()`,
    explain: "Параметр columns в Parquet не читает лишние столбцы с диска, экономя память и I/O."
  },

  // ================= БД, DWH, AIRFLOW, CLICKHOUSE, LINUX, GIT, DOCKER: 10 ЗАДАЧ =================
  {
    id: "OPS-01",
    engine: "sql_dml",
    topic: "БД и ETL",
    company: "Т-Банк / Сбер",
    level: "База+",
    title: "Создание таблицы payments с ключами и NUMERIC",
    prompt: "Создай таблицу payments с первичным ключом payment_id (INTEGER PRIMARY KEY), внешним ключом user_id (REFERENCES users(id)) и денежной суммой amount (NUMERIC(12, 2) NOT NULL).",
    tables: ["users"],
    starter: "CREATE TABLE payments (\n    \n);",
    verifySql: "SELECT name FROM sqlite_master WHERE type='table' AND name='payments';",
    expectedRows: [["payments"]],
    extraChecks: [
      { re: /\bprimary\s+key\b/i, msg: "Укажи PRIMARY KEY для payment_id" },
      { re: /\breferences\s+users\s*\(\s*id\s*\)/i, msg: "Добавь REFERENCES users(id)" },
      { re: /\bnumeric\s*\(\s*12\s*,\s*2\s*\)|\bdecimal\s*\(\s*12\s*,\s*2\s*\)/i, msg: "Для денег нужен NUMERIC(12, 2), а не FLOAT" }
    ],
    hints: [
      "user_id INTEGER NOT NULL REFERENCES users(id)",
      "amount NUMERIC(12, 2) NOT NULL"
    ],
    solution: `CREATE TABLE payments (
    payment_id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    amount NUMERIC(12, 2) NOT NULL
);`,
    explain: "Точный денежный тип и внешний ключ на этапе DDL спасают базу от мусорных данных."
  },
  {
    id: "OPS-02",
    engine: "sql_dml",
    topic: "БД и ETL",
    company: "Яндекс / Ozon",
    level: "Средний",
    title: "Создание индекса B-Tree по дате",
    prompt: "Создай индекс с именем idx_orders_created_at на таблице orders по колонке created_at для ускорения фильтров по диапазону дат.",
    tables: ["orders"],
    starter: "CREATE INDEX ",
    verifySql: "SELECT name FROM sqlite_master WHERE type='index' AND name='idx_orders_created_at';",
    expectedRows: [["idx_orders_created_at"]],
    hints: [
      "CREATE INDEX имя ON таблица(колонка);",
      "CREATE INDEX idx_orders_created_at ON orders(created_at);"
    ],
    solution: `CREATE INDEX idx_orders_created_at ON orders(created_at);`,
    explain: "После создания индекса фильтрация WHERE created_at >= '...' переключается на Index Scan."
  },
  {
    id: "OPS-07",
    engine: "code",
    topic: "БД и ETL",
    company: "Т-Банк / Сбер",
    level: "Уровень отбора",
    title: "SCD Type 2: джойн факта с историческим справочником",
    prompt: "Есть fact_orders(order_id, user_id, created_at) и исторический справочник dim_users_scd2(user_id, city, valid_from, valid_to). Напиши JOIN, чтобы получить город клиента ровно на дату заказа created_at.",
    schema: "fact_orders(order_id, user_id, created_at)\ndim_users_scd2(user_id, city, valid_from, valid_to)",
    starter: "SELECT o.order_id, u.city\nFROM fact_orders o\nJOIN dim_users_scd2 u\n    ON ",
    checks: [
      { re: /o\.user_id\s*=\s*u\.user_id|u\.user_id\s*=\s*o\.user_id/i, msg: "Соедини по user_id" },
      { re: /between\s+u\.valid_from\s+and\s+u\.valid_to|created_at\s*>=\s*u\.valid_from[\s\S]*created_at\s*<=?\s*u\.valid_to/i, msg: "Проверь попадание даты заказа в интервал valid_from .. valid_to (BETWEEN)" }
    ],
    hints: [
      "Обычного o.user_id = u.user_id мало, иначе строки заказа размножатся по всем версиям клиента.",
      "Добавь AND o.created_at BETWEEN u.valid_from AND u.valid_to."
    ],
    solution: `SELECT o.order_id, u.city
FROM fact_orders o
JOIN dim_users_scd2 u
    ON o.user_id = u.user_id
   AND o.created_at BETWEEN u.valid_from AND u.valid_to;`,
    explain: "Классический point-in-time join для таблиц SCD Type 2."
  },
  {
    id: "OPS-08",
    engine: "code",
    topic: "БД и ETL",
    company: "Ozon / Авито",
    level: "Уровень отбора",
    title: "Каркас DAG в Apache Airflow",
    prompt: "Опиши DAG с dag_id='orders_etl', расписанием schedule='@daily', catchup=False и двумя задачами PythonOperator (extract и load), связанными зависимостью extract >> load.",
    schema: "from airflow import DAG\nfrom airflow.operators.python import PythonOperator",
    starter: "with DAG(\n    dag_id='orders_etl',\n    \n) as dag:\n",
    checks: [
      { re: /catchup\s*=\s*False/i, msg: "Укажи catchup=False, чтобы Airflow не начал догонять все прошлые дни" },
      { re: /PythonOperator/i, msg: "Используй PythonOperator для задач" },
      { re: /extract\s*>>\s*load/i, msg: "Задай порядок выполнения через extract >> load" }
    ],
    hints: [
      "В аргументах DAG укажи schedule='@daily' и catchup=False.",
      "Свяжи задачи внизу через оператор битового сдвига: extract >> load."
    ],
    solution: `with DAG(
    dag_id="orders_etl",
    start_date=datetime(2026, 12, 1),
    schedule="@daily",
    catchup=False,
) as dag:
    extract = PythonOperator(task_id="extract", python_callable=extract_fn)
    load = PythonOperator(task_id="load", python_callable=load_fn)
    extract >> load`,
    explain: "Умение прочитать и набросать базовый DAG проверяют на всех стажировках DE."
  },
  {
    id: "OPS-09",
    engine: "code",
    topic: "БД и ETL",
    company: "Яндекс / Ozon",
    level: "Уровень отбора",
    title: "Создание таблицы в ClickHouse (MergeTree)",
    prompt: "Напиши DDL для таблицы events_ch(event_date Date, user_id UInt64, event_type String) в ClickHouse на движке MergeTree() с партиционированием по месяцу toYYYYMM(event_date) и ключом сортировки ORDER BY (event_date, user_id).",
    schema: "ClickHouse DDL",
    starter: "CREATE TABLE events_ch (\n    event_date Date,\n    user_id UInt64,\n    event_type String\n)\n",
    checks: [
      { re: /ENGINE\s*=\s*MergeTree\s*\(\s*\)/i, msg: "Укажи ENGINE = MergeTree()" },
      { re: /PARTITION\s+BY\s+toYYYYMM\s*\(\s*event_date\s*\)/i, msg: "Добавь PARTITION BY toYYYYMM(event_date)" },
      { re: /ORDER\s+BY\s*\(\s*event_date\s*,\s*user_id\s*\)/i, msg: "Укажи ключ сортировки ORDER BY (event_date, user_id)" }
    ],
    hints: [
      "В ClickHouse после списка колонок идут ENGINE, PARTITION BY и обязательный ORDER BY.",
      "ENGINE = MergeTree() PARTITION BY toYYYYMM(event_date) ORDER BY (event_date, user_id)."
    ],
    solution: `CREATE TABLE events_ch (
    event_date Date,
    user_id UInt64,
    event_type String
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(event_date)
ORDER BY (event_date, user_id);`,
    explain: "В ClickHouse ключ ORDER BY задаёт физическую сортировку колонок и первичный индекс."
  },
  {
    id: "OPS-10",
    engine: "code",
    topic: "Git и Docker",
    company: "2ГИС / ЦФТ",
    level: "База+",
    title: "Linux CLI: диагностика упавшего ETL",
    prompt: "Напиши 2 команды Linux: 1) найти все строки со словом ERROR (без учёта регистра) в последних 100 строках файла etl.log; 2) проверить свободное место на дисках в читаемом формате.",
    schema: "Linux Bash",
    starter: "",
    checks: [
      { re: /tail\s+-n\s*100\s+etl\.log\s*\|\s*grep\s+-i\s+['"]?error['"]?/i, msg: "Используй связку tail -n 100 etl.log | grep -i error" },
      { re: /\bdf\s+-h\b/i, msg: "Проверка места на диске: df -h" }
    ],
    hints: [
      "tail -n 100 etl.log | grep -i error",
      "Свободное место на дисках: df -h"
    ],
    solution: `tail -n 100 etl.log | grep -i "ERROR"
df -h`,
    explain: "Переполненный диск и ошибки в последних строках лога это топ-2 причины падения ночных пайплайнов."
  },
  {
    id: "OPS-03",
    engine: "code",
    topic: "Git и Docker",
    company: "База",
    level: "База",
    title: "Git: новая ветка и коммит",
    prompt: "Напиши 3 команды Git: создать и перейти на ветку feat/sql-marts, добавить все файлы в индекс и сделать коммит 'Add sales mart'.",
    schema: "Terminal (Git)",
    starter: "git ",
    checks: [
      { re: /git\s+(checkout\s+-b|switch\s+-c)\s+feat\/sql-marts/i, msg: "Создай ветку: git checkout -b feat/sql-marts" },
      { re: /git\s+add\s+\./i, msg: "Добавь файлы: git add ." },
      { re: /git\s+commit\s+-m\s+['"]Add sales mart['"]/i, msg: "Сделай коммит: git commit -m \"Add sales mart\"" }
    ],
    hints: [
      "git checkout -b feat/sql-marts",
      "git add . и git commit -m \"Add sales mart\""
    ],
    solution: `git checkout -b feat/sql-marts
git add .
git commit -m "Add sales mart"`,
    explain: "Работа через feature-ветки это стандарт любой команды разработки."
  },
  {
    id: "OPS-04",
    engine: "code",
    topic: "Git и Docker",
    company: "База",
    level: "База",
    title: "Настройка .gitignore для Python",
    prompt: "Укажи 3 обязательные записи для .gitignore: файл секретов, виртуальное окружение и кэш Python.",
    schema: ".gitignore",
    starter: "",
    checks: [
      { re: /\.env/i, msg: "Добавь .env" },
      { re: /\.?venv/i, msg: "Добавь .venv/" },
      { re: /__pycache__/i, msg: "Добавь __pycache__/" }
    ],
    hints: [
      ".env, .venv/, __pycache__/"
    ],
    solution: `.env
.venv/
__pycache__/`,
    explain: "Всегда создавай .gitignore до первого коммита."
  },
  {
    id: "OPS-05",
    engine: "code",
    topic: "Git и Docker",
    company: "База+",
    level: "Средний",
    title: "Запуск и логи Docker Compose",
    prompt: "Напиши 2 команды: поднять сервисы docker-compose в фоне и посмотреть логи сервиса postgres.",
    schema: "Terminal (Docker)",
    starter: "docker ",
    checks: [
      { re: /docker\s+compose\s+up\s+-d|docker-compose\s+up\s+-d/i, msg: "Запуск в фоне: docker compose up -d" },
      { re: /docker\s+compose\s+logs\s+postgres|docker-compose\s+logs\s+postgres/i, msg: "Логи сервиса: docker compose logs postgres" }
    ],
    hints: [
      "docker compose up -d",
      "docker compose logs postgres"
    ],
    solution: `docker compose up -d
docker compose logs postgres`,
    explain: "Ежедневный минимум при локальной работе с контейнерами."
  },
  {
    id: "OPS-06",
    engine: "code",
    topic: "Git и Docker",
    company: "Т-Банк / Ozon",
    level: "Уровень отбора",
    title: "Dockerfile с правильным кэшированием слоёв",
    prompt: "Напиши минимальный Dockerfile: python:3.11-slim, WORKDIR /app, сначала установка requirements.txt, потом копирование остального кода, запуск python main.py.",
    schema: "Dockerfile",
    starter: "FROM python:3.11-slim\n",
    checks: [
      { re: /FROM\s+python:3\.11-slim/i, msg: "Укажи FROM python:3.11-slim" },
      { re: /WORKDIR\s+\/app/i, msg: "Укажи WORKDIR /app" },
      { re: /COPY\s+requirements\.txt[\s\S]*RUN\s+pip\s+install[\s\S]*COPY\s+\.\s+\./i, msg: "Сначала COPY requirements.txt и RUN pip install, и только потом COPY . ." },
      { re: /CMD\s+\[\s*"python"\s*,\s*"main\.py"\s*\]/i, msg: "Укажи CMD [\"python\", \"main.py\"]" }
    ],
    hints: [
      "Порядок: COPY requirements.txt . -> RUN pip install --no-cache-dir -r requirements.txt -> COPY . .",
      "В конце: CMD [\"python\", \"main.py\"]."
    ],
    solution: `FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["python", "main.py"]`,
    explain: "Правильный порядок слоёв экономит минуты на каждой пересборке образа."
  }
];
