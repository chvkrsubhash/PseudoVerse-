# Stage 1: Build Vite React Frontend
FROM node:22-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Standalone Python Flask + Gunicorn Server
FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY backend/ ./backend/
COPY --from=frontend-build /app/frontend/dist ./frontend/dist

ENV PORT=5000
EXPOSE 5000
WORKDIR /app/backend
CMD ["gunicorn", "app:app", "--bind", "0.0.0.0:5000"]

