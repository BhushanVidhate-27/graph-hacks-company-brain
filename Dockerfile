# Build the maintained React frontend and serve it with FastAPI.
FROM node:22-bookworm-slim AS frontend
WORKDIR /build
COPY helio-front/package.json helio-front/package-lock.json ./
RUN npm ci
COPY helio-front/ ./
RUN npm run build

FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 PIP_NO_CACHE_DIR=1
WORKDIR /srv
COPY requirements.txt ./
RUN pip install -r requirements.txt
RUN useradd --create-home --uid 10001 helio && mkdir -p /srv/data /srv/state /srv/object-storage && chown -R helio:helio /srv
COPY --chown=helio:helio app/ ./app/
COPY --chown=helio:helio mock/ ./mock/
COPY --chown=helio:helio scripts/ ./scripts/
COPY --from=frontend --chown=helio:helio /build/.output/public ./site/
ENV HELIO_SITE_DIR=/srv/site HELIO_DB_PATH=/srv/state/helio.db HELIO_OBJECT_STORAGE_DIR=/srv/object-storage
USER helio
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8080/ready', timeout=4)"
CMD ["uvicorn", "app.serve:app", "--host", "0.0.0.0", "--port", "8080", "--timeout-keep-alive", "120"]
