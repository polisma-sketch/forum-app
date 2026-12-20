# Форум с онлайн-чатом

React-приложение с разделами, темами, чатом в реальном времени и системой лайков.

## Стек

- **Vite + React** — фронтенд
- **localStorage** — бэкенд (работает без сервера)
- **GitHub Pages** — хостинг

## Быстрый старт

### 1. Установка зависимостей

```bash
npm install
```

### 2. Запуск разработки

```bash
npm run dev
```

Откройте http://localhost:5173/forum-app/

### 3. Деплой на GitHub Pages

```bash
# Замените YOUR_USERNAME на ваш GitHub username в package.json

npm run deploy
```

## Функции

- **Аутентификация** — регистрация и вход по email (localStorage)
- **Разделы форума** — создание и просмотр
- **Темы** — создание тем в разделах
- **Чат** — сообщения в реальном времени (localStorage + events)
- **Лайки** — на каждое сообщение

## Демо-данные

При первом запуске создайте аккаунт через форму регистрации. Все данные хранятся в браузере.

## Структура

```
src/
├── store.js             # Демо-бэкенд (localStorage)
├── contexts/
│   └── AuthContext.jsx  # Аутентификация
├── components/
│   ├── Login.jsx        # Вход/регистрация
│   ├── Forum.jsx        # Основной интерфейс
│   ├── Topic.jsx        # Элемент темы
│   └── *.css            # Стили
├── App.jsx
└── App.css
```

## Миграция на Firebase

Для продакшена замените `src/store.js` на Firebase Realtime Database:
1. Создайте проект на https://console.firebase.google.com/
2. Включите Authentication и Realtime Database
3. Обновите `src/store.js` и `src/contexts/AuthContext.jsx`

См. `src/firebase.js` (удалён) в архиве для примера.
# Site updated
