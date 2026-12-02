# SOC Alert Triage Board

A containerized three-tier web application for managing and tracking security alerts. Built as a hands-on project focused on Docker, container orchestration, networking, persistence, and DevOps practices.

## Architecture

The application consists of three services:

- **Frontend:** HTML, CSS, JavaScript, and Nginx.
- **Backend:** Python Flask application served using Gunicorn.
- **Database:** PostgreSQL 16.

Docker Compose orchestrates the services on a dedicated bridge network.

## Technology Stack

- Docker and Docker Compose
- Python and Flask
- Gunicorn
- PostgreSQL
- Nginx
- HTML, CSS, JavaScript
- Ubuntu Linux

## Features

- View security alerts.
- Create new alerts.
- Update alert statuses.
- Delete alerts.
- View alert statistics.
- Persistent PostgreSQL storage.
- Container health checks.
- Container restart policies.

## Run Locally

Clone the repository and enter the project directory.

Create your environment file:

```bash
cp .env.example .env
```

Edit `.env` and configure your database credentials.

Build and start the application:

```bash
docker compose up -d --build
```

Check service status:

```bash
docker compose ps
```

Open the application:

```text
http://localhost:8080
```

## Project Structure

```text
soc-alert-triage/
├── backend/
│   ├── app/
│   ├── Dockerfile
│   └── requirements.txt
├── database/
│   └── init.sql
├── frontend/
│   ├── css/
│   ├── js/
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
├── .env.example
└── README.md
```

## Database Persistence

PostgreSQL uses a Docker named volume to persist database data independently of the database container lifecycle.

Database initialization is handled through `database/init.sql`.

## Current Project Focus

This project is being developed incrementally to demonstrate practical DevOps workflows, including:

- Containerization
- Multi-container orchestration
- Container health monitoring
- Persistent storage and backups
- Git and GitHub
- CI/CD automation
- Container image publishing
- Cloud deployment
