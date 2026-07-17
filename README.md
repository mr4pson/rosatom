# Master-Detail: Документы и спецификации

Тестовое приложение с двумя связанными таблицами (Master-Detail, связь один-ко-многим):

- **Master** — документы: `номер`, `дата`, `сумма`, `примечание`.
- **Detail** — спецификации документа: `наименование`, `сумма`.

Реализовано добавление / редактирование / удаление документов и их спецификаций.
**Сумма документа не редактируется** — она пересчитывается на сервере как сумма
спецификаций при каждом изменении набора позиций.

Дополнительно: проверка уникальности **номера документа** и **наименования
спецификации в рамках документа** выполняется на уровне транзакции. При нарушении
пользователю показывается сообщение, а ошибка пишется в отдельную таблицу
`error_logs` **в отдельной транзакции** (запись сохраняется, даже если основная
транзакция откатилась).

## Стек

**Backend** — `rosatom-test-nest/`

- NestJS 11, TypeScript
- TypeORM 0.3 + MySQL (`mysql2`)
- Миграции TypeORM (схема БД создаётся миграцией)
- Swagger (`@nestjs/swagger`) — UI на `/api`, JSON на `/api-json`
- Валидация через `class-validator`

**Frontend** — `rosatom-test-ng/`

- Angular 22 (standalone, zoneless), **signals**, **RxJS**
- UI-библиотека **PrimeNG 22** (+ тема `@primeuix/themes`, `primeicons`)
- Кодогенерация клиента API из Swagger через **ng-openapi**

## База данных

СУБД — **MySQL 8**. Параметры по умолчанию (файл `rosatom-test-nest/.env`):

| Параметр | Значение        |
| -------- | --------------- |
| host     | `78.17.240.100` |
| port     | `3306`          |
| user     | `myuser`        |
| password | `qwerty123`     |
| database | `master`        |

Таблицы: `masters`, `details` (FK → masters, `ON DELETE CASCADE`),
`error_logs` (журнал ошибок). Схему создаёт миграция `InitSchema` (см. ниже).

Ограничения уникальности:

- `masters.number` — уникальный индекс `UQ_masters_number`;
- `(details.master_id, details.name)` — уникальный индекс
  `UQ_details_master_name`.

---

## Вариант A. Запуск через Docker (рекомендуется)

Требуется установленный Docker + Docker Compose.

Compose поднимает три контейнера: MySQL 8, backend (миграции применяются
автоматически при старте), frontend (nginx, проксирует `/api` на backend).

```bash
# из корня репозитория (папка rosatom/)
cp .env.example .env          # при необходимости поменяйте пароль/имя БД
docker compose up --build
```

После сборки:

- Frontend: http://localhost:8080
- Swagger: http://localhost:3000/api
- API: http://localhost:3000/api/v1

> В Docker-варианте используется MySQL из compose (сервис `db`), а не удалённый
> сервер. Чтобы использовать внешнюю БД — задайте `DB_HOST`/`DB_PORT`/… в секции
> `backend.environment` файла `docker-compose.yml` и удалите сервис `db`.

Остановить: `docker compose down` (данные БД сохраняются в volume `pgdata`;
удалить вместе с данными — `docker compose down -v`).

---

## Вариант B. Локальный запуск (без Docker)

Требуется Node.js версии от 22.22.3, MySQL 8.

### 1. Backend

```bash
cd rosatom-test-nest
cp .env.example .env          # проверьте параметры подключения к БД
npm install

# Создать таблицы в БД (применить миграции)
npm run migration:run

# Запустить в режиме разработки
npm run start:dev
```

Backend поднимется на http://localhost:3000

- Swagger UI: http://localhost:3000/api
- OpenAPI JSON: http://localhost:3000/api-json

### 2. Frontend

Клиент API генерируется из Swagger-спецификации `rosatom-test-ng/openapi.json`
(она уже включена в репозиторий). При изменении API её можно перегенерировать —
см. раздел «Кодогенерация».

```bash
cd rosatom-test-ng
npm install

# Сгенерировать сервисы/интерфейсы из back-end swagger API (ng-openapi)
npm run generate:api

# Запустить dev-сервер
npm start
```

Frontend: http://localhost:4200 (обращается к backend на http://localhost:3000;
базовый адрес API задан в `src/environments/environment.development.ts`, а префикс
`/api/v1` уже зашит в сгенерированные сервисы).

---

## Кодогенерация клиента API (Swagger → Angular)

Генератор — **ng-openapi** Результат — в
`src/app/api/`

```bash
cd rosatom-test-ng
npm run generate:api     # из http://localhost:3000/api-json
```

## Работа с миграциями (TypeORM)

```bash
cd rosatom-test-nest
npm run migration:run
npm run migration:revert
npm run migration:generate
```
