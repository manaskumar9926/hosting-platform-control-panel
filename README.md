# Hosting Platform Control Panel

A full-stack MERN deployment orchestration dashboard built with React, Node.js, BullMQ, Redis, MongoDB, and Docker.

This project simulates how modern hosting platforms automate container deployments and infrastructure workflows using background workers and queue processing.

Live Portfolio: [ermanas.in]  (https://www.ermanas.in)

---

# Features

* Deploy Docker containers dynamically
* Background job processing using BullMQ + Redis
* Real-time deployment logs
* Live deployment status updates
* Container lifecycle management
* Retry failed deployments
* Delete containers with confirmation modal
* Modern DevOps-inspired dashboard UI
* Docker daemon health checks
* Reusable backend architecture with centralized error handling

---

# Tech Stack

## Frontend

* React + Vite
* Tailwind CSS
* Axios
* React Hooks

## Backend

* Node.js
* Express.js
* MongoDB + Mongoose
* BullMQ
* Redis
* Docker CLI Integration

---

# Project Architecture

```bash
Frontend (React Dashboard)
        ↓
Express REST API
        ↓
MongoDB (Store deployments & logs)
        ↓
BullMQ Queue (Redis)
        ↓
Background Worker
        ↓
Docker Engine + AWS Lambda Simulation
```

---

# How The Flow Works

1. User submits a deployment request from the dashboard
2. Backend creates a deployment record with `PENDING` status
3. Deployment job gets pushed into BullMQ queue
4. Worker processes the job asynchronously
5. Docker image is pulled using real Docker commands
6. Container gets created and started
7. AWS Lambda simulation is triggered
8. Logs are streamed into MongoDB
9. Frontend polls deployment status every few seconds
10. UI updates automatically without refresh

---

# Docker Workflow

The backend executes real Docker commands using Node.js `child_process.exec`.

Example commands:

```bash
docker pull nginx:alpine

docker run -d --name my-app nginx:alpine
```

The worker also:

* checks Docker daemon health
* removes conflicting containers
* handles rollback cleanup on failures

---

# Local Setup

## 1. Clone Project

```bash
git clone <repo-url>
```

---

# Backend Setup

```bash
cd backend
npm install
```

Create `.env`

```env
PORT=5000

MONGODB_URI=mongodb://localhost:27017/hosting-panel

REDIS_HOST=localhost
REDIS_PORT=6379

FRONTEND_URL=http://localhost:5173

NODE_ENV=development
```

Run backend:

```bash
npm run dev
```

---

# Frontend Setup

```bash
cd frontend
npm install
```

Create `.env`

```env
VITE_API_URL=http://localhost:5000/api
```

Run frontend:

```bash
npm run dev
```

---

# Required Services

## Redis

Run Redis container:

```bash
docker run -d --name redis-local -p 6379:6379 redis:alpine
```

---

## MongoDB

Run MongoDB container:

```bash
docker run -d --name mongo-local -p 27017:27017 mongo:latest
```

---

## Docker Desktop

Make sure Docker Desktop is running before deploying containers.

Verify:

```bash
docker info
```

---

# Challenges Faced During Development

* Managing long-running deployment tasks without blocking API requests
* Fixing React UI crashes during live polling updates
* Handling malformed Docker image inputs
* Solving duplicate deployment retry issues
* Managing Docker container naming conflicts
* Synchronizing Docker container states with database records
* Preventing duplicate delete/retry actions from frontend clicks
* Handling Docker daemon connectivity issues gracefully

---

# Future Improvements

* WebSocket based real-time logs
* AWS ECS integration
* Kubernetes deployment support
* Multi-server orchestration
* Authentication & RBAC
* Deployment metrics dashboard

---

# About Me

I enjoy building scalable full-stack applications and infrastructure-focused systems with clean architecture and modern UI/UX practices.

Portfolio: [ermanas.in](https://www.ermanas.in)

---

# Author

Built by Manas Kumar as part of a full-stack infrastructure automation assignment focused on Docker orchestration, background queues, and deployment lifecycle management.
