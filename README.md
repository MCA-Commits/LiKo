# LiKo

LiKo is a campus community app built with React, Express, and MongoDB.

## Requirements

- Node.js 20.19+ or 22.12+
- MongoDB running locally or a MongoDB connection URI

## Setup

Install the frontend and backend dependencies:

```bash
npm install
npm --prefix server install
```

Create the backend environment file:

```bash
cp server/.env.example server/.env
```

Set `MONGODB_URI` to your MongoDB URI and replace `JWT_SECRET` with a private random string of at least 32 characters. The default URI uses a local database named `liko`.

## Run

Start MongoDB, then run the API and frontend in separate terminals from the project root:

```bash
npm run dev:server
```

```bash
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`. The Vite development server forwards `/api` calls to `http://localhost:5000`.

Check the API and database connection at `http://localhost:5000/api/health`. A connected response is `{"status":"ok","database":true}`.

## Run with Docker

Install Docker Desktop (or Docker Engine with the Compose plugin), then start the complete app from the project root:

```bash
docker compose up --build
```

Open `http://localhost:8080`. The web container serves the frontend and forwards `/api` requests to the API container; MongoDB runs in its own container and keeps data in the `mongo_data` volume. The API health endpoint is available at `http://localhost:8080/api/health`.

To stop the containers, press `Ctrl+C`; to stop them in the background use `docker compose down`. Database data is kept when the containers stop. To remove it too, use `docker compose down --volumes`.

For local development, you can set `JWT_SECRET` and `WEB_PORT` in your shell before running Compose. The included JWT secret is only for local development and must be replaced with a private random value of at least 32 characters before deployment.

## Checks

```bash
npm run lint
npm run build
```
