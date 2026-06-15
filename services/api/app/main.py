import os
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Annotated

import psycopg
from fastapi import FastAPI, HTTPException, Path
from pydantic import BaseModel, Field
from psycopg.rows import dict_row


DATABASE_URL = os.environ["DATABASE_URL"]


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    source: str = Field(default="api", min_length=1, max_length=40)


class Task(BaseModel):
    id: int
    title: str
    source: str
    done: bool
    created_at: datetime


def get_connection():
    return psycopg.connect(DATABASE_URL, row_factory=dict_row)


def init_database() -> None:
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS tasks (
                id SERIAL PRIMARY KEY,
                title TEXT NOT NULL,
                source TEXT NOT NULL DEFAULT 'api',
                done BOOLEAN NOT NULL DEFAULT FALSE,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
            """
        )


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_database()
    yield


app = FastAPI(title="Docker Guide API", version="1.0.0", lifespan=lifespan)


@app.get("/health")
def health():
    return {"status": "ok", "time": datetime.now(timezone.utc)}


@app.get("/api/tasks", response_model=list[Task])
def list_tasks():
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT id, title, source, done, created_at FROM tasks ORDER BY id DESC LIMIT 20"
        ).fetchall()
    return rows


@app.post("/api/tasks", response_model=Task, status_code=201)
def create_task(payload: TaskCreate):
    with get_connection() as conn:
        row = conn.execute(
            """
            INSERT INTO tasks (title, source)
            VALUES (%s, %s)
            RETURNING id, title, source, done, created_at
            """,
            (payload.title, payload.source),
        ).fetchone()
    return row


@app.patch("/api/tasks/{task_id}/toggle", response_model=Task)
def toggle_task(task_id: Annotated[int, Path(gt=0)]):
    with get_connection() as conn:
        row = conn.execute(
            """
            UPDATE tasks
            SET done = NOT done
            WHERE id = %s
            RETURNING id, title, source, done, created_at
            """,
            (task_id,),
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Task not found")
    return row

