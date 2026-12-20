window.SQL_SEED = `
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    city TEXT NOT NULL,
    registered_at TEXT NOT NULL
);

INSERT INTO users (id, name, email, city, registered_at) VALUES
(1,  'Анна',    'anna@mail.ru',   'Москва',      '2026-10-01'),
(2,  'Иван',    'ivan@mail.ru',   'Новосибирск', '2026-10-02'),
(3,  'Ольга',   'olga@mail.ru',   'Москва',      '2026-10-03'),
(4,  'Дмитрий', 'dima@mail.ru',   'Казань',      '2026-10-05'),
(5,  'Елена',   'elena@mail.ru',  'Новосибирск', '2026-10-07'),
(6,  'Максим',  'max@mail.ru',    'СПб',         '2026-10-10'),
(7,  'Светлана','sveta@mail.ru',  'Москва',      '2026-10-12'),
(8,  'Артём',   'ivan@mail.ru',   'Казань',      '2026-10-15'),
(9,  'Кирилл',  'kirill@mail.ru', 'СПб',         '2026-10-18'),
(10, 'Мария',   'maria@mail.ru',  'Новосибирск', '2026-10-20');

CREATE TABLE orders (
    order_id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    city TEXT NOT NULL,
    amount REAL NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
);

INSERT INTO orders (order_id, user_id, city, amount, status, created_at) VALUES
(101, 1, 'Москва',      12000, 'paid',      '2026-10-02'),
(102, 1, 'Москва',       4500, 'paid',      '2026-10-15'),
(103, 1, 'Москва',       8200, 'paid',      '2026-11-03'),
(104, 2, 'Новосибирск',  6500, 'paid',      '2026-10-03'),
(105, 2, 'Новосибирск',  3000, 'cancelled', '2026-10-10'),
(106, 2, 'Новосибирск', 15000, 'paid',      '2026-11-12'),
(107, 3, 'Москва',      55000, 'paid',      '2026-10-06'),
(108, 3, 'Москва',      18000, 'paid',      '2026-11-20'),
(109, 4, 'Казань',       2400, 'paid',      '2026-10-08'),
(110, 4, 'Казань',        900, 'paid',      '2026-10-09'),
(111, 5, 'Новосибирск', 42000, 'paid',      '2026-10-11'),
(112, 5, 'Новосибирск', 19000, 'paid',      '2026-11-05'),
(113, 6, 'СПб',          7500, 'cancelled', '2026-10-14'),
(114, 7, 'Москва',      31000, 'paid',      '2026-11-01'),
(115, 7, 'Москва',      24000, 'paid',      '2026-11-18'),
(116, 8, 'Казань',       5800, 'paid',      '2026-11-22'),
(117, 1, 'Москва',      14000, 'paid',      '2026-12-01'),
(118, 2, 'Новосибирск', 22000, 'paid',      '2026-12-04');

CREATE TABLE events (
    event_id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    event_type TEXT NOT NULL,
    event_date TEXT NOT NULL
);

INSERT INTO events (event_id, user_id, event_type, event_date) VALUES
(1,  1, 'signup',   '2026-11-01'),
(2,  1, 'cart',     '2026-11-01'),
(3,  1, 'purchase', '2026-11-02'),
(4,  2, 'signup',   '2026-11-01'),
(5,  2, 'view',     '2026-11-02'),
(6,  2, 'cart',     '2026-11-03'),
(7,  2, 'purchase', '2026-11-03'),
(8,  3, 'signup',   '2026-11-01'),
(9,  3, 'cart',     '2026-11-01'),
(10, 4, 'signup',   '2026-11-02'),
(11, 4, 'view',     '2026-11-03'),
(12, 5, 'signup',   '2026-11-02'),
(13, 5, 'cart',     '2026-11-02'),
(14, 6, 'signup',   '2026-11-03'),
(15, 6, 'view',     '2026-11-05'),
(16, 7, 'signup',   '2026-11-03'),
(17, 7, 'cart',     '2026-11-04'),
(18, 7, 'purchase', '2026-11-04');

CREATE TABLE departments (
    dept_id INTEGER PRIMARY KEY,
    dept_name TEXT NOT NULL
);

INSERT INTO departments (dept_id, dept_name) VALUES
(1, 'Data Engineering'),
(2, 'Analytics'),
(3, 'Backend');

CREATE TABLE employees (
    emp_id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    dept_id INTEGER NOT NULL,
    salary INTEGER NOT NULL
);

INSERT INTO employees (emp_id, name, dept_id, salary) VALUES
(1, 'Алексей', 1, 240000),
(2, 'Марина',  1, 240000),
(3, 'Павел',   1, 190000),
(4, 'Игорь',   1, 140000),
(5, 'Дарья',   2, 210000),
(6, 'Роман',   2, 170000),
(7, 'Нина',    2, 170000),
(8, 'Денис',   2, 120000),
(9, 'Сергей',  3, 280000),
(10,'Вера',    3, 230000);

CREATE TABLE daily_sales (
    dt TEXT PRIMARY KEY,
    revenue INTEGER NOT NULL
);

INSERT INTO daily_sales (dt, revenue) VALUES
('2026-12-01', 10000),
('2026-12-02', 12000),
('2026-12-03', 15000),
('2026-12-04', 11000),
('2026-12-05', 14000),
('2026-12-06', 18000),
('2026-12-07', 21000),
('2026-12-08', 19000),
('2026-12-09', 25000),
('2026-12-10', 30000);

CREATE TABLE join_a (id INTEGER);
INSERT INTO join_a (id) VALUES (4), (5), (6);

CREATE TABLE join_b (id INTEGER);
INSERT INTO join_b (id) VALUES (4), (4), (5), (5), (7);

CREATE TABLE dds_orders (
    order_id INTEGER PRIMARY KEY,
    amount REAL NOT NULL,
    status TEXT NOT NULL
);
INSERT INTO dds_orders (order_id, amount, status) VALUES
(101, 2000, 'pending'),
(102, 4500, 'paid');
`;

window.SQL_TABLES_META = [
  { name: "users", cols: "id, name, email, city, registered_at", desc: "10 пользователей (есть 2 без заказов и 1 дубль email)" },
  { name: "orders", cols: "order_id, user_id, city, amount, status, created_at", desc: "18 заказов (paid / cancelled, окт-дек 2026)" },
  { name: "events", cols: "event_id, user_id, event_type, event_date", desc: "18 событий воронки (signup, view, cart, purchase)" },
  { name: "employees", cols: "emp_id, name, dept_id, salary", desc: "10 сотрудников по 3 отделам (есть равные зарплаты)" },
  { name: "departments", cols: "dept_id, dept_name", desc: "3 отдела (Data Engineering, Analytics, Backend)" },
  { name: "daily_sales", cols: "dt, revenue", desc: "10 дней ежедневной выручки (для LAG, скользящего среднего)" },
  { name: "join_a / join_b", cols: "id", desc: "Тестовые таблицы с дублями ключей (4,5,6) и (4,4,5,5,7)" },
  { name: "dds_orders", cols: "order_id PK, amount, status", desc: "Целевая таблица для задач на UPSERT" }
];
