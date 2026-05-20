# Микросервисы Nest.js + RabbitMQ + Telegram

## Архитектура
- **Producer** – REST API для отправки сообщений в RabbitMQ.
- **Consumer** – получает сообщения, отправляет уведомления в Telegram.

## Запуск
```bash
docker-compose up --build
```

## API Producer
POST /messages – отправить сообщение.
Подробнее в Swagger: http://localhost:3000/api

##Переменные окружения
Скопируйте .env.example в .env.producer и .env.consumer и заполните значения.

### 6. Создайте два пустых файла для переменных окружения (пока можно пустые)
```bash
touch .env.producer .env.consumer
```