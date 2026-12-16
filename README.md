# АвтоМойка — каталог услуг и обратная связь

Полнофункциональное веб-приложение для студии автомойки и детейлинга: каталог услуг с фильтрацией, отзывами и рейтингом, личный кабинет клиента, обработка обращений и модерация отзывов для менеджеров.

## Технологический стек

**Backend**
- Python 3.11+ (проверено на 3.14), Django 5.2, Django REST Framework
- JWT-аутентификация (`djangorestframework-simplejwt`, ротация refresh-токенов)
- Фильтрация, поиск, сортировка и пагинация (`django-filter`, `SearchFilter`, `OrderingFilter`, `PageNumberPagination`)
- OpenAPI / Swagger-документация (`drf-spectacular`)
- CORS (`django-cors-headers`), обработка изображений (`Pillow`)
- БД: SQLite по умолчанию, готовая конфигурация для PostgreSQL через `.env` (`psycopg`)

**Frontend**
- React + TypeScript + Vite
- React Router v6, TanStack Query, Axios (с JWT-интерсепторами и автообновлением токена)
- React Hook Form + Zod
- Tailwind CSS v3 (цветовая палитра в `tailwind.config.js`), иконки `lucide-react`

---

## Структура проекта

```text
car-wash/
├── backend/
│   ├── config/              # settings.py, urls.py, exceptions.py, asgi/wsgi
│   ├── apps/
│   │   ├── users/           # модель User (email-логин, роли), auth API, permissions
│   │   ├── catalog/         # ServiceCategory, Service, фильтры, команда seed_demo
│   │   ├── reviews/         # Review (UniqueConstraint), модерация, тесты
│   │   └── inquiries/       # Inquiry, InquiryStatusLog, машина состояний, тесты
│   ├── .env.example
│   ├── manage.py
│   ├── pytest.ini
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── api/             # Axios-клиент и API-модули (auth, catalog, reviews, inquiries)
    │   ├── components/      # ui, layout, catalog, reviews, inquiries
    │   ├── context/         # AuthContext, ToastContext
    │   ├── hooks/           # useAuth, useToast, useDebounce
    │   ├── pages/           # публичные страницы, cabinet/, manager/
    │   ├── routes/          # ProtectedRoute
    │   ├── schemas/         # Zod-схемы форм
    │   ├── types/           # TypeScript-интерфейсы
    │   └── utils/           # форматирование цен, дат, URL медиа и ошибок API
    ├── .env.example
    └── tailwind.config.js
```

---

## Установка и запуск

### 1. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_demo
python manage.py runserver 8000
```

После запуска:
- API: `http://127.0.0.1:8000/api/v1/`
- Swagger UI: `http://127.0.0.1:8000/api/docs/`
- Django Admin: `http://127.0.0.1:8000/admin/`

Для переключения на PostgreSQL задайте в `backend/.env`:
```env
DB_ENGINE=postgresql
DB_NAME=carwash
DB_USER=carwash
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Фронтенд будет доступен по адресу `http://localhost:5173` (в `vite.config.ts` настроен прокси `/api` и `/media` на `127.0.0.1:8000`).

---

## Тестовые учётные записи (`seed_demo`)

| Роль | Email | Пароль | Доступ |
| --- | --- | --- | --- |
| Клиент | `client@carwash.ru` | `Client123!` | Каталог, отзывы, обращения, личный кабинет |
| Менеджер | `manager@carwash.ru` | `Manager123!` | Панель менеджера (`/manager`), модерация отзывов, работа с обращениями |
| Администратор | `admin@carwash.ru` | `Admin123!` | Полный доступ, Django Admin (`/admin/`) |

Дополнительные демо-клиенты для отзывов и обращений: `elena@carwash.ru`, `igor@carwash.ru`, `olga@carwash.ru` (пароль `Client123!`).

Команда `python manage.py seed_demo` идемпотентна; для полной перегенерации демо-данных можно передать флаг `--clear`.

---

## Список эндпоинтов (`/api/v1/`)

### Аутентификация и профиль
- `POST /api/v1/auth/register/` — регистрация клиента (возвращает `access`, `refresh`, `user`)
- `POST /api/v1/auth/login/` — вход по `email` и паролю
- `POST /api/v1/auth/refresh/` — обновление `access`-токена
- `GET /api/v1/auth/me/` — профиль текущего пользователя
- `PATCH /api/v1/auth/me/` — обновление `name` и `phone`

### Каталог
- `GET /api/v1/categories/` — активные категории услуг с количеством услуг
- `GET /api/v1/services/` — список услуг (фильтры `category`, `price_min`, `price_max`, `duration`, `car_class`, `min_rating`, `is_popular`; поиск `search`; сортировка `ordering`; пагинация `page`)
- `GET /api/v1/services/{slug}/` — детальная услуга, распределение оценок `5→1` и 3 похожие услуги
- `GET /api/v1/services/{slug}/reviews/` — опубликованные отзывы услуги (`ordering`, пагинация)

### Отзывы
- `POST /api/v1/reviews/` — создание отзыва (клиент, 1 отзыв на услугу, статус `pending`)
- `GET /api/v1/reviews/mine/` — отзывы текущего пользователя
- `PATCH /api/v1/reviews/{id}/` — редактирование своего неопубликованного отзыва (сброс в `pending`)
- `DELETE /api/v1/reviews/{id}/` — удаление своего отзыва
- `GET /api/v1/manager/reviews/` — очередь отзывов для менеджера (`status`, `rating`, `search`)
- `POST /api/v1/manager/reviews/{id}/publish/` — публикация отзыва
- `POST /api/v1/manager/reviews/{id}/reject/` — отклонение отзыва (требует `rejection_reason`)

### Обращения и статистика
- `POST /api/v1/inquiries/` — создание обращения (`question`, `complaint`, `booking`, `suggestion`)
- `GET /api/v1/inquiries/mine/` — обращения текущего пользователя
- `GET /api/v1/inquiries/{id}/` — детали обращения с историей статусов (только автор или менеджер)
- `GET /api/v1/manager/inquiries/` — таблица обращений менеджера (`status`, `inquiry_type`, `assigned_to`, `date_from`, `date_to`, `search`)
- `PATCH /api/v1/manager/inquiries/{id}/` — взять в работу, сохранить ответ, сменить статус (`new → in_progress → resolved | rejected`) с записью в `InquiryStatusLog`
- `GET /api/v1/manager/stats/` — счётчики для дашборда менеджера

---

## Тестирование и проверки

```bash
cd backend
.venv/bin/pytest -v
.venv/bin/python manage.py check
.venv/bin/python manage.py spectacular --file /tmp/schema.yml --validate

cd ../frontend
npm run build
npm run lint
```
