# 🚀 Настройка и запуск Bank App

## 📋 Предварительные требования

- Node.js 18+ 
- Docker & Docker Compose
- npm или yarn

## 🛠️ Установка и настройка

### 1. Клонирование и установка зависимостей

```bash
# Установка корневых зависимостей
npm install

# Установка зависимостей backend
cd backend
npm install
cd ..

# Установка зависимостей frontend
cd frontend
npm install
cd ..
```

### 2. Настройка переменных окружения

Создайте файл `backend/.env` на основе `backend/env.example`:

```bash
# Database
DATABASE_URL="postgresql://bank_user:bank_password@localhost:5432/bank_app?schema=public"

# JWT
JWT_SECRET="your-super-secret-jwt-key-here-change-in-production"
JWT_EXPIRES_IN="7d"

# App
PORT=4000
NODE_ENV="development"

# CORS
FRONTEND_URL="http://localhost:3000"
```

### 3. Запуск базы данных

```bash
# Запуск PostgreSQL и PgAdmin
npm run docker:up

# Проверка статуса контейнеров
docker ps
```

### 4. Настройка базы данных

```bash
# Генерация Prisma клиента
npm run db:generate

# Применение миграций
npm run db:migrate

# (Опционально) Запуск Prisma Studio для просмотра БД
npm run db:studio
```

## 🚀 Запуск приложения

### Режим разработки

```bash
# Запуск backend и frontend одновременно
npm run dev

# Или по отдельности:
npm run dev:backend    # Backend на порту 4000
npm run dev:frontend   # Frontend на порту 3000
```

### Продакшн сборка

```bash
# Сборка проекта
npm run build

# Запуск в продакшн режиме
npm run start
```

## 🌐 Доступ к приложению

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **API Documentation**: http://localhost:4000/api
- **PgAdmin**: http://localhost:5050 (admin@bank.com / admin)

## 📊 Структура проекта

```
bank-app/
├── frontend/                 # Next.js приложение
│   ├── src/
│   │   ├── app/             # App Router
│   │   ├── components/      # React компоненты
│   │   └── lib/             # Утилиты
│   ├── package.json
│   └── tailwind.config.js
├── backend/                  # NestJS API
│   ├── src/
│   │   ├── auth/            # Аутентификация
│   │   ├── users/           # Пользователи
│   │   ├── transactions/    # Транзакции
│   │   ├── cards/           # Карты
│   │   └── prisma/          # База данных
│   ├── package.json
│   └── prisma/schema.prisma
├── docker-compose.yml        # Docker конфигурация
└── package.json              # Корневой package.json
```

## 🔧 Доступные команды

| Команда | Описание |
|---------|----------|
| `npm run dev` | Запуск в режиме разработки |
| `npm run build` | Сборка для продакшена |
| `npm run docker:up` | Запуск Docker контейнеров |
| `npm run docker:down` | Остановка Docker контейнеров |
| `npm run db:migrate` | Применение миграций БД |
| `npm run db:studio` | Запуск Prisma Studio |

## 🐛 Решение проблем

### Проблемы с Docker

```bash
# Остановка и удаление контейнеров
docker-compose down -v

# Пересборка образов
docker-compose build --no-cache

# Запуск заново
docker-compose up -d
```

### Проблемы с базой данных

```bash
# Сброс базы данных
docker-compose down -v
docker-compose up -d

# Пересоздание миграций
cd backend
npx prisma migrate reset
npx prisma migrate dev
```

### Проблемы с зависимостями

```bash
# Очистка кэша npm
npm cache clean --force

# Удаление node_modules и переустановка
rm -rf node_modules package-lock.json
npm install
```

## 📱 Тестирование API

После запуска backend, вы можете протестировать API через Swagger UI:

1. Откройте http://localhost:4000/api
2. Попробуйте создать пользователя через `/auth/register`
3. Войдите в систему через `/auth/login`
4. Используйте полученный JWT токен для авторизованных запросов

## 🔒 Безопасность

- **JWT_SECRET**: Измените на уникальный секретный ключ в продакшене
- **CORS**: Настройте разрешенные домены для продакшена
- **База данных**: Используйте сильные пароли в продакшене

## 📈 Следующие шаги

После успешного запуска MVP:

1. **Этап 2**: Добавление виртуальных карт, графиков, конвертации валют
2. **Этап 3**: AI-помощник, уведомления, тёмная тема
3. **Тестирование**: Написание unit и e2e тестов
4. **CI/CD**: Настройка автоматического деплоя

## 🆘 Поддержка

Если у вас возникли проблемы:

1. Проверьте логи Docker контейнеров: `docker-compose logs`
2. Убедитесь, что все порты свободны
3. Проверьте версии Node.js и Docker
4. Создайте issue в репозитории проекта

