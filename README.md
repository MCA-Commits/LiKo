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

Posts support up to four images or videos (10 MB each) and 500 characters of text. Uploaded media is stored in the ignored `server/uploads` directory.

## Checks

```bash
npm run lint
npm run build
```
