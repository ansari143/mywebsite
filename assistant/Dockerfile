# Nisha Global Learning Assistant service. Mount a persistent volume at /data.
FROM python:3.12-slim

WORKDIR /app
RUN pip install --no-cache-dir uv==0.13.7

COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY nisha_assistant ./nisha_assistant
COPY data ./data

ENV ASSISTANT_ENV=production \
    ASSISTANT_DB_PATH=/data/assistant.db \
    PATH="/app/.venv/bin:$PATH"
VOLUME ["/data"]
EXPOSE 8001

RUN useradd --create-home assistant && mkdir -p /data && chown assistant /data
USER assistant

CMD ["uvicorn", "nisha_assistant.main:app", "--host", "0.0.0.0", "--port", "8001", "--workers", "2"]
