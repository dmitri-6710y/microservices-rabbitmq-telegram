- **Producer** – REST API для отправки сообщений в RabbitMQ.
- **Consumer** – получает сообщения, отправляет уведомления в Telegram.

POST /messages – отправить сообщение.
Swagger UI: http://localhost:3000/api
RabbitMQ UI: http://localhost:15672/

##Окружение
Скопируйте .env.producer.example в .env.producer и .env.consumer.example в .env.consumer и заполните значения.

## Запуск
```bash
docker compose up --build
```