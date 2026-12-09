# 🚀 Быстрый Старт - Paint By Numbers Application

## Требования

- Node.js 14+ и npm
- MongoDB (локально, Docker или MongoDB Atlas)

## 1️⃣ Вариант А: С MongoDB Atlas (Быстро и Просто)

### Шаг 1: MongoDB Atlas Setup
1. Перейдите на [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Создайте бесплатный аккаунт
3. Создайте кластер (выберите AWS + бесплатный tier)
4. Получите connection string вида `mongodb+srv://...`

### Шаг 2: Конфигурация Backend
```bash
cd backend
cp .env.example .env
```

Отредактируйте `backend/.env`:
```dotenv
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/paint-by-numbers?retryWrites=true&w=majority
JWT_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-here
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Шаг 3: Установка зависимостей
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### Шаг 4: Запуск приложения
```bash
# Terminal 1: Backend (порт 5000)
cd backend
node server.js

# Terminal 2: Frontend (порт 3000)
cd frontend
npm start
```

✅ Готово! Откройте http://localhost:3000

### Первый вход

В базе данных нет заранее созданных пользователей, поэтому войти сразу нельзя. При первом запуске откройте `http://localhost:3000/register`, создайте аккаунт и затем используйте указанные email и пароль для входа. Регистрация автоматически создаёт пользователя в MongoDB и авторизует его.

Команды запуска выполняются в каталогах отдельных приложений: backend — `cd backend` → `npm run dev`, frontend — `cd frontend` → `npm start`. В корне проекта команды `npm run start` нет, а для frontend команда `npm run dev` не настроена.

---

## 2️⃣ Вариант Б: С Docker MongoDB (Для локального развития)

### Требования
- [Docker Desktop](https://www.docker.com/products/docker-desktop) установлен

### Шаг 1: Запуск MongoDB через Docker
```bash
# Из корневой папки проекта
docker-compose up -d

# Проверка статуса
docker ps
```

Вы увидите контейнер `paint-mongodb` с данными на `localhost:27017`

### Шаг 2: Конфигурация Backend
```bash
cd backend
cp .env.example .env
```

Убедитесь что `backend/.env` содержит:
```dotenv
PORT=5000
MONGODB_URI=mongodb://localhost:27017/paint-by-numbers
JWT_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-here
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Шаг 3: Установка зависимостей
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### Шаг 4: Запуск приложения
```bash
# Terminal 1: Backend (порт 5000)
cd backend
node server.js

# Terminal 2: Frontend (порт 3000)
cd frontend
npm start
```

✅ Готово! Откройте http://localhost:3000

### Остановка MongoDB
```bash
docker-compose down
```

---

## 📝 API Endpoints для Тестирования

### Authentication
```bash
# Register
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}

# Login
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}
```

### Использование Token
Все защищенные endpoints требуют Authorization header:
```
Authorization: Bearer {YOUR_ACCESS_TOKEN}
```

---

## 🐛 Решение типичных проблем

### "MongoDB connection error"
- ✅ Если используете MongoDB Atlas - проверьте connection string и пароль
- ✅ Если используете Docker - убедитесь что контейнер запущен (`docker ps`)
- ✅ Если используете локальный MongoDB - убедитесь что сервис запущен

### "Cannot find module 'node_modules'"
```bash
# Пересоздайте node_modules
rm -r node_modules package-lock.json
npm install
```

### Port 3000 или 5000 уже занут
```bash
# Измените PORT в .env
PORT=5001

# Или убейте процесс на порту
# Linux/Mac:
lsof -i :5000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Windows PowerShell:
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process
```

---

## 📚 Дополнительная Информация

- [MongoDB Setup Guide](./MONGODB_SETUP.md) - Деtalь инструкции по MongoDB
- [API Documentation](./API.md) - Полная документация API
- [Architecture](./ARCHITECTURE.md) - Описание архитектуры приложения

---

## 🎯 Репортирование Ошибок

При возникновении проблем проверьте:
1. Установлены ли все зависимости (`npm install`)
2. Запущена ли база данных (MongoDB или Docker)
3. Правильна ли конфигурация в `.env`
4. Нет ли других процессов на портах 3000 и 5000
