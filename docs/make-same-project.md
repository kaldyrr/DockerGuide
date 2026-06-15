# Как сделать такой же проект

Ниже короткий рецепт, по которому можно собрать похожий многомодульный проект с Docker.

## 1. Создать структуру

```text
my-project/
  docker-compose.yml
  .env.example
  services/
    web/
      Dockerfile
      src/
    api/
      Dockerfile
      app/
      requirements.txt
    worker/
      Dockerfile
      package.json
      src/
```

## 2. Описать каждый модуль отдельно

Для каждого сервиса нужен свой `Dockerfile`.

API-модуль:

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app ./app
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Worker-модуль:

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
CMD ["node", "src/worker.js"]
```

Web-модуль:

```dockerfile
FROM nginx:1.27-alpine
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY src /usr/share/nginx/html
```

## 3. Связать сервисы через Compose

Минимальная идея:

```yaml
services:
  db:
    image: postgres:16-alpine

  api:
    build: ./services/api
    depends_on:
      - db

  web:
    build: ./services/web
    depends_on:
      - api

  worker:
    build: ./services/worker
    depends_on:
      - api
```

В реальном проекте добавьте:

- `environment`, чтобы передать настройки;
- `ports`, чтобы открыть нужные сервисы наружу;
- `volumes`, чтобы сохранять данные;
- `healthcheck`, чтобы сервисы стартовали после готовности зависимостей.

## 4. Проверить запуск

```bash
docker compose up --build
```

После запуска:

- web: `http://localhost:8080`;
- API docs: `http://localhost:8000/docs`;
- healthcheck: `http://localhost:8000/health`.

## 5. Развивать проект

Типичный следующий шаг:

- добавить миграции БД;
- добавить тесты для `api`;
- добавить dev-режим с bind mount;
- вынести секреты в `.env`;
- настроить CI, который выполняет `docker compose config` и сборку образов.

