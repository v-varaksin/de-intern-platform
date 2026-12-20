window.LESSONS_DATA = [
  // ============ МОДУЛЬ 1. SQL БАЗА ============
  {
    id: "sql-1",
    competency: "SQL Core",
    module: "1. SQL База",
    title: "Порядок выполнения SQL-запроса и WHERE",
    duration: "15 мин",
    summary: "Как СУБД реально читает запрос и почему алиасы из SELECT не работают в WHERE.",
    body: [
      {
        heading: "Реальный порядок выполнения",
        text: "Пишем мы SELECT первым, но база выполняет его почти последним. Порядок шагов: FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT."
      },
      {
        heading: "Практическое следствие",
        text: "В WHERE нельзя сослаться на псевдоним (AS net_price), заданный в SELECT: на этапе WHERE база про него ещё не знает. А вот в ORDER BY уже можно."
      }
    ],
    code: `-- Ошибка: алиас net_price ещё не существует на этапе WHERE
SELECT order_id, amount * 0.9 AS net_price
FROM orders
WHERE net_price > 5000;

-- Правильно:
SELECT order_id, amount * 0.9 AS net_price
FROM orders
WHERE amount * 0.9 > 5000
ORDER BY net_price DESC
LIMIT 10;`,
    trap: "Вопрос почти на каждом первом собеседовании: назови порядок выполнения SQL-операторов. Запомни цепочку от FROM до LIMIT наизусть.",
    check: {
      question: "В каком блоке стандарта SQL можно использовать псевдоним (AS revenue), объявленный в SELECT?",
      options: ["В WHERE", "В ON внутри JOIN", "В ORDER BY", "В FROM"],
      correct: 2,
      explain: "ORDER BY выполняется после SELECT, поэтому псевдонимы там уже доступны."
    }
  },
  {
    id: "sql-2",
    competency: "SQL Core",
    module: "1. SQL База",
    title: "GROUP BY, агрегаты и отличие WHERE от HAVING",
    duration: "20 мин",
    summary: "Схлопывание строк, подсчёт уникальных покупателей и фильтрация групп.",
    body: [
      {
        heading: "WHERE против HAVING",
        text: "WHERE отсекает отдельные строки ДО группировки. HAVING отсекает готовые группы ПОСЛЕ GROUP BY. Условия по обычным столбцам (status = 'paid') всегда ставь в WHERE, чтобы не группировать миллионы лишних строк."
      },
      {
        heading: "Три варианта COUNT",
        text: "COUNT(*) считает все строки, включая NULL. COUNT(col) считает только не-NULL значения. COUNT(DISTINCT col) считает только уникальные не-NULL значения."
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
HAVING SUM(amount) > 30000
ORDER BY revenue DESC;`,
    trap: "Любая колонка в SELECT вне агрегатной функции обязана быть указана в GROUP BY. В PostgreSQL запрос без этого сразу упадёт с ошибкой.",
    check: {
      question: "Как оставить только города, в которых было больше 3 оплаченных заказов?",
      options: ["WHERE status = 'paid' AND COUNT(*) > 3", "WHERE status = 'paid' ... GROUP BY city HAVING COUNT(*) > 3", "HAVING status = 'paid' AND COUNT(*) > 3", "GROUP BY city WHERE COUNT(*) > 3"],
      correct: 1,
      explain: "Обычное поле фильтруем в WHERE до группировки, агрегат COUNT(*) фильтруем в HAVING после группировки."
    }
  },
  {
    id: "sql-3",
    competency: "SQL Core",
    module: "1. SQL База",
    title: "JOIN, ловушка NULL и размножение строк (Ozon/Т-Банк)",
    duration: "25 мин",
    summary: "Почему LEFT JOIN превращается в INNER JOIN и как дубли в ключах взрывают число строк.",
    body: [
      {
        heading: "Ловушка LEFT JOIN + WHERE",
        text: "Если после LEFT JOIN написать в WHERE условие на правую таблицу (WHERE o.status = 'paid'), строки без пары (где справа NULL) отбросятся, и LEFT JOIN станет INNER JOIN. Переноси фильтр правой таблицы в ON через AND."
      },
      {
        heading: "Логическая задача с дублями ключей (Ozon / Т-Банк)",
        text: "Даны таблица A (4, 5, 6) и таблица B (4, 4, 5, 5, 7). При INNER JOIN четвёрка соединится с двумя четвёрками (2 строки), пятёрка с двумя пятёрками (2 строки) = 4 строки. При LEFT JOIN добавится ещё строка (6, NULL) = 5 строк. При CROSS JOIN получится 3 * 5 = 15 строк. В реальных ETL дубли в джойне незаметно удваивают выручку!"
      },
      {
        heading: "Anti-join (пользователи без заказов)",
        text: "LEFT JOIN orders o ON u.id = o.user_id WHERE o.order_id IS NULL. Безопаснее, чем NOT IN, потому что NOT IN ломается, если в подзапросе попадётся хотя бы один NULL."
      }
    ],
    code: `-- Все пользователи и их оплаченные заказы (у кого нет -> 0)
SELECT u.id, COUNT(o.order_id) AS paid_orders
FROM users u
LEFT JOIN orders o
    ON u.id = o.user_id
   AND o.status = 'paid'
GROUP BY u.id;`,
    trap: "Если написать COUNT(*) вместо COUNT(o.order_id), для пользователя без заказов строка с NULL всё равно посчитается как 1.",
    check: {
      question: "Таблица A: (4, 5, 6). Таблица B: (4, 4, 5, 5, 7). Сколько строк вернёт LEFT JOIN по id?",
      options: ["3", "4", "5", "6"],
      correct: 2,
      explain: "4 даёт 2 строки, 5 даёт 2 строки, 6 не находит пары и даёт 1 строку с NULL. Итого 2 + 2 + 1 = 5."
    }
  },
  {
    id: "sql-4",
    competency: "SQL Core",
    module: "1. SQL База",
    title: "CTE (WITH), подзапросы и CASE WHEN",
    duration: "15 мин",
    summary: "Как раскладывать сложные расчёты на читаемые шаги.",
    body: [
      {
        heading: "Зачем нужны CTE",
        text: "WITH позволяет разбить расчёт на последовательные шаги (сначала сумма по клиентам, потом среднее по VIP-клиентам). Несколько CTE в одном запросе объявляются через запятую без повторного слова WITH."
      },
      {
        heading: "CASE WHEN для сегментации и условных агрегатов",
        text: "CASE WHEN позволяет делить клиентов на корзины чека и считать условные суммы прямо внутри одного прохода: SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END)."
      }
    ],
    code: `WITH user_totals AS (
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
    trap: "В PostgreSQL при делении двух целых чисел 5 / 2 вернёт 2 (отбросит дробную часть). Всегда умножай на 1.0 или 100.0 и защищай знаменатель через NULLIF(x, 0).",
    check: {
      question: "Что вернёт выражение 5 / 2 в PostgreSQL и SQLite?",
      options: ["2.5", "2", "3", "Ошибку"],
      correct: 1,
      explain: "Деление целого на целое даёт целочисленный результат 2. Пиши 5 * 1.0 / 2."
    }
  },

  // ============ МОДУЛЬ 2. SQL ОКОННЫЕ И ОПТИМИЗАЦИЯ ============
  {
    id: "sql-5",
    competency: "SQL Window",
    module: "2. SQL Оконные и Оптимизация",
    title: "ROW_NUMBER, RANK и DENSE_RANK",
    duration: "25 мин",
    summary: "Задача №1 всех отборов Яндекса, Т-Банка, Ozon и Авито.",
    body: [
      {
        heading: "Главное отличие от GROUP BY",
        text: "Оконная функция считает результат внутри группы (PARTITION BY), но не схлопывает строки. Ты видишь сразу и детали заказа, и его порядковый номер у пользователя."
      },
      {
        heading: "Сравнение на значениях 240k, 240k, 190k",
        text: "ROW_NUMBER() выдаст 1, 2, 3 (уникально для каждой строки). RANK() выдаст 1, 1, 3 (пропустит двойку). DENSE_RANK() выдаст 1, 1, 2 (без пропусков, идеально для «топ-2 уникальных зарплат»)."
      },
      {
        heading: "Фильтрация по результату окна",
        text: "В WHERE нельзя писать WHERE ROW_NUMBER() OVER (...) = 2. Оборачивай окно в CTE и фильтруй снаружи."
      }
    ],
    code: `-- Вторая по счёту покупка каждого клиента (классика Яндекса и Т-Банка)
WITH ranked AS (
    SELECT
        user_id, order_id, amount, created_at,
        ROW_NUMBER() OVER (
            PARTITION BY user_id
            ORDER BY created_at, order_id
        ) AS rn
    FROM orders
    WHERE status = 'paid'
)
SELECT user_id, order_id, amount, created_at
FROM ranked
WHERE rn = 2;`,
    trap: "Если у одного пользователя два заказа в один и тот же день (created_at совпадает), ROW_NUMBER без второго поля сортировки (order_id) станет недетерминированным.",
    check: {
      question: "Нужно вывести сотрудников с топ-2 уникальными зарплатами в отделе, сохранив всех с равными окладами. Какую функцию выбрать?",
      options: ["ROW_NUMBER()", "RANK()", "DENSE_RANK()", "NTILE(2)"],
      correct: 2,
      explain: "Только DENSE_RANK присвоит 1, 1, 2 и не пропустит второй уникальный уровень зарплаты."
    }
  },
  {
    id: "sql-6",
    competency: "SQL Window",
    module: "2. SQL Оконные и Оптимизация",
    title: "Смещения LAG и LEAD: динамика и интервалы",
    duration: "20 мин",
    summary: "Сравнение с прошлым днём/месяцем и время между соседними покупками.",
    body: [
      {
        heading: "Как работают LAG и LEAD",
        text: "LAG(col, 1) берёт значение предыдущей строки в отсортированном окне. LEAD(col, 1) берёт значение следующей строки. Для первой строки LAG вернёт NULL (или 3-й аргумент по умолчанию)."
      },
      {
        heading: "Где применяют на собесах",
        text: "1) Рост выручки день ко дню / месяц к месяцу (MoM). 2) Поиск дней, когда выручка росла 2–3 дня подряд. 3) Подсчёт дней между текущей и прошлой покупкой клиента."
      }
    ],
    code: `SELECT
    dt,
    revenue,
    LAG(revenue) OVER (ORDER BY dt) AS prev_rev,
    revenue - LAG(revenue) OVER (ORDER BY dt) AS diff
FROM daily_sales
ORDER BY dt;`,
    trap: "Не забывай PARTITION BY user_id, когда ищешь предыдущую покупку конкретного клиента. Без PARTITION BY функция LAG возьмёт покупку чужого пользователя.",
    check: {
      question: "Что вернёт LAG(revenue, 1, 0) OVER (ORDER BY dt) для самой первой даты в таблице?",
      options: ["NULL", "0", "Текущую выручку", "Ошибку"],
      correct: 1,
      explain: "Третий параметр LAG задаёт значение по умолчанию (0) вместо NULL."
    }
  },
  {
    id: "sql-7",
    competency: "SQL Window",
    module: "2. SQL Оконные и Оптимизация",
    title: "Накопительный итог и рамка окна ROWS BETWEEN",
    duration: "20 мин",
    summary: "Running Total, доля от целого и скользящее среднее.",
    body: [
      {
        heading: "Нарастающий итог и доля",
        text: "SUM(revenue) OVER (ORDER BY dt) считает сумму от начала до текущей строки. SUM(revenue) OVER () без ORDER BY даёт итог всей таблицы в каждой строке (удобно считать долю %)."
      },
      {
        heading: "Рамка окна ROWS BETWEEN",
        text: "Скользящее среднее за 3 дня: AVG(revenue) OVER (ORDER BY dt ROWS BETWEEN 2 PRECEDING AND CURRENT ROW). Разница ROWS и RANGE: ROWS считает строго физические строки, а RANGE объединяет строки с одинаковым значением ключа сортировки."
      }
    ],
    code: `SELECT
    dt,
    revenue,
    SUM(revenue) OVER (ORDER BY dt) AS running_total,
    ROUND(
        AVG(revenue) OVER (
            ORDER BY dt
            ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
        ), 2
    ) AS avg_3d
FROM daily_sales;`,
    trap: "Если не указать ROWS BETWEEN в скользящем окне, по умолчанию используется RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, что при дублях дат даёт неожиданные скачки.",
    check: {
      question: "Какая рамка окна задаёт скользящее среднее за 7 последних строк (включая текущую)?",
      options: ["ROWS BETWEEN 7 PRECEDING AND CURRENT ROW", "ROWS BETWEEN 6 PRECEDING AND CURRENT ROW", "ROWS BETWEEN CURRENT ROW AND 6 FOLLOWING", "ROWS BETWEEN 1 PRECEDING AND 7 FOLLOWING"],
      correct: 1,
      explain: "6 предыдущих строк + 1 текущая = ровно 7 строк."
    }
  },
  {
    id: "sql-8",
    competency: "SQL Window",
    module: "2. SQL Оконные и Оптимизация",
    title: "Индексы B-Tree, партиционирование и EXPLAIN",
    duration: "25 мин",
    summary: "Оптимизация запросов и виды JOIN под капотом (Hash, Merge, Nested Loop).",
    body: [
      {
        heading: "Индексы и цена записи",
        text: "B-Tree индекс заменяет Seq Scan (чтение всей таблицы) на Index Scan. Минус: каждый индекс замедляет INSERT/UPDATE/DELETE и занимает место. Обёртка колонки в функцию (WHERE YEAR(dt) = 2026) ломает обычный индекс, пиши диапазон >= и <."
      },
      {
        heading: "Партиционирование таблиц в DWH",
        text: "Физическое разбиение большой таблицы на куски (чаще Range по дате, реже List по региону или Hash). Даёт два огромных плюса: Partition Pruning (запрос за декабрь читает только партицию декабря) и мгновенное удаление старых данных через DROP PARTITION вместо тяжёлого DELETE."
      },
      {
        heading: "Три алгоритма JOIN под капотом",
        text: "Nested Loop (быстро для маленьких таблиц или с индексом), Hash Join (строит хеш-таблицу меньшей таблицы в памяти, стандарт для больших несортированных таблиц), Merge Join (быстро, если обе таблицы уже отсортированы по ключу)."
      }
    ],
    code: `CREATE INDEX idx_orders_created_at ON orders(created_at);

EXPLAIN ANALYZE
SELECT *
FROM orders
WHERE created_at >= '2026-11-01'
  AND created_at < '2026-12-01';`,
    trap: "На собесах в Т-Банк и Ozon часто спрашивают: «Чем партиционирование отличается от индекса?» Индекс это дерево указателей внутри таблицы, а партиционирование физически режет таблицу на отдельные файлы-партиции.",
    check: {
      question: "Какой способ удаления данных за 2023 год из партиционированной по месяцам таблицы работает мгновенно и без фрагментации?",
      options: ["DELETE FROM orders WHERE created_at < '2024-01-01'", "DROP TABLE партиции за 2023 год (DROP PARTITION)", "UPDATE orders SET amount = NULL", "VACUUM FULL"],
      correct: 1,
      explain: "Удаление целой партиции просто убирает файл с диска за миллисекунды, не создавая мёртвых строк (dead tuples)."
    }
  },

  // ============ МОДУЛЬ 3. PYTHON, API, PANDAS, PARQUET ============
  {
    id: "py-1",
    competency: "Python",
    module: "3. Python для данных",
    title: "Структуры данных, сложность O(1) vs O(n) и Counter",
    duration: "20 мин",
    summary: "База алгоритмического и прикладного Python на лайв-кодинге Яндекса и Авито.",
    body: [
      {
        heading: "Хеш-таблицы против списков",
        text: "Поиск x in list идёт за O(n). Поиск x in set или x in dict идёт за O(1). Если нужно фильтровать 500 000 заказов по списку из 20 000 чёрных ID, сначала переведи чёрный список в set."
      },
      {
        heading: "collections.Counter и сортировка по lambda",
        text: "На собесах в Яндексе и Авито часто просят без pandas посчитать топ-10 частых слов в логе без стоп-слов. Используй Counter(words).most_common(10) или sorted(d.items(), key=lambda x: (-x[1], x[0]))."
      }
    ],
    code: `from collections import Counter

stop_words = {"the", "and", "or", "a"}
words = [w.lower() for w in text.split() if w.lower() not in stop_words]
top_5 = Counter(words).most_common(5)`,
    trap: "Ключом словаря (dict) и элементом множества (set) может быть только неизменяемый (hashable) тип: int, str, tuple. Список (list) положить ключом нельзя.",
    check: {
      question: "Какой из этих объектов МОЖНО использовать как ключ в словаре Python?",
      options: ["[1, 2]", "{'a': 1}", "(1, 2)", "{1, 2}"],
      correct: 2,
      explain: "Кортеж (tuple) неизменяем и хешируем, поэтому может быть ключом словаря."
    }
  },
  {
    id: "py-2",
    competency: "Python",
    module: "3. Python для данных",
    title: "REST API, requests, timeout, retry и секреты (.env)",
    duration: "20 мин",
    summary: "Надёжная выгрузка данных из внешних API в продакшен-скриптах.",
    body: [
      {
        heading: "Чек-лист надёжного API-загрузчика",
        text: "1) Всегда указывай timeout=15 в requests.get. 2) Вызывай resp.raise_for_status(). 3) При временных кодах 429/5xx делай повтор (retry с паузой), а не падай молча. 4) Токены и пароли читай только из os.getenv(), никогда не пиши их в код."
      },
      {
        heading: "Логирование вместо print()",
        text: "В настоящем ETL-скрипте используют стандартный модуль logging (уровни INFO, WARNING, ERROR с временной меткой), чтобы в логах Docker или Airflow было видно, на какой минуте и строке всё упало."
      }
    ],
    code: `import logging
import os
import requests

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")

def fetch_data(url: str) -> list[dict]:
    token = os.getenv("API_TOKEN")
    resp = requests.get(url, headers={"Authorization": f"Bearer {token}"}, timeout=15)
    resp.raise_for_status()
    items = resp.json().get("items", [])
    logging.info("Loaded %d rows", len(items))
    return items`,
    trap: "Если при проверке пет-проекта интервьюер видит пароль от базы прямо в коде или десятки print() без logging, это сразу выдаёт новичка.",
    check: {
      question: "Что произойдёт при ответе сервера 500 Internal Server Error, если НЕ вызвать resp.raise_for_status()?",
      options: ["requests сам выбросит исключение", "Скрипт пойдёт дальше и упадёт непонятной ошибкой на resp.json()", "requests автоматически повторит запрос 3 раза", "Скрипт вернёт пустой список"],
      correct: 1,
      explain: "requests не бросает исключение на коды 4xx/5xx без явного вызова raise_for_status()."
    }
  },
  {
    id: "py-3",
    competency: "Python",
    module: "3. Python для данных",
    title: "Pandas: очистка, фильтрация, groupby и merge",
    duration: "25 мин",
    summary: "Основные операции табличной обработки и ловушки синтаксиса.",
    body: [
      {
        heading: "Базовый конвейер очистки",
        text: "df.drop_duplicates(subset=['order_id']), df['amount'].fillna(0), pd.to_datetime(df['created_at']). Для быстрой проверки пропусков: df.isna().sum()."
      },
      {
        heading: "Группировка и слияние",
        text: "Условия фильтрации объединяются через & и | со скобками вокруг каждого условия. Группировка: df.groupby('city', as_index=False).agg(rev=('amount', 'sum'), buyers=('user_id', 'nunique')). Объединение: pd.merge(orders, users, on='user_id', how='left')."
      }
    ],
    code: `import pandas as pd

df = pd.read_csv("orders.csv")
df = df.drop_duplicates(subset=["order_id"])
df["amount"] = df["amount"].fillna(0)

res = (
    df[(df["status"] == "paid") & (df["amount"] > 0)]
    .groupby("city", as_index=False)
    .agg(revenue=("amount", "sum"), unique_buyers=("user_id", "nunique"))
)`,
    trap: "Никогда не итерируйся по строкам DataFrame через for idx, row in df.iterrows() для вычислений на миллионе строк. Векторизованные операции (df['a'] * df['b']) работают в 50–100 раз быстрее.",
    check: {
      question: "Как правильно отфильтровать строки в pandas, где status == 'paid' И amount > 1000?",
      options: ["df[df['status'] == 'paid' and df['amount'] > 1000]", "df[(df['status'] == 'paid') & (df['amount'] > 1000)]", "df.where(status='paid', amount>1000)", "df[status == 'paid' && amount > 1000]"],
      correct: 1,
      explain: "В pandas используют побитовый оператор & и обязательно берут каждое условие в круглые скобки."
    }
  },
  {
    id: "py-4",
    competency: "Python",
    module: "3. Python для данных",
    title: "Форматы хранения: CSV, JSON и Parquet + pytest",
    duration: "15 мин",
    summary: "Почему в Data Engineering почти везде перешли с CSV на Parquet.",
    body: [
      {
        heading: "Строчный CSV/JSON против колонночного Parquet",
        text: "CSV хранит данные текстом построчно: не хранит типы данных (даты и числа парсятся заново), занимает много места и при чтении 2 колонок из 50 заставляет читать весь файл целиком. Apache Parquet хранит данные ПО КОЛОНКАМ с сильным сжатием и метаданными типов: файл весит в 5–10 раз меньше, а чтение 2 колонок идёт в разы быстрее."
      },
      {
        heading: "Базовые тесты pytest",
        text: "Простая функция test_clean_amount() с assert проверяет логику трансформации на тестовом DataFrame. Наличие папки tests/ с 2–3 тестами в пет-проекте сразу выделяет тебя среди 95% джунов."
      }
    ],
    code: `# Сохранение и чтение Parquet в pandas (нужен pyarrow)
df.to_parquet("data/orders.parquet", index=False)
df_part = pd.read_parquet("data/orders.parquet", columns=["order_id", "amount"])

# Простой тест для pytest (tests/test_transform.py)
def test_discount_default():
    item = {"id": 1, "price": 1000}
    assert item.get("discount", 0) == 0`,
    trap: "Частый вопрос на собеседовании Data Engineer: «Почему в Data Lake хранят Parquet, а не CSV?» Главные два слова в ответе: колонночное хранение (читаем только нужные столбцы) + сжатие и сохранение схемы типов.",
    check: {
      question: "В чём главное преимущество формата Parquet перед CSV для аналитических задач?",
      options: ["Его удобно открывать в Блокноте", "Колонночное хранение, сжатие и встроенная схема типов данных", "Он поддерживает только текст", "Он работает только в Windows"],
      correct: 1,
      explain: "Parquet читает только запрошенные столбцы, сохраняет типы данных и сильно сжимает объём."
    }
  },

  // ============ МОДУЛЬ 4. DWH, ETL, SCD2, AIRFLOW, CLICKHOUSE, DBT ============
  {
    id: "etl-1",
    competency: "DWH & ETL",
    module: "4. DWH, ETL и Modern Data Stack",
    title: "OLTP vs OLAP, ключи и схемы Звезда / Снежинка",
    duration: "20 мин",
    summary: "Базовое моделирование хранилищ данных: факты, измерения и типы БД.",
    body: [
      {
        heading: "OLTP против OLAP",
        text: "OLTP (PostgreSQL, MySQL) хранит данные построчно и заточена под тысячи коротких транзакций в секунду (создать заказ, обновить баланс). OLAP (ClickHouse, Greenplum) хранит данные поколоночно и заточена под быстрое чтение и агрегацию миллионов строк для отчётов."
      },
      {
        heading: "Факты и Измерения: Звезда vs Снежинка",
        text: "В центре DWH лежит таблица Фактов (fact_orders: числовые метрики и ключи). Вокруг неё таблицы Измерений (dim_users, dim_products, dim_dates: справочники с атрибутами). В «Звезде» (Star Schema) измерения денормализованы -> меньше JOIN, быстрее запросы. В «Снежинке» (Snowflake) измерения разбиты на подтаблицы -> меньше дублирования, но сложнее джойны."
      }
    ],
    code: `CREATE TABLE fact_orders (
    order_id BIGINT PRIMARY KEY,
    user_id  BIGINT NOT NULL REFERENCES dim_users(user_id),
    amount   NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
    created_at TIMESTAMPTZ NOT NULL
);`,
    trap: "Деньги никогда не хранят в типе FLOAT из-за ошибок плавающей точки. Только NUMERIC(12, 2) или копейки в BIGINT.",
    check: {
      question: "В чём отличие схемы «Звезда» (Star Schema) от «Снежинки» (Snowflake Schema)?",
      options: ["В Звезде нет таблицы фактов", "В Звезде таблицы измерений денормализованы (меньше JOIN), а в Снежинке нормализованы", "Снежинка работает быстрее Звезды на чтение", "Разницы нет"],
      correct: 1,
      explain: "Звезда жертвует небольшим объёмом диска ради простоты и скорости аналитических JOIN."
    }
  },
  {
    id: "etl-2",
    competency: "DWH & ETL",
    module: "4. DWH, ETL и Modern Data Stack",
    title: "Слои DWH (raw -> dds -> mart) и идемпотентность",
    duration: "20 мин",
    summary: "Как строить пайплайны, которые не плодят дубли при перезапуске.",
    body: [
      {
        heading: "Зачем нужны 3 слоя",
        text: "1) raw / staging: сырые данные как пришли из источника. 2) dds: очищенные, типизированные, связанные таблицы без дублей. 3) mart (витрины): готовые агрегаты под BI-дашборды. Если бизнес поменял формулу маржи, витрину пересобирают из raw/dds, не дёргая заново внешний API."
      },
      {
        heading: "Идемпотентность пайплайна",
        text: "Если задачу за вчерашнюю дату перезапустить 5 раз подряд, результат в таблице должен быть ровно один, без дублей. Два основных приёма: UPSERT (INSERT ... ON CONFLICT DO UPDATE) или DELETE за эту дату + INSERT внутри одной транзакции."
      }
    ],
    code: `INSERT INTO dds_orders (order_id, amount, status)
VALUES (101, 2500, 'paid')
ON CONFLICT (order_id) DO UPDATE SET
    amount = EXCLUDED.amount,
    status = EXCLUDED.status;`,
    trap: "Вопрос с 90% собеседований DE: «Твой пайплайн упал на середине загрузки за вчера и перезапустился. Что будет с таблицей?» Правильный ответ всегда про идемпотентность.",
    check: {
      question: "Как гарантировать отсутствие дублей при повторном запуске загрузки за один и тот же день?",
      options: ["Просто делать INSERT INTO", "Использовать UPSERT (ON CONFLICT DO UPDATE) или транзакционный DELETE + INSERT за дату", "Добавить sleep(10)", "Убрать первичный ключ"],
      correct: 1,
      explain: "Идемпотентная загрузка (UPSERT или перезапись партиции за дату) полностью защищает от дублей."
    }
  },
  {
    id: "etl-3",
    competency: "DWH & ETL",
    module: "4. DWH, ETL и Modern Data Stack",
    title: "Историчность данных: SCD Type 1 и SCD Type 2",
    duration: "20 мин",
    summary: "Любимый вопрос по DWH: как сохранить историю смены тарифа или города клиента.",
    body: [
      {
        heading: "Зачем нужен SCD (Slowly Changing Dimensions)",
        text: "Допустим, клиент жил в Новосибирске, сделал там 5 заказов, а потом переехал в Москву. Если просто перезаписать город (SCD Type 1), то все его прошлые заказы в отчётах неожиданно переедут в Москву."
      },
      {
        heading: "Как работает SCD Type 2",
        text: "При изменении атрибута старую строку НЕ удаляют, а «закрывают» (valid_to = вчера, is_active = false) и вставляют новую версию строки (valid_from = сегодня, valid_to = '9999-12-31', is_active = true). Теперь по дате заказа всегда можно узнать, в каком городе клиент жил именно в момент покупки."
      }
    ],
    code: `-- Пример таблицы SCD Type 2
CREATE TABLE dim_users_scd2 (
    surrogate_key BIGINT PRIMARY KEY,
    user_id       BIGINT NOT NULL,
    city          TEXT NOT NULL,
    valid_from    DATE NOT NULL,
    valid_to      DATE NOT NULL,
    is_active     BOOLEAN NOT NULL
);
-- Выбор актуального состояния на дату заказа:
-- JOIN dim_users_scd2 u ON o.user_id = u.user_id
--  AND o.created_at BETWEEN u.valid_from AND u.valid_to`,
    trap: "В таблице SCD Type 2 обычный user_id уже НЕ может быть PRIMARY KEY (у одного клиента несколько версий строк). Нужен суррогатный ключ (surrogate_key) или составной ключ (user_id, valid_from).",
    check: {
      question: "Какой тип SCD сохраняет полную историю изменений через поля valid_from / valid_to?",
      options: ["SCD Type 0", "SCD Type 1", "SCD Type 2", "SCD Type 3"],
      correct: 2,
      explain: "SCD Type 2 добавляет новую версию строки с интервалом действия, сохраняя всю историю."
    }
  },
  {
    id: "etl-4",
    competency: "DWH & ETL",
    module: "4. DWH, ETL и Modern Data Stack",
    title: "Apache Airflow: DAG, операторы, XCom и backfill",
    duration: "20 мин",
    summary: "Что реально спрашивают у стажёра про главный оркестратор данных.",
    body: [
      {
        heading: "Базовые сущности Airflow",
        text: "DAG (Directed Acyclic Graph) описывает расписание и порядок выполнения задач без циклов. Task это один шаг (экземпляр оператора: PythonOperator, BashOperator, PostgresOperator). Зависимости задаются стрелками: extract_task >> transform_task >> load_task."
      },
      {
        heading: "XCom и ловушка передачи данных",
        text: "XCom позволяет передать маленькое значение между задачами (например, путь к файлу в S3 или количество загруженных строк). Передавать сами данные (DataFrame или тысячи строк) через XCom КАТЕГОРИЧЕСКИ НЕЛЬЗЯ, потому что XCom хранится в метабазе Airflow и положит её."
      },
      {
        heading: "Catchup и Backfill",
        text: "Если поставить start_date месяц назад и catchup=True, Airflow начнёт догонять и запускать DAG за каждый пропущенный день. Для ручной перезагрузки за прошлый диапазон дат используют Backfill."
      }
    ],
    code: `from datetime import datetime
from airflow import DAG
from airflow.operators.python import PythonOperator

with DAG(
    dag_id="daily_orders_etl",
    start_date=datetime(2026, 12, 1),
    schedule="@daily",
    catchup=False,
) as dag:
    extract = PythonOperator(task_id="extract", python_callable=extract_fn)
    load = PythonOperator(task_id="load", python_callable=load_fn)
    extract >> load`,
    trap: "Главный вопрос на собесе про Airflow: «Можно ли передать DataFrame на 50 МБ из одной таски в другую через XCom?» Ответ: нет, данные кладут в S3/MinIO/staging-таблицу БД, а через XCom передают только путь/ID.",
    check: {
      question: "Что НЕЛЬЗЯ передавать через механизм XCom в Apache Airflow?",
      options: ["Путь к файлу в S3", "Дату расчёта", "Большой DataFrame с десятками тысяч строк", "Количество вставленных строк"],
      correct: 2,
      explain: "XCom хранится в служебной базе метаданных Airflow и предназначен только для мелких метаданных."
    }
  },
  {
    id: "etl-5",
    competency: "DWH & ETL",
    module: "4. DWH, ETL и Modern Data Stack",
    title: "ClickHouse (MergeTree) и основы dbt",
    duration: "20 мин",
    summary: "Два ключевых инструмента Modern Data Stack в российских IT-компаниях.",
    body: [
      {
        heading: "ClickHouse на уровень стажёра",
        text: "Колоночная OLAP-база (разработана в Яндексе, стоит почти везде в РФ). Главный движок: MergeTree (и ReplacingMergeTree для фоновой дедупликации). Ключ ORDER BY задаёт физическую сортировку и первичный индекс, от него напрямую зависит скорость запросов. Вставлять данные в ClickHouse нужно большими пачками (батчами), а не по одной строке; UPDATE/DELETE там дорогие (мутации)."
      },
      {
        heading: "Что делает dbt (data build tool)",
        text: "dbt отвечает за букву T в ELT: ты пишешь чистые SQL SELECT-модели, связываешь их через {{ ref('stg_orders') }}, и dbt сам строит граф зависимостей, создаёт таблицы/витрины в БД и гоняет встроенные тесты качества данных (not_null, unique, relationships)."
      }
    ],
    code: `-- Таблица в ClickHouse
CREATE TABLE events_ch (
    event_date Date,
    user_id    UInt64,
    event_type LowCardinality(String)
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(event_date)
ORDER BY (event_date, user_id);`,
    trap: "В ClickHouse нельзя вставлять по 1 строке 1000 раз в секунду: это породит тысячи мелких кусков (parts) и ошибку Too many parts. Собирай батчи минимум по 1000–10000 строк.",
    check: {
      question: "Как правильно загружать данные в ClickHouse?",
      options: ["По одной строке в цикле", "Крупными пачками (батчами)", "Только через UPDATE", "ClickHouse не поддерживает INSERT"],
      correct: 1,
      explain: "MergeTree оптимизирован под пакетную вставку (batch insert)."
    }
  },
  {
    id: "etl-6",
    competency: "DWH & ETL",
    module: "4. DWH, ETL и Modern Data Stack",
    title: "Обзорно для собеса: Apache Spark и Kafka",
    duration: "15 мин",
    summary: "Базовые концепты Big Data, чтобы не растеряться на вопросе сеньора.",
    body: [
      {
        heading: "Apache Spark (3 главных термина)",
        text: "1) Lazy Evaluation: трансформации (filter, select, groupBy) не выполняются сразу, а строят план (DAG). Реальный расчёт стартует только на Action (count, write, collect). 2) Narrow vs Wide трансформации: filter/map работают локально без сети (narrow), а groupBy/join требуют пересылки данных между узлами по сети (wide -> Shuffle, главное узкое место). 3) Data Skew: перекос, когда 90% ключей попали в одну партицию и один узел падает по памяти."
      },
      {
        heading: "Apache Kafka (2 главных термина)",
        text: "Распределённый брокер сообщений (шина событий). События пишутся в Топик (Topic), который разбит на Партиции (Partitions) для параллельного чтения. Читатели объединяются в Consumer Group: одну партицию внутри группы читает ровно один консьюмер."
      }
    ],
    code: `# Пример PySpark (Lazy Evaluation)
df = spark.read.parquet("s3://bucket/orders/")
# Трансформации (ничего ещё не посчиталось):
agg_df = df.filter("status = 'paid'").groupBy("city").sum("amount")
# Action (запускает реальное вычисление на кластере):
agg_df.write.mode("overwrite").parquet("s3://bucket/marts/city_rev/")`,
    trap: "На уровне стажёра писать сложный кластерный Spark не требуют, но понимание «что такое Shuffle» и «зачем нужна Kafka» часто даёт сильный плюс.",
    check: {
      question: "Какая операция в Spark является Wide-трансформацией и вызывает Shuffle по сети?",
      options: ["filter()", "select()", "groupBy() / join()", "withColumn()"],
      correct: 2,
      explain: "groupBy и join требуют собрать одинаковые ключи со всех узлов кластера на один узел (Shuffle)."
    }
  },

  // ============ МОДУЛЬ 5. LINUX, GIT, DOCKER ============
  {
    id: "ops-0",
    competency: "Linux, Git & Docker",
    module: "5. Linux, Git и Docker",
    title: "Linux CLI и терминал: рабочий минимум",
    duration: "15 мин",
    summary: "Команды, без которых невозможно работать с серверами и контейнерами.",
    body: [
      {
        heading: "Файлы, поиск и логи",
        text: "ls -la (список со скрытыми файлами), cd, pwd, cat / head / tail -n 50 -f app.log (читать свежие строки лога в реальном времени), grep -i 'error' app.log (искать ошибки в логах), wc -l file.csv (быстро посчитать число строк в CSV)."
      },
      {
        heading: "Процессы, права и ресурсы",
        text: "ps aux | grep python (найти зависший скрипт), kill -9 PID, df -h (свободное место на диске, частая причина падения баз!), free -h (оперативная память), chmod +x script.sh (сделать скрипт исполняемым)."
      }
    ],
    code: `# Найти все строки с ERROR в последних 200 строках лога
tail -n 200 etl.log | grep -i "ERROR"

# Проверить, не кончилось ли место на диске сервера
df -h`,
    trap: "Если на сервере упал PostgreSQL или Airflow, первая команда инженера: df -h (проверить место на диске) и tail логов.",
    check: {
      question: "Какая команда Linux позволяет смотреть новые строки в файле app.log в реальном времени?",
      options: ["cat app.log", "tail -f app.log", "ls -la app.log", "mkdir app.log"],
      correct: 1,
      explain: "Флаг -f (follow) у tail выводит дописываемые строки лога в реальном времени."
    }
  },
  {
    id: "ops-1",
    competency: "Linux, Git & Docker",
    module: "5. Linux, Git и Docker",
    title: "Git и GitHub: ветки, коммиты, PR и .gitignore",
    duration: "15 мин",
    summary: "Командная работа с кодом без потери изменений и утечки паролей.",
    body: [
      {
        heading: "Цикл задачи",
        text: "git checkout -b feat/new-mart -> правки -> git status -> git add . -> git commit -m 'Add retention mart' -> git push -u origin feat/new-mart -> открыть Pull Request."
      },
      {
        heading: "Священный .gitignore",
        text: "До первого коммита создай .gitignore с .env, .venv/, __pycache__/, *.parquet, *.csv. Залитый в публичный репо файл .env с паролями придётся не просто удалить, а полностью перевыпустить все ключи."
      }
    ],
    code: `git checkout -b feat/etl-loader
git add src/etl.py
git commit -m "Add idempotent loader with UPSERT"
git push -u origin feat/etl-loader`,
    trap: "Команда git reset --hard удаляет незакоммиченные локальные правки безвозвратно. Пользуйся ей только если точно уверен.",
    check: {
      question: "Какие файлы обязательно должны быть в .gitignore любого Python-проекта?",
      options: ["README.md и requirements.txt", ".env, .venv/ и __pycache__/", "Все .sql файлы", "docker-compose.yml"],
      correct: 1,
      explain: "Секреты (.env), виртуальное окружение и кэш никогда не коммитят в репозиторий."
    }
  },
  {
    id: "ops-2",
    competency: "Linux, Git & Docker",
    module: "5. Linux, Git и Docker",
    title: "Docker и docker-compose: Python + PostgreSQL",
    duration: "20 мин",
    summary: "Контейнеризация пайплайна, кэш слоёв Dockerfile и постоянные volumes.",
    body: [
      {
        heading: "Порядок строк в Dockerfile (кэш слоёв)",
        text: "Сначала делай COPY requirements.txt . и RUN pip install, и только ПОТОМ COPY . . Тогда при правке одной строчки в main.py Docker не будет заново качать pandas и psycopg2 каждую сборку."
      },
      {
        heading: "Docker Compose и Volumes",
        text: "docker-compose.yml поднимает сразу базу и твой скрипт одной командой docker compose up -d. Секция volumes сохраняет файлы PostgreSQL на диске хоста, чтобы база не очищалась при перезапуске контейнера."
      }
    ],
    code: `FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["python", "main.py"]`,
    trap: "В docker-compose сервисы общаются друг с другом по имени сервиса (например, host='postgres'), а не по 'localhost'!",
    check: {
      question: "Почему в Dockerfile сначала копируют requirements.txt и ставят зависимости, а только потом делают COPY . .?",
      options: ["Иначе Docker выдаст ошибку", "Чтобы кэшировать слой с установленными библиотеками и не переустанавливать их при каждой правке кода", "Так образ весит в 10 раз меньше", "Это нужно только на Windows"],
      correct: 1,
      explain: "Если requirements.txt не менялся, Docker мгновенно берёт готовый слой pip install из кэша."
    }
  },

  // ============ МОДУЛЬ 6. МЕТРИКИ, A/B, УПАКОВКА ============
  {
    id: "int-1",
    competency: "Metrics & Cases",
    module: "6. Метрики, A/B и Упаковка",
    title: "Продуктовые метрики и дерево декомпозиции",
    duration: "15 мин",
    summary: "Как рассуждать вслух на бизнес-кейсах Авито, Ozon, 2ГИС и Т-Банка.",
    body: [
      {
        heading: "Главные метрики",
        text: "DAU/WAU/MAU (уникальные активные), Retention Day N (доля вернувшихся на N-й день), Churn (отток), Conversion Rate (конверсия шага воронки), ARPU (выручка на всех активных), ARPPU (выручка на платящих), AOV (средний чек), LTV > 3 * CAC."
      },
      {
        heading: "Алгоритм кейса «выручка упала на 20%»",
        text: "Шаг 1: исключить поломку трекинга/ETL (проверить сырые логи). Шаг 2: разложить по формуле Выручка = Трафик * CR * AOV * Частота. Шаг 3: проверить срезы (iOS/Android/Web, город, канал, категория товара, релизы накануне)."
      }
    ],
    code: `-- Дерево метрик выручки:
-- Revenue = Active_Users * Paying_Share * Orders_per_Buyer * AOV
-- Проверка срезов:
-- 1) Поломка данных / выгрузки?
-- 2) Сезонность / праздники / сбой платёжного шлюза?
-- 3) Срез по ОС (iOS vs Android), регионам, версиям приложения`,
    trap: "Самая частая ошибка стажёров: сразу предлагать «давайте дадим скидку», не проверив данные и не найдя причину падения.",
    check: {
      question: "Чем ARPPU отличается от ARPU?",
      options: ["ARPU считают в долларах, ARPPU в рублях", "ARPU делит выручку на всех активных пользователей, а ARPPU только на платящих", "ARPPU всегда меньше ARPU", "Это одно и то же"],
      correct: 1,
      explain: "ARPPU = Revenue / Paying Users, поэтому ARPPU всегда больше или равен ARPU."
    }
  },
  {
    id: "int-3",
    competency: "Metrics & Cases",
    module: "6. Метрики, A/B и Упаковка",
    title: "Статистика и A/B-тесты: p-value и ошибки I/II рода",
    duration: "20 мин",
    summary: "Точные формулировки, на которых режут кандидатов на стажировках.",
    body: [
      {
        heading: "Что такое p-value (правильное определение)",
        text: "p-value это вероятность получить такое же или ещё более сильное отклонение между группами A и B ПРИ УСЛОВИИ, что на самом деле разницы нет (верна нулевая гипотеза H0). НЕ говори «это вероятность, что результат случайный», на собесе в Яндекс и Т-Банк за это сразу снижают балл."
      },
      {
        heading: "Ошибки I и II рода (alpha и beta)",
        text: "Ошибка I рода (False Positive, alpha, обычно 5%): мы решили, что фича сработала, а на деле эффекта нет (выкатили бесполезную или вредную фичу). Ошибка II рода (False Negative, beta, обычно 20%, мощность 1-beta = 80%): эффект был, но мы его не заметили и выкинули хорошую идею."
      },
      {
        heading: "Главные ошибки проведения A/B-теста",
        text: "Проблема подглядывания (peeking: останавливать тест раньше срока, как только p-value стал < 0.05), неравномерное разбиение (SRM), сетевой эффект между группами."
      }
    ],
    code: `# Основные критерии для A/B:
# - Средние / непрерывные метрики (AOV, время): t-test Стьюдента (при достаточной выборке по ЦПТ)
# - Доли / конверсии (CR): z-test для пропорций или Хи-квадрат (Chi-square)
# - Сильные выбросы / ранги: тест Манна-Уитни (но он проверяет не среднее!)`,
    trap: "Никогда не останавливай A/B-тест в первый же день, когда p-value опустился ниже 0.05: размер выборки (MDE) фиксируется ДО старта эксперимента.",
    check: {
      question: "Мы выкатили новую кнопку, посчитав её лучше старой, хотя на самом деле разницы нет. Какую ошибку мы совершили?",
      options: ["Ошибку I рода (False Positive / alpha)", "Ошибку II рода (False Negative / beta)", "Ошибку деления на ноль", "Ошибку выжившего"],
      correct: 0,
      explain: "Ложное обнаружение несуществующего эффекта это ошибка I рода (alpha)."
    }
  },
  {
    id: "int-2",
    competency: "Metrics & Cases",
    module: "6. Метрики, A/B и Упаковка",
    title: "Упаковка GitHub и резюме стажёра без нейрослопа",
    duration: "15 мин",
    summary: "Как сделать так, чтобы рекрутер и тимлид сами позвали на техсобес.",
    body: [
      {
        heading: "Что должно быть в каждом из 2 проектов на GitHub",
        text: "1) Понятный README: бизнес-задача в 2 предложениях, схема пайплайна, стек, запуск в 2 команды (docker compose up), скриншот дашборда или вывода. 2) Чистая структура папок (src/, sql/, tests/, docker-compose.yml, .gitignore). 3) Ноль зашитых паролей и ноль чужого непонятного кода."
      },
      {
        heading: "Резюме на 1 страницу",
        text: "Одна чёткая роль: «Стажёр Data Engineer / BI-аналитик (Python, SQL)». Открытый реальный возраст и вуз (НГТУ, Бизнес-информатика). Вверху сразу 2 ссылки на проекты GitHub с инженерными фактами (идемпотентный UPSERT, оконные SQL-витрины, Docker, pytest)."
      }
    ],
    code: `Структура эталонного репозитория на GitHub:
ecommerce-etl-dwh/
├── docker-compose.yml
├── Dockerfile
├── requirements.txt
├── .env.example
├── .gitignore
├── sql/
│   ├── 01_init_schemas.sql
│   └── 02_build_marts.sql
├── src/
│   └── loader.py
├── tests/
│   └── test_loader.py
└── README.md`,
    trap: "Обязательно клади файл .env.example с пустыми шаблонами (DB_PASS=your_pass), чтобы любой разработчик видел, какие переменные нужны для запуска.",
    check: {
      question: "Как правильно показать в репозитории, какие переменные окружения нужны для запуска проекта?",
      options: ["Залить настоящий .env с паролями", "Добавить файл .env.example с пустыми/тестовыми значениями, а реальный .env скрыть в .gitignore", "Написать пароли в комментариях в main.py", "Не указывать их вообще"],
      correct: 1,
      explain: ".env.example это стандарт индустрии: показывает структуру настроек без утечки секретов."
    }
  }
];
