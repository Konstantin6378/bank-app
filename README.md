# 🏦 Bank App - Современное банковское приложение

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-red?style=for-the-badge&logo=nestjs)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-orange?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)

Полнофункциональное банковское приложение с современным веб-интерфейсом и мощным API. Проект демонстрирует лучшие практики разработки fullstack приложений с использованием Next.js 14, NestJS и TypeScript.

## ✨ Особенности

### 🎯 Основной функционал
- **Аутентификация и авторизация** с JWT токенами
- **Управление счетами** и транзакциями
- **Виртуальные карты** с возможностью создания и управления
- **AI-помощник** для финансовых советов
- **Уведомления в реальном времени** через WebSocket
- **Мультиязычность** (Русский/Английский)
- **Адаптивный дизайн** для всех устройств

### 🛠️ Технические особенности
- **Frontend**: Next.js 14 с App Router, TypeScript, Tailwind CSS
- **Backend**: NestJS с модульной архитектурой, Prisma ORM
- **База данных**: PostgreSQL с автоматическими миграциями
- **Аутентификация**: JWT с защищенными маршрутами
- **WebSocket**: Уведомления в реальном времени
- **Docker**: Готовая среда разработки

## 🚀 Быстрый старт

### Предварительные требования
- **Node.js** 18+ 
- **Docker** & **Docker Compose**
- **npm** или **yarn**

### Установка и запуск

1. **Клонирование репозитория**
```bash
git clone https://github.com/your-username/bank-app.git
cd bank-app
```

2. **Установка зависимостей**
```bash
npm install
```

3. **Запуск базы данных**
```bash
npm run docker:up
```

4. **Настройка базы данных**
```bash
npm run db:generate
npm run db:migrate
```

5. **Запуск в режиме разработки**
```bash
npm run dev
```

### 🌐 Доступные сервисы
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **PgAdmin**: http://localhost:5050 (admin@bank.com / admin)

## 🏗️ Архитектура проекта

### Frontend (Next.js + TypeScript)
```
frontend/
├── src/
│   ├── app/           # App Router страницы
│   ├── components/    # React компоненты
│   ├── hooks/         # Custom React hooks
│   ├── lib/           # Утилиты и API клиент
│   ├── locales/       # Мультиязычность
│   └── types/         # TypeScript типы
```

**Технологии**: Next.js 14, TypeScript, Tailwind CSS, shadcn/ui, Radix UI

### Backend (NestJS + TypeScript)
```
backend/
├── src/
│   ├── accounts/      # Управление счетами
│   ├── auth/          # Аутентификация
│   ├── cards/         # Виртуальные карты
│   ├── transactions/  # Транзакции
│   ├── users/         # Пользователи
│   ├── ai/            # AI-помощник
│   └── notifications/ # WebSocket уведомления
```

**Технологии**: NestJS, TypeScript, Prisma ORM, JWT, WebSocket

### База данных
- **СУБД**: PostgreSQL 15
- **ORM**: Prisma с автоматическими миграциями
- **Схема**: Нормализованная структура для банковских операций

## 📱 Скриншоты приложения

> *Скриншоты будут добавлены после первого релиза*

## 🔧 Доступные команды

### Основные команды
```bash
npm run dev          # Запуск в режиме разработки
npm run build        # Сборка для продакшена
npm run start        # Запуск в продакшен режиме
```

### Docker команды
```bash
npm run docker:up    # Запуск Docker контейнеров
npm run docker:down  # Остановка Docker контейнеров
npm run docker:build # Сборка Docker образов
```

### База данных
```bash
npm run db:migrate   # Применение миграций БД
npm run db:generate  # Генерация Prisma клиента
npm run db:studio    # Запуск Prisma Studio
```

## 🌟 Дорожная карта разработки

### ✅ Этап 1: MVP (Завершен)
- [x] Структура проекта и базовая архитектура
- [x] Система аутентификации
- [x] Управление пользователями
- [x] Базовые банковские операции
- [x] Адаптивный UI

### 🚧 Этап 2: Расширенный функционал (В разработке)
- [x] Виртуальные карты
- [x] AI-помощник
- [x] Уведомления в реальном времени
- [x] Мультиязычность
- [ ] Расширенная аналитика
- [ ] Экспорт данных

### 📋 Этап 3: Продвинутые возможности (Планируется)
- [ ] Мобильное приложение (React Native)
- [ ] Интеграция с внешними API
- [ ] Расширенная безопасность
- [ ] Тестирование и CI/CD

## 🤝 Вклад в проект

Мы приветствуем вклад в развитие проекта! Пожалуйста, ознакомьтесь с нашими [правилами для контрибьюторов](CONTRIBUTING.md).

### Как внести вклад
1. Форкните репозиторий
2. Создайте ветку для новой функции (`git checkout -b feature/amazing-feature`)
3. Зафиксируйте изменения (`git commit -m 'Add amazing feature'`)
4. Отправьте в ветку (`git push origin feature/amazing-feature`)
5. Откройте Pull Request

## 📄 Лицензия

Этот проект распространяется под лицензией MIT. См. файл [LICENSE](LICENSE) для получения дополнительной информации.

## 📞 Контакты

- **Автор**: [Ваше имя]
- **GitHub**: [@your-username](https://github.com/your-username)
- **Email**: your.email@example.com

## 🙏 Благодарности

- [Next.js](https://nextjs.org/) - React фреймворк
- [NestJS](https://nestjs.com/) - Node.js фреймворк
- [Prisma](https://www.prisma.io/) - ORM для Node.js
- [Tailwind CSS](https://tailwindcss.com/) - CSS фреймворк
- [shadcn/ui](https://ui.shadcn.com/) - UI компоненты

---

⭐ Если проект вам понравился, поставьте звездочку!

