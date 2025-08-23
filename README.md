# 🏦 Bank App - Современное банковское приложение

[![Next.js](https://img.shields.io/badge/Next.js-14.0.3-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18.2.0-blue)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.0-purple)](https://www.prisma.io/)

## 📱 О проекте

**Bank App** - это полнофункциональное банковское веб-приложение, построенное с использованием современных технологий. Приложение предоставляет пользователям возможность управлять счетами, картами, переводами и получать персональные финансовые рекомендации с помощью AI.

## ✨ Основные возможности

### 🏠 Главная страница
- **Универсальная навигация** с адаптивным дизайном
- **Быстрый доступ** к основным функциям
- **Адаптивный интерфейс** для всех устройств

### 💳 Управление картами
- **Создание виртуальных карт** для онлайн-покупок
- **Кастомизация дизайна** с множеством стилей
- **Безопасное управление** картами

### 📊 Финансовый обзор
- **Аналитика расходов** по категориям
- **Графики доходов и расходов** по дням
- **Интерактивные диаграммы** с фильтрацией

### 🤖 AI Финансовый ассистент
- **Персональные финансовые советы**
- **Анализ трат и прогнозы**
- **Умные уведомления** и рекомендации
- **Интеграция с целями накопления**

### 💰 Управление счетами
- **Мультивалютные счета**
- **История транзакций**
- **Переводы между пользователями**

### 🎯 Цели накопления
- **Создание финансовых целей**
- **Отслеживание прогресса**
- **Интеграция с AI ассистентом**

## 🚀 Технологии

### Frontend
- **Next.js 14** - React фреймворк с App Router
- **React 18** - с Suspense и Concurrent Features
- **TypeScript** - типизированный JavaScript
- **Tailwind CSS** - utility-first CSS фреймворк
- **Framer Motion** - анимации и переходы
- **Lucide React** - современные иконки

### Backend
- **Node.js** - серверная среда выполнения
- **Express.js** - веб-фреймворк
- **Prisma** - ORM для работы с базой данных
- **PostgreSQL** - реляционная база данных
- **JWT** - аутентификация и авторизация

### Дополнительные технологии
- **PWA** - Progressive Web App
- **Responsive Design** - адаптивный дизайн
- **Performance Optimization** - оптимизация производительности
- **Caching System** - система кеширования

## 📁 Структура проекта

```
bank-app/
├── frontend/                 # Next.js приложение
│   ├── src/
│   │   ├── app/             # App Router страницы
│   │   ├── components/      # React компоненты
│   │   ├── hooks/          # Custom React хуки
│   │   ├── lib/            # Утилиты и API
│   │   ├── locales/        # Локализация (RU/EN)
│   │   ├── services/       # Сервисы
│   │   ├── styles/         # Глобальные стили
│   │   └── types/          # TypeScript типы
│   ├── public/             # Статические файлы
│   └── package.json
├── backend/                 # Node.js API сервер
│   ├── src/
│   │   ├── accounts/       # Модуль счетов
│   │   ├── ai/             # AI сервисы
│   │   ├── auth/           # Аутентификация
│   │   ├── cards/          # Управление картами
│   │   ├── categories/     # Категории транзакций
│   │   ├── notifications/  # Уведомления
│   │   ├── transactions/   # Транзакции
│   │   └── users/          # Пользователи
│   ├── prisma/             # Схема базы данных
│   └── package.json
└── README.md
```

## 🛠️ Установка и запуск

### Предварительные требования
- Node.js 18+ 
- PostgreSQL 12+
- npm или yarn

### 1. Клонирование репозитория
```bash
git clone https://github.com/your-username/bank-app.git
cd bank-app
```

### 2. Настройка Backend
```bash
cd backend
npm install
cp .env.example .env
# Настройте переменные окружения в .env файле
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

### 3. Настройка Frontend
```bash
cd frontend
npm install
cp .env.example .env
# Настройте переменные окружения в .env файле
npm run dev
```

### 4. Открытие приложения
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000

## 🔧 Переменные окружения

### Backend (.env)
```env
DATABASE_URL="postgresql://username:password@localhost:5432/bank_app"
JWT_SECRET="your-jwt-secret"
PORT=4000
NODE_ENV="development"
```

### Frontend (.env)
```env
NEXT_PUBLIC_API_URL="http://localhost:4000"
NEXT_PUBLIC_APP_NAME="Bank App"
```

## 📱 PWA возможности

Приложение поддерживает PWA функциональность:
- **Офлайн режим** с кешированием
- **Установка на устройство**
- **Push уведомления**
- **Быстрый доступ** к основным функциям

## 🎨 Дизайн и UX

- **Современный Material Design 3**
- **Адаптивный интерфейс** для всех устройств
- **Темная и светлая темы**
- **Плавные анимации** и переходы
- **Интуитивная навигация**

## 🚀 Производительность

- **Оптимизированная загрузка** с Suspense
- **Ленивая загрузка** компонентов
- **Умное кеширование** данных
- **Скелетоны загрузки** для лучшего UX
- **Оптимизированные изображения**

## 🤝 Вклад в проект

Мы приветствуем вклад в развитие проекта! Пожалуйста:

1. Fork репозитория
2. Создайте feature branch (`git checkout -b feature/amazing-feature`)
3. Commit изменения (`git commit -m 'Add amazing feature'`)
4. Push в branch (`git push origin feature/amazing-feature`)
5. Откройте Pull Request

## 📄 Лицензия

Этот проект распространяется под лицензией MIT. См. файл [LICENSE](LICENSE) для получения дополнительной информации.

## 📞 Поддержка

Если у вас есть вопросы или предложения:
- Создайте Issue в GitHub
- Напишите на email: support@bankapp.com

## 🙏 Благодарности

- **Next.js команде** за отличный фреймворк
- **Tailwind CSS** за utility-first подход
- **Prisma** за современный ORM
- **Сообществу** за вклад в развитие

---

**Bank App** - Ваш надежный финансовый помощник! 🚀💰

