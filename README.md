# Aarambh Backend

This repository contains the initial backend foundation for the Aarambh platform — an AI-powered personalized learning and career guidance platform for students.

## Tech Stack

- Node.js
- TypeScript
- Express.js

## Project Structure

```text
src/
  app.ts
  server.ts
  config/
    env.ts
```

## Prerequisites

- Node.js 18+
- npm

## Installation

1. Open the project folder.
2. Install dependencies:

```bash
npm install
```

3. Create a local environment file:

```bash
cp .env.example .env
```

## Run the backend

### Development mode

```bash
npm run dev
```

### Production build

```bash
npm run build
npm run start:prod
```

## Available endpoints

- `GET /` — API welcome message
- `GET /api/health` — health check endpoint

## Environment variables

The application reads values from `.env` and supports the following defaults:

```env
PORT=5000
NODE_ENV=development
APP_NAME=Aarambh Backend
```

## Notes

This is the backend foundation only. Authentication, database models, AI logic, career guidance, assessments, roadmaps, and frontend integration are intentionally not included yet.
