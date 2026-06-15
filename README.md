# DockerGuide

Минимальный разномодульный и многомодульный проект для изучения Docker.

В репозитории четыре части:

- `web` - статический интерфейс на Nginx;
- `api` - backend на Python/FastAPI;
- `worker` - фоновый процесс на Node.js;
- `db` - PostgreSQL из готового Docker image.

Проект специально собран из разных технологий, чтобы Docker был не формальностью, а полезным инструментом: все модули запускаются одной командой без локальной установки Python, Node.js, PostgreSQL и Nginx.

## Быстрый старт

Нужны Docker и Docker Compose.

```bash
cp .env.example .env
docker compose up --build
```

Открыть:

- web: <http://localhost:8080>;
- API Swagger UI: <http://localhost:8000/docs>;
- healthcheck: <http://localhost:8000/health>.

Остановить:

```bash
docker compose down
```

Остановить и удалить данные PostgreSQL:

```bash
docker compose down -v
```

## Что происходит при запуске

`docker compose up --build` делает четыре вещи:

1. Собирает image для `api` из `services/api/Dockerfile`.
2. Собирает image для `web` из `services/web/Dockerfile`.
3. Собирает image для `worker` из `services/worker/Dockerfile`.
4. Запускает PostgreSQL из готового image `postgres:16-alpine`.

После этого Compose создает внутреннюю сеть. В этой сети контейнеры находят друг друга по имени сервиса:

- `api` подключается к базе по адресу `db:5432`;
- `worker` отправляет задачи в `http://api:8000`;
- `web` проксирует `/api` на `api`.

## Зачем здесь Docker

Этот пример показывает типичную проблему реального проекта: разные модули требуют разные инструменты и версии.

Без Docker разработчику нужно вручную поставить и настроить:

- Python и зависимости FastAPI;
- Node.js для worker;
- PostgreSQL;
- Nginx;
- переменные окружения и сетевые адреса между сервисами.

С Docker все это описано в коде:

- `Dockerfile` фиксирует окружение конкретного модуля;
- `docker-compose.yml` фиксирует запуск всего приложения;
- `.env.example` показывает нужные настройки;
- volume `db-data` сохраняет данные PostgreSQL между перезапусками.

## Структура

```text
.
├── docker-compose.yml
├── .env.example
├── docs/
│   ├── docker-explained.md
│   └── make-same-project.md
└── services/
    ├── api/
    │   ├── Dockerfile
    │   ├── app/main.py
    │   └── requirements.txt
    ├── web/
    │   ├── Dockerfile
    │   ├── nginx/default.conf
    │   └── src/
    └── worker/
        ├── Dockerfile
        ├── package.json
        └── src/worker.js
```

## Полезные команды

Проверить итоговый Compose-конфиг:

```bash
docker compose config
```

Пересобрать только API:

```bash
docker compose build api
```

Посмотреть логи worker:

```bash
docker compose logs -f worker
```

Зайти в контейнер API:

```bash
docker compose exec api sh
```

Выполнить SQL в PostgreSQL:

```bash
docker compose exec db psql -U guide -d docker_guide
```

## Документация

- [Как Docker используется в этом проекте](docs/docker-explained.md)
- [Как сделать такой же проект](docs/make-same-project.md)

