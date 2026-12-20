window.TASKS_DATA = [
  // ================= SQL (14 задач: от базы до уровня отбора) =================
  {
    id: "SQL-01",
    topic: "SQL",
    level: "База",
    title: "Оплаченные заказы дороже 5000",
    prompt: "Из таблицы orders выбери order_id, user_id и amount для всех заказов со статусом 'paid' и суммой больше 5000. Отсортируй по убыванию суммы, выведи первые 10 строк.",
    schema: "orders(order_id, user_id, amount, status, created_at)",
    starter: "SELECT \nFROM orders\nWHERE ",
    checks: [
      { re: /\bselect\b/i, msg: "Добавь SELECT с нужными колонками" },
      { re: /\bfrom\s+orders\b/i, msg: "Укажи таблицу FROM orders" },
      { re: /\bwhere\b/i, msg: "Добавь фильтрацию WHERE" },
      { re: /status\s*=\s*['"]paid['"]/i, msg: "Отфильтруй status = 'paid'" },
      { re: /amount\s*>\s*5000/i, msg: "Добавь условие amount > 5000" },
      { re: /\border\s+by\b.*\bdesc\b/i, msg: "Отсортируй по убыванию (ORDER BY amount DESC)" },
      { re: /\blimit\s+10\b/i, msg: "Ограничь выдачу через LIMIT 10" }
    ],
    hints: [
      "Два условия в WHERE соединяются через AND: status = 'paid' AND amount > 5000.",
      "В конце запроса добавь ORDER BY amount DESC LIMIT 10."
    ],
    solution: `SELECT order_id, user_id, amount
FROM orders
WHERE status = 'paid'
  AND amount > 5000
ORDER BY amount DESC
LIMIT 10;`,
    explain: "Классическая базовая выборка: сначала WHERE отсекает нужные строки, затем ORDER BY сортирует, и LIMIT берёт топ-10."
  },
  {
    id: "SQL-02",
    topic: "SQL",
    level: "База",
    title: "Выручка по городам с фильтром HAVING",
    prompt: "Посчитай суммарную выручку (SUM(amount) AS revenue) и число заказов (COUNT(*)) по каждому городу (city) среди оплаченных заказов (status = 'paid'). Оставь только города с выручкой выше 100000.",
    schema: "orders(order_id, city, amount, status)",
    starter: "SELECT city, \nFROM orders\n",
    checks: [
      { re: /\bwhere\b.*status\s*=\s*['"]paid['"]/i, msg: "Фильтруй status = 'paid' в WHERE до группировки" },
      { re: /\bsum\s*\(\s*amount\s*\)/i, msg: "Используй SUM(amount) для выручки" },
      { re: /\bgroup\s+by\s+city\b/i, msg: "Сгруппируй строки через GROUP BY city" },
      { re: /\bhaving\b.*sum\s*\(\s*amount\s*\)\s*>\s*100000/i, msg: "Фильтруй группы по сумме через HAVING SUM(amount) > 100000" }
    ],
    hints: [
      "Обычное условие status = 'paid' идёт в WHERE, а условие по агрегату SUM(amount) > 100000 идёт в HAVING.",
      "Не забудь GROUP BY city перед HAVING."
    ],
    solution: `SELECT
    city,
    COUNT(*) AS orders_cnt,
    SUM(amount) AS revenue
FROM orders
WHERE status = 'paid'
GROUP BY city
HAVING SUM(amount) > 100000
ORDER BY revenue DESC;`,
    explain: "Главное правило: WHERE режет сырые строки до GROUP BY, HAVING режет готовые группы после GROUP BY."
  },
  {
    id: "SQL-03",
    topic: "SQL",
    level: "База",
    title: "Уникальные покупатели по месяцам",
    prompt: "Посчитай для каждого месяца (month) общее число заказов и число УНИКАЛЬНЫХ покупателей (user_id) из таблицы orders.",
    schema: "orders(order_id, user_id, month, amount)",
    starter: "SELECT month, \nFROM orders\nGROUP BY month;",
    checks: [
      { re: /\bcount\s*\(\s*\*\s*\)|\bcount\s*\(\s*order_id\s*\)/i, msg: "Посчитай общее число заказов через COUNT(*)" },
      { re: /\bcount\s*\(\s*distinct\s+user_id\s*\)/i, msg: "Для уникальных покупателей нужен COUNT(DISTINCT user_id)" },
      { re: /\bgroup\s+by\s+month\b/i, msg: "Добавь GROUP BY month" }
    ],
    hints: [
      "COUNT(*) считает все строки в группе, а для уникальных значений внутри COUNT пишут ключевое слово DISTINCT.",
      "Напиши: COUNT(*) AS total_orders, COUNT(DISTINCT user_id) AS unique_buyers."
    ],
    solution: `SELECT
    month,
    COUNT(*) AS total_orders,
    COUNT(DISTINCT user_id) AS unique_buyers
FROM orders
GROUP BY month
ORDER BY month;`,
    explain: "Один человек может сделать 5 заказов за месяц, поэтому COUNT(*) и COUNT(DISTINCT user_id) дают разные метрики."
  },
  {
    id: "SQL-04",
    topic: "SQL",
    level: "База+",
    title: "Ловушка LEFT JOIN + оплаченные заказы",
    prompt: "Выведи ВСЕХ пользователей (u.id) и количество их оплаченных заказов (o.status = 'paid'). У пользователей без оплаченных заказов должно быть 0, они не должны пропасть из выдачи.",
    schema: "users(id, name)\norders(id, user_id, status, amount)",
    starter: "SELECT u.id, \nFROM users u\nLEFT JOIN orders o ",
    checks: [
      { re: /\bleft\s+join\s+orders\b/i, msg: "Используй LEFT JOIN orders" },
      { re: /\bon\b[\s\S]*status\s*=\s*['"]paid['"]/i, msg: "Условие o.status = 'paid' должно быть в ON, а не в WHERE!" },
      { re: /\bcount\s*\(\s*o\.id\s*\)/i, msg: "Считай COUNT(o.id), а не COUNT(*), иначе для NULL получится 1 вместо 0" },
      { re: /\bgroup\s+by\s+u\.id\b/i, msg: "Добавь GROUP BY u.id" }
    ],
    hints: [
      "Если поставить o.status = 'paid' в WHERE, то пользователи без заказов пропадут. Перенеси это условие в ON через AND.",
      "В SELECT пиши COUNT(o.id), потому что COUNT(колонка) игнорирует NULL и вернёт честный 0."
    ],
    solution: `SELECT
    u.id,
    COUNT(o.id) AS paid_orders
FROM users u
LEFT JOIN orders o
    ON u.id = o.user_id
   AND o.status = 'paid'
GROUP BY u.id;`,
    explain: "Эту задачу дают на каждом втором собеседовании. Две ловушки сразу: условие в ON и COUNT(o.id) вместо COUNT(*)."
  },
  {
    id: "SQL-05",
    topic: "SQL",
    level: "База+",
    title: "Anti-join: клиенты без единого заказа",
    prompt: "Найди id и email всех пользователей из users, у которых вообще нет ни одной строки в таблице orders.",
    schema: "users(id, email)\norders(id, user_id, amount)",
    starter: "SELECT u.id, u.email\nFROM users u\n",
    checks: [
      { re: /\bleft\s+join\s+orders\b|\bnot\s+exists\b|\bnot\s+in\b/i, msg: "Используй LEFT JOIN orders ... WHERE o.id IS NULL (или NOT EXISTS)" },
      { re: /\bis\s+null\b|\bnot\s+exists\b|\bnot\s+in\b/i, msg: "Отфильтруй отсутствие совпадений (WHERE o.id IS NULL)" }
    ],
    hints: [
      "Сделай LEFT JOIN orders o ON u.id = o.user_id.",
      "У тех, кому не нашлась пара, o.id будет NULL. Отфильтруй через WHERE o.id IS NULL."
    ],
    solution: `SELECT u.id, u.email
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE o.id IS NULL;`,
    explain: "Паттерн LEFT JOIN + IS NULL (или NOT EXISTS) работает быстро и безопасно, в отличие от NOT IN, который ломается при наличии NULL в подзапросе."
  },
  {
    id: "SQL-06",
    topic: "SQL",
    level: "Средний",
    title: "CTE: средний чек VIP-клиентов",
    prompt: "С помощью CTE (WITH) сначала посчитай общую сумму покупок (total_spent) каждого user_id в orders. Затем во внешнем запросе найди количество клиентов с total_spent >= 50000 и их среднюю сумму трат.",
    schema: "orders(order_id, user_id, amount)",
    starter: "WITH user_totals AS (\n    \n)\nSELECT ",
    checks: [
      { re: /\bwith\b[\s\S]+\bas\s*\(/i, msg: "Объяви CTE через WITH ... AS (...)" },
      { re: /\bsum\s*\(\s*amount\s*\)/i, msg: "Внутри CTE посчитай SUM(amount)" },
      { re: /\bgroup\s+by\s+user_id\b/i, msg: "Сгруппируй внутри CTE по user_id" },
      { re: /\bavg\s*\(/i, msg: "Во внешнем SELECT посчитай AVG(...)" },
      { re: />=\s*50000/i, msg: "Отфильтруй VIP-клиентов с суммой >= 50000" }
    ],
    hints: [
      "Внутри WITH user_totals AS (...) напиши SELECT user_id, SUM(amount) AS total_spent FROM orders GROUP BY user_id.",
      "Снаружи сделай SELECT COUNT(*), AVG(total_spent) FROM user_totals WHERE total_spent >= 50000."
    ],
    solution: `WITH user_totals AS (
    SELECT user_id, SUM(amount) AS total_spent
    FROM orders
    GROUP BY user_id
)
SELECT
    COUNT(*) AS vip_cnt,
    AVG(total_spent) AS avg_vip_spent
FROM user_totals
WHERE total_spent >= 50000;`,
    explain: "CTE делает двухшаговые агрегации (среднее от сумм) чистыми и понятными."
  },
  {
    id: "SQL-07",
    topic: "SQL",
    level: "Средний",
    title: "Сегментация через CASE WHEN",
    prompt: "Раздели оплаченные заказы из orders на сегменты: если amount < 1000 -> 'small', от 1000 до 5000 -> 'medium', больше 5000 -> 'large'. Посчитай число заказов в каждом сегменте.",
    schema: "orders(order_id, amount, status)",
    starter: "SELECT\n    CASE\n        WHEN \n    END AS segment,\n    COUNT(*) AS cnt\nFROM orders\n",
    checks: [
      { re: /\bcase\b[\s\S]*\bwhen\b[\s\S]*\bend\b/i, msg: "Используй конструкцию CASE WHEN ... END" },
      { re: /\bcount\s*\(/i, msg: "Посчитай количество через COUNT(*)" },
      { re: /\bgroup\s+by\b/i, msg: "Сгруппируй результат по сегменту (GROUP BY)" }
    ],
    hints: [
      "В CASE WHEN укажи три ветки: WHEN amount < 1000 THEN 'small' WHEN amount <= 5000 THEN 'medium' ELSE 'large' END AS segment.",
      "В PostgreSQL можно писать GROUP BY 1 или GROUP BY segment."
    ],
    solution: `SELECT
    CASE
        WHEN amount < 1000 THEN 'small'
        WHEN amount <= 5000 THEN 'medium'
        ELSE 'large'
    END AS segment,
    COUNT(*) AS cnt
FROM orders
WHERE status = 'paid'
GROUP BY 1;`,
    explain: "CASE WHEN в связке с GROUP BY используется в каждом втором аналитическом отчёте."
  },
  {
    id: "SQL-08",
    topic: "SQL",
    level: "Уровень отбора",
    title: "Последний заказ каждого клиента (ROW_NUMBER)",
    prompt: "Для каждого user_id выведи ровно один самый последний по дате (created_at) заказ: user_id, order_id, amount, created_at.",
    schema: "orders(order_id, user_id, amount, created_at)",
    starter: "WITH ranked AS (\n    SELECT \n    FROM orders\n)\nSELECT ",
    checks: [
      { re: /\brow_number\s*\(\s*\)\s*over\s*\(/i, msg: "Используй оконную функцию ROW_NUMBER() OVER (...)" },
      { re: /\bpartition\s+by\s+user_id\b/i, msg: "Разбей окно по пользователю: PARTITION BY user_id" },
      { re: /\border\s+by\s+created_at\s+desc\b/i, msg: "Отсортируй внутри окна от свежего к старому: ORDER BY created_at DESC" },
      { re: /\bwhere\b.*=\s*1\b/i, msg: "Во внешнем запросе оставь только первую строку: WHERE rn = 1" }
    ],
    hints: [
      "Внутри CTE добавь колонку ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) AS rn.",
      "Во внешнем запросе выбери нужные поля FROM ranked WHERE rn = 1."
    ],
    solution: `WITH ranked AS (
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
FROM ranked
WHERE rn = 1;`,
    explain: "Задача №1 на всех отборах Data Engineer и Data Analyst. Именно так дедуплицируют события и берут актуальный статус."
  },
  {
    id: "SQL-09",
    topic: "SQL",
    level: "Уровень отбора",
    title: "Топ-2 зарплаты в каждом отделе (DENSE_RANK)",
    prompt: "Из таблицы employees выведи сотрудников с топ-2 уникальными зарплатами в каждом отделе (dept_id). Если две зарплаты равны, оба сотрудника должны попасть в выдачу.",
    schema: "employees(emp_id, name, dept_id, salary)",
    starter: "WITH ranked AS (\n    \n)\nSELECT ",
    checks: [
      { re: /\bdense_rank\s*\(\s*\)\s*over\s*\(/i, msg: "Для уникальных уровней зарплат без пропусков нужен DENSE_RANK() OVER (...)" },
      { re: /\bpartition\s+by\s+dept_id\b/i, msg: "Разбей окно по отделу: PARTITION BY dept_id" },
      { re: /\border\s+by\s+salary\s+desc\b/i, msg: "Сортируй зарплату по убыванию: ORDER BY salary DESC" },
      { re: /<=\s*2\b/i, msg: "Оставь ранги <= 2 во внешнем запросе" }
    ],
    hints: [
      "ROW_NUMBER не подойдёт, потому что при равных зарплатах он отрежет второго человека. Нужен DENSE_RANK().",
      "Снаружи отфильтруй WHERE rnk <= 2."
    ],
    solution: `WITH ranked AS (
    SELECT
        emp_id, name, dept_id, salary,
        DENSE_RANK() OVER (
            PARTITION BY dept_id
            ORDER BY salary DESC
        ) AS rnk
    FROM employees
)
SELECT emp_id, name, dept_id, salary
FROM ranked
WHERE rnk <= 2;`,
    explain: "Классическая задача с LeetCode Hard (Department Top Three Salaries), решается в 10 строк через DENSE_RANK."
  },
  {
    id: "SQL-10",
    topic: "SQL",
    level: "Уровень отбора",
    title: "Сравнение с прошлым днём (LAG)",
    prompt: "В таблице daily_sales(dt, revenue) выведи для каждого дня выручку, выручку за предыдущий день (prev_revenue) и разницу (diff = revenue - prev_revenue).",
    schema: "daily_sales(dt, revenue)",
    starter: "SELECT\n    dt,\n    revenue,\n    \nFROM daily_sales;",
    checks: [
      { re: /\blag\s*\(\s*revenue/i, msg: "Используй оконную функцию LAG(revenue)" },
      { re: /\bover\s*\(\s*order\s+by\s+dt\s*\)/i, msg: "Укажи порядок по дате внутри окна: OVER (ORDER BY dt)" }
    ],
    hints: [
      "Предыдущее значение берётся через LAG(revenue) OVER (ORDER BY dt).",
      "Разницу можно посчитать прямо в SELECT: revenue - LAG(revenue) OVER (ORDER BY dt) AS diff."
    ],
    solution: `SELECT
    dt,
    revenue,
    LAG(revenue) OVER (ORDER BY dt) AS prev_revenue,
    revenue - LAG(revenue) OVER (ORDER BY dt) AS diff
FROM daily_sales
ORDER BY dt;`,
    explain: "LAG с ORDER BY dt позволяет сравнивать соседние периоды без тяжёлого self-join."
  },
  {
    id: "SQL-11",
    topic: "SQL",
    level: "Уровень отбора",
    title: "Накопительная выручка (Running Total)",
    prompt: "Для таблицы daily_sales(dt, revenue) выведи дату, дневную выручку и накопительную выручку с начала периода (running_total).",
    schema: "daily_sales(dt, revenue)",
    starter: "SELECT\n    dt,\n    revenue,\n    \nFROM daily_sales;",
    checks: [
      { re: /\bsum\s*\(\s*revenue\s*\)\s*over\s*\(/i, msg: "Используй SUM(revenue) OVER (...)" },
      { re: /\border\s+by\s+dt\b/i, msg: "Внутри OVER обязательно нужен ORDER BY dt для накопительного итога" }
    ],
    hints: [
      "Оконная сумма с ORDER BY внутри скобок считает нарастающий итог.",
      "Напиши: SUM(revenue) OVER (ORDER BY dt) AS running_total."
    ],
    solution: `SELECT
    dt,
    revenue,
    SUM(revenue) OVER (ORDER BY dt) AS running_total
FROM daily_sales
ORDER BY dt;`,
    explain: "Один из самых частых графиков в BI-дашбордах: выполнение плана нарастающим итогом."
  },
  {
    id: "SQL-12",
    topic: "SQL",
    level: "Уровень отбора",
    title: "Поиск дубликатов email",
    prompt: "В таблице users(id, email) найди все email, которые встречаются больше одного раза, и выведи количество их повторений.",
    schema: "users(id, email)",
    starter: "SELECT email, \nFROM users\n",
    checks: [
      { re: /\bcount\s*\(\s*\*\s*\)/i, msg: "Посчитай количество строк через COUNT(*)" },
      { re: /\bgroup\s+by\s+email\b/i, msg: "Сгруппируй по email" },
      { re: /\bhaving\b.*count\s*\(\s*\*\s*\)\s*>\s*1/i, msg: "Оставь дубликаты через HAVING COUNT(*) > 1" }
    ],
    hints: [
      "Сгруппируй таблицу по email.",
      "Отфильтруй группы, где COUNT(*) > 1 через HAVING."
    ],
    solution: `SELECT email, COUNT(*) AS cnt
FROM users
GROUP BY email
HAVING COUNT(*) > 1;`,
    explain: "Базовая проверка качества данных (Data Quality), которую Data Engineer пишет почти каждый день."
  },
  {
    id: "SQL-13",
    topic: "SQL",
    level: "Уровень отбора",
    title: "Идемпотентный UPSERT в PostgreSQL",
    prompt: "Напиши запрос вставки одной строки (order_id, amount, status) в таблицу dds_orders так, чтобы при совпадении order_id обновлялись amount и status, а не падала ошибка дубликата.",
    schema: "dds_orders(order_id PK, amount, status)",
    starter: "INSERT INTO dds_orders (order_id, amount, status)\nVALUES (101, 2500, 'paid')\n",
    checks: [
      { re: /\binsert\s+into\s+dds_orders\b/i, msg: "Укажи INSERT INTO dds_orders" },
      { re: /\bon\s+conflict\s*\(\s*order_id\s*\)\s*do\s+update\s+set\b/i, msg: "Добавь ON CONFLICT (order_id) DO UPDATE SET" },
      { re: /\bexcluded\.amount\b/i, msg: "Используй EXCLUDED.amount для обновления новым значением" }
    ],
    hints: [
      "В PostgreSQL за UPSERT отвечает конструкция ON CONFLICT (order_id) DO UPDATE SET ...",
      "Новые вставляемые значения доступны через префикс EXCLUDED: amount = EXCLUDED.amount, status = EXCLUDED.status."
    ],
    solution: `INSERT INTO dds_orders (order_id, amount, status)
VALUES (101, 2500, 'paid')
ON CONFLICT (order_id) DO UPDATE SET
    amount = EXCLUDED.amount,
    status = EXCLUDED.status;`,
    explain: "Именно так строится безопасная повторная загрузка данных без дублей в PostgreSQL."
  },
  {
    id: "SQL-14",
    topic: "SQL",
    level: "Уровень отбора",
    title: "Конверсия из регистрации в покупку",
    prompt: "Есть таблицы users(id) и orders(id, user_id, status). Посчитай долю пользователей (в процентах), у которых есть хотя бы один заказ со статусом 'paid'.",
    schema: "users(id)\norders(id, user_id, status)",
    starter: "SELECT \nFROM users u\nLEFT JOIN orders o ",
    checks: [
      { re: /\bleft\s+join\s+orders\b/i, msg: "Сделай LEFT JOIN orders, чтобы не потерять пользователей без покупок" },
      { re: /\bon\b[\s\S]*status\s*=\s*['"]paid['"]/i, msg: "Перенеси o.status = 'paid' в условие ON" },
      { re: /\bcount\s*\(\s*distinct\s+o\.user_id\s*\)/i, msg: "Посчитай уникальных покупателей через COUNT(DISTINCT o.user_id)" },
      { re: /\bcount\s*\(\s*distinct\s+u\.id\s*\)/i, msg: "Раздели на общее число уникальных пользователей COUNT(DISTINCT u.id)" }
    ],
    hints: [
      "Поскольку у одного пользователя может быть много заказов, после JOIN строки размножатся. Используй COUNT(DISTINCT ...) и в числителе, и в знаменателе.",
      "Умножь числитель на 100.0, чтобы избежать целочисленного деления в PostgreSQL."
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
    explain: "Сразу 4 инженерных навыка в одном запросе: LEFT JOIN с условием в ON, защита от размножения через DISTINCT, умножение на 100.0 и NULLIF от деления на 0."
  },

  // ================= PYTHON (8 задач) =================
  {
    id: "PY-01",
    topic: "Python",
    level: "База",
    title: "Быстрая фильтрация через set (O(1))",
    prompt: "Дан список заказов orders (список словарей с ключом 'user_id') и список заблокированных banned_list. Напиши код, который переводит banned_list в множество set и собирает список clean_orders без заблокированных пользователей.",
    schema: "orders = [{'id': 1, 'user_id': 10}, ...]\nbanned_list = [10, 25, 40]",
    starter: "banned_set = \nclean_orders = ",
    checks: [
      { re: /\bset\s*\(\s*banned_list\s*\)/i, msg: "Переведи banned_list в set(banned_list)" },
      { re: /\bnot\s+in\b/i, msg: "Проверь отсутствие user_id через not in banned_set" }
    ],
    hints: [
      "Преврати список в множество: banned_set = set(banned_list).",
      "Собери новый список через list comprehension: [o for o in orders if o['user_id'] not in banned_set]."
    ],
    solution: `banned_set = set(banned_list)
clean_orders = [o for o in orders if o["user_id"] not in banned_set]`,
    explain: "Поиск в set работает за O(1). На 500 000 заказов это экономит минуты процессорного времени."
  },
  {
    id: "PY-02",
    topic: "Python",
    level: "База",
    title: "Безопасное чтение JSON через .get()",
    prompt: "Из словаря item нужно безопасно достать значение ключа 'discount' (если ключа нет, вернуть 0) и записать в переменную discount.",
    schema: "item = {'id': 42, 'price': 1500}",
    starter: "discount = ",
    checks: [
      { re: /item\.get\s*\(\s*['"]discount['"]\s*,\s*0\s*\)/i, msg: "Используй item.get('discount', 0)" }
    ],
    hints: [
      "У словаря в Python есть метод .get(ключ, значение_по_умолчанию).",
      "Напиши: discount = item.get('discount', 0)."
    ],
    solution: `discount = item.get("discount", 0)`,
    explain: "При разборе реальных API-ответов поля часто отсутствуют. Метод .get() спасает пайплайн от KeyError."
  },
  {
    id: "PY-03",
    topic: "Python",
    level: "База+",
    title: "Запрос к REST API с timeout и проверкой статуса",
    prompt: "Напиши GET-запрос через requests к url с параметром timeout=10, проверь статус ответа через raise_for_status() и сохрани распарсенный JSON в переменную data.",
    schema: "import requests\nurl = 'https://api.example.com/rates'",
    starter: "resp = requests.get(\n",
    checks: [
      { re: /requests\.get\s*\([\s\S]*timeout\s*=\s*\d+/i, msg: "Передай параметр timeout=... в requests.get" },
      { re: /raise_for_status\s*\(\s*\)/i, msg: "Вызови resp.raise_for_status() для проверки ошибок 4xx/5xx" },
      { re: /\.json\s*\(\s*\)/i, msg: "Распарси JSON через resp.json()" }
    ],
    hints: [
      "Сделай resp = requests.get(url, timeout=10).",
      "Следующие две строки: resp.raise_for_status() и data = resp.json()."
    ],
    solution: `resp = requests.get(url, timeout=10)
resp.raise_for_status()
data = resp.json()`,
    explain: "Золотой стандарт выгрузки данных из API в Python: всегда есть таймаут и явная проверка HTTP-кода."
  },
  {
    id: "PY-04",
    topic: "Python",
    level: "Средний",
    title: "Pandas: очистка дубликатов и пропусков",
    prompt: "В DataFrame df удали дубликаты по колонке 'order_id' и заполни пропуски (NaN) в колонке 'amount' нулями.",
    schema: "df: order_id, user_id, amount, status",
    starter: "df = df.",
    checks: [
      { re: /drop_duplicates\s*\([\s\S]*order_id/i, msg: "Используй drop_duplicates(subset=['order_id'])" },
      { re: /fillna\s*\(\s*0\s*\)/i, msg: "Заполни пропуски через fillna(0)" }
    ],
    hints: [
      "Удаление дублей по ключу: df = df.drop_duplicates(subset=['order_id']).",
      "Заполнение пропусков: df['amount'] = df['amount'].fillna(0)."
    ],
    solution: `df = df.drop_duplicates(subset=["order_id"])
df["amount"] = df["amount"].fillna(0)`,
    explain: "Первые две строки почти любого скрипта очистки данных в pandas."
  },
  {
    id: "PY-05",
    topic: "Python",
    level: "Средний",
    title: "Pandas: фильтрация и groupby",
    prompt: "Отфильтруй в df строки со status == 'paid' и посчитай суммарную выручку (amount) по каждому городу (city).",
    schema: "df: order_id, city, amount, status",
    starter: "result = ",
    checks: [
      { re: /status['"]\s*\]\s*==\s*['"]paid['"]/i, msg: "Отфильтруй df[df['status'] == 'paid']" },
      { re: /groupby\s*\(\s*['"]city['"]/i, msg: "Сгруппируй через groupby('city')" },
      { re: /['"]amount['"]\s*\]\.sum\s*\(\s*\)|sum\s*\(/i, msg: "Посчитай сумму по колонке amount (.sum())" }
    ],
    hints: [
      "Сначала возьми подтаблицу paid = df[df['status'] == 'paid'].",
      "Затем сгруппируй: paid.groupby('city')['amount'].sum()."
    ],
    solution: `result = (
    df[df["status"] == "paid"]
    .groupby("city", as_index=False)["amount"]
    .sum()
)`,
    explain: "Базовая аналитическая операция в pandas, прямой аналог SQL WHERE + GROUP BY + SUM."
  },
  {
    id: "PY-06",
    topic: "Python",
    level: "Средний",
    title: "Pandas: объединение таблиц (LEFT JOIN)",
    prompt: "Объедини DataFrame orders с DataFrame users по колонке 'user_id' по принципу LEFT JOIN, сохрани в merged.",
    schema: "orders(order_id, user_id, amount)\nusers(user_id, city)",
    starter: "merged = ",
    checks: [
      { re: /merge\s*\(/i, msg: "Используй pd.merge(...) или orders.merge(...)" },
      { re: /on\s*=\s*['"]user_id['"]/i, msg: "Укажи ключ объединения on='user_id'" },
      { re: /how\s*=\s*['"]left['"]/i, msg: "Укажи тип объединения how='left'" }
    ],
    hints: [
      "В pandas для JOIN используется функция pd.merge(левая, правая, on=..., how=...).",
      "Напиши: merged = pd.merge(orders, users, on='user_id', how='left')."
    ],
    solution: `merged = pd.merge(orders, users, on="user_id", how="left")`,
    explain: "pd.merge с how='left' сохраняет все строки из orders и подтягивает город из users."
  },
  {
    id: "PY-07",
    topic: "Python",
    level: "Уровень отбора",
    title: "Чтение секрета из переменной окружения",
    prompt: "Прочитай пароль от базы данных из переменной окружения DB_PASSWORD с помощью модуля os, чтобы не хранить пароль в открытом коде.",
    schema: "import os",
    starter: "db_password = ",
    checks: [
      { re: /os\.(getenv|environ\.get)\s*\(\s*['"]DB_PASSWORD['"]/i, msg: "Используй os.getenv('DB_PASSWORD') или os.environ.get('DB_PASSWORD')" }
    ],
    hints: [
      "В стандартной библиотеке os есть функция getenv.",
      "Напиши: db_password = os.getenv('DB_PASSWORD')."
    ],
    solution: `db_password = os.getenv("DB_PASSWORD")`,
    explain: "Никогда не пиши пароли и токены строкой в коде. Только через переменные окружения (.env)."
  },
  {
    id: "PY-08",
    topic: "Python",
    level: "Уровень отбора",
    title: "Подсчёт частоты событий без pandas (словарь)",
    prompt: "Дан список events = ['click', 'view', 'click', 'buy']. Напиши цикл (или используй Counter), который посчитает, сколько раз встретилось каждое событие, и сохранит в словарь counts.",
    schema: "events = ['click', 'view', 'click', 'buy']",
    starter: "counts = {}\nfor e in events:\n    ",
    checks: [
      { re: /counts\s*\[\s*e\s*\]\s*=\s*counts\.get\s*\(\s*e\s*,\s*0\s*\)\s*\+\s*1|Counter\s*\(\s*events\s*\)/i, msg: "Используй counts[e] = counts.get(e, 0) + 1 (или Counter(events))" }
    ],
    hints: [
      "Удобный способ без if/else: counts[e] = counts.get(e, 0) + 1.",
      "Либо в одну строку через стандартный модуль: from collections import Counter; counts = Counter(events)."
    ],
    solution: `counts = {}
for e in events:
    counts[e] = counts.get(e, 0) + 1`,
    explain: "Классическая задачка на живом кодинге (в Яндексе часто просят решить на чистом Python без pandas)."
  },

  // ================= БД, ETL, GIT, DOCKER (6 задач) =================
  {
    id: "OPS-01",
    topic: "БД и ETL",
    level: "База+",
    title: "Создание таблицы с ключами и точным типом для денег",
    prompt: "Напиши CREATE TABLE payments с первичным ключом payment_id (BIGINT), внешним ключом user_id (ссылается на users(id)) и суммой amount (точный денежный тип NUMERIC(12, 2)).",
    schema: "PostgreSQL DDL",
    starter: "CREATE TABLE payments (\n    \n);",
    checks: [
      { re: /\bcreate\s+table\s+payments\b/i, msg: "Начни с CREATE TABLE payments" },
      { re: /\bprimary\s+key\b/i, msg: "Укажи PRIMARY KEY для payment_id" },
      { re: /\breferences\s+users\s*\(\s*id\s*\)/i, msg: "Добавь внешний ключ REFERENCES users(id)" },
      { re: /\bnumeric\s*\(\s*12\s*,\s*2\s*\)|\bdecimal\s*\(\s*12\s*,\s*2\s*\)/i, msg: "Для денег используй NUMERIC(12, 2), а не FLOAT" }
    ],
    hints: [
      "В PostgreSQL внешний ключ можно указать прямо в строке колонки: user_id BIGINT REFERENCES users(id).",
      "Сумму объяви как amount NUMERIC(12, 2) NOT NULL."
    ],
    solution: `CREATE TABLE payments (
    payment_id BIGINT PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    amount NUMERIC(12, 2) NOT NULL
);`,
    explain: "На собесах сразу замечают, какой тип ты ставишь деньгам (NUMERIC вместо FLOAT) и помнишь ли про REFERENCES."
  },
  {
    id: "OPS-02",
    topic: "БД и ETL",
    level: "Средний",
    title: "Создание индекса под фильтр по дате",
    prompt: "Запрос SELECT * FROM orders WHERE created_at >= '2026-12-01' работает 12 секунд из-за Seq Scan. Напиши SQL-команду создания индекса idx_orders_created_at по колонке created_at.",
    schema: "orders(order_id, user_id, created_at)",
    starter: "CREATE INDEX ",
    checks: [
      { re: /\bcreate\s+index\s+idx_orders_created_at\s+on\s+orders\s*\(\s*created_at\s*\)/i, msg: "Синтаксис: CREATE INDEX idx_orders_created_at ON orders(created_at);" }
    ],
    hints: [
      "Синтаксис создания индекса: CREATE INDEX имя_индекса ON таблица(колонка).",
      "Напиши: CREATE INDEX idx_orders_created_at ON orders(created_at);"
    ],
    solution: `CREATE INDEX idx_orders_created_at ON orders(created_at);`,
    explain: "После создания индекса PostgreSQL переключится с Seq Scan на Index Scan, и запрос ускорится в сотни раз."
  },
  {
    id: "OPS-03",
    topic: "Git и Docker",
    level: "База",
    title: "Создание ветки и коммит в Git",
    prompt: "Напиши 3 команды Git: создать и переключиться на ветку feat/sql-marts, добавить все файлы в индекс и сделать коммит с сообщением 'Add sales mart'.",
    schema: "Terminal (Git)",
    starter: "git ",
    checks: [
      { re: /git\s+(checkout\s+-b|switch\s+-c)\s+feat\/sql-marts/i, msg: "Создай ветку через git checkout -b feat/sql-marts (или git switch -c)" },
      { re: /git\s+add\s+\./i, msg: "Добавь файлы через git add ." },
      { re: /git\s+commit\s+-m\s+['"]Add sales mart['"]/i, msg: "Сделай коммит: git commit -m \"Add sales mart\"" }
    ],
    hints: [
      "Создать и перейти в ветку: git checkout -b feat/sql-marts.",
      "Далее: git add . и git commit -m \"Add sales mart\"."
    ],
    solution: `git checkout -b feat/sql-marts
git add .
git commit -m "Add sales mart"`,
    explain: "Работа через отдельные ветки это базовый стандарт в любой IT-команде."
  },
  {
    id: "OPS-04",
    topic: "Git и Docker",
    level: "База",
    title: "Настройка .gitignore для Python-проекта",
    prompt: "Перечисли 3 обязательные строки для файла .gitignore, чтобы не залить на GitHub секреты, виртуальное окружение и кэш Python.",
    schema: ".gitignore",
    starter: "",
    checks: [
      { re: /\.env/i, msg: "Добавь .env (файл с паролями и токенами)" },
      { re: /\.?venv/i, msg: "Добавь .venv/ (виртуальное окружение)" },
      { re: /__pycache__/i, msg: "Добавь __pycache__/ (кэш Python)" }
    ],
    hints: [
      "Секреты лежат в .env, окружение в .venv/, кэш в __pycache__/.",
      "Просто напиши эти три пути с новой строки."
    ],
    solution: `.env
.venv/
__pycache__/`,
    explain: "Чистый .gitignore с первого коммита спасает репозиторий от утечки паролей и гигабайтов мусора."
  },
  {
    id: "OPS-05",
    topic: "Git и Docker",
    level: "Средний",
    title: "Команды запуска Docker Compose",
    prompt: "Напиши две команды: 1) поднять контейнеры из docker-compose.yml в фоновом режиме (detached), 2) посмотреть логи сервиса postgres.",
    schema: "Terminal (Docker)",
    starter: "docker ",
    checks: [
      { re: /docker\s+compose\s+up\s+-d|docker-compose\s+up\s+-d/i, msg: "Запуск в фоне: docker compose up -d" },
      { re: /docker\s+compose\s+logs\s+postgres|docker-compose\s+logs\s+postgres/i, msg: "Просмотр логов: docker compose logs postgres" }
    ],
    hints: [
      "Флаг -d означает detached (в фоне).",
      "Команды: docker compose up -d и docker compose logs postgres."
    ],
    solution: `docker compose up -d
docker compose logs postgres`,
    explain: "Эти две команды (плюс docker compose down) закрывают 90% ежедневной работы с локальной базой в Docker."
  },
  {
    id: "OPS-06",
    topic: "Git и Docker",
    level: "Уровень отбора",
    title: "Базовый Dockerfile для Python ETL-скрипта",
    prompt: "Набросай минимальный Dockerfile: базовый образ python:3.11-slim, рабочая папка /app, копирование requirements.txt и установка зависимостей, копирование кода и запуск python main.py.",
    schema: "Dockerfile",
    starter: "FROM python:3.11-slim\n",
    checks: [
      { re: /FROM\s+python:3\.11-slim/i, msg: "Укажи FROM python:3.11-slim" },
      { re: /WORKDIR\s+\/app/i, msg: "Укажи WORKDIR /app" },
      { re: /RUN\s+pip\s+install/i, msg: "Установи зависимости через RUN pip install --no-cache-dir -r requirements.txt" },
      { re: /CMD\s+\[\s*"python"\s*,\s*"main\.py"\s*\]/i, msg: "Укажи точку запуска CMD [\"python\", \"main.py\"]" }
    ],
    hints: [
      "Сначала копируй только requirements.txt и ставь зависимости (так работает кэш слоёв Docker), и только потом COPY . .",
      "Последняя строка: CMD [\"python\", \"main.py\"]."
    ],
    solution: `FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["python", "main.py"]`,
    explain: "Копирование requirements.txt до COPY . . ускоряет повторные сборки образа в 10 раз за счёт кэширования слоёв."
  }
];
