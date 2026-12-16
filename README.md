# AI Tender Assistant

Застосунок для моніторингу закупівель Prozorro та AI-аналізу відповідності тендерів профілю компанії. Проєкт складається з NestJS API, Next.js вебінтерфейсу, PostgreSQL і n8n.

## Структура

- `apps/api` — REST API на NestJS, Prisma та інтеграція з Prozorro й Gemini.
- `apps/web` — інтерфейс на Next.js.
- `apps/api/config/company-profile.json` — профіль компанії, який використовується під час AI-аналізу.
- `docker-compose.yml` — PostgreSQL та n8n для локального середовища.

## Потрібне

- Node.js та npm.
- Docker Compose для локального PostgreSQL (і n8n за потреби).
- API-ключ Gemini для аналізу тендерів.

## Налаштування

1. Запустіть сервіси інфраструктури з кореня проєкту:

   ```bash
   docker compose up -d postgres n8n
   ```

2. Створіть `apps/api/.env` на основі `apps/api/.env.example` і вкажіть значення:

   ```dotenv
   DATABASE_URL="postgresql://tender_user:tender_password@localhost:5432/tender_ai"
   PROZORRO_API_URL="https://public-api.prozorro.gov.ua/api/2.5"
   GEMINI_API_KEY="ваш-ключ"
   GEMINI_MODEL="gemini-3.5-flash-lite"
   PORT=3000
   ```

   За потреби URL Prozorro та модель Gemini можна змінити згідно з налаштуваннями вашого середовища.

3. Створіть `apps/web/.env.local`:

   ```dotenv
   NEXT_PUBLIC_API_URL="http://localhost:3000"
   ```

## Встановлення та база даних

В окремих терміналах встановіть залежності кожного застосунку:

```bash
cd apps/api
npm install
npx prisma generate
npx prisma migrate deploy
```

```bash
cd apps/web
npm install
```

## Запуск для розробки

Запустіть API:

```bash
cd apps/api
npm run start:dev
```

Запустіть вебінтерфейс в іншому терміналі:

```bash
cd apps/web
npm run dev
```

Вебінтерфейс буде доступний на `http://localhost:3000`, якщо порт вільний. API за замовчуванням слухає `http://localhost:3000`; оскільки це той самий порт, для одночасного запуску встановіть для Next.js інший порт, наприклад `npm run dev -- --port 3001`, і відкрийте `http://localhost:3001`. API дозволяє запити з `http://localhost:3001`.

## API

- `GET /tenders` — останні збережені тендери.
- `GET /tenders/stats` — статистика рекомендацій.
- `GET /tenders/:id` — тендер за ID.
- `POST /tenders/sync` — синхронізація з Prozorro та аналіз нових/змінених тендерів.
- `DELETE /tenders/reset` — видалення збережених тендерів та історії обробки.

API також читає `PORT` із середовища; перед запуском оберіть вільний порт, якщо вебзастосунок займає стандартний `3000`, і відповідно оновіть `NEXT_PUBLIC_API_URL`.

## Допоміжні сервіси

- PostgreSQL: `localhost:5432`.
- n8n: `http://localhost:5678`.

Команди тестування та перевірок проєкту тут не запускаються автоматично; за потреби доступні npm-скрипти в `apps/api/package.json` та `apps/web/package.json`.
