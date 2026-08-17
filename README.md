# Car Marketplace — Backend Case Study

REST API for a car marketplace case study built with Express, TypeScript, Prisma, and PostgreSQL.

The API provides vehicle data and supports the frontend application used for budget-based car recommendations.

## Features

* REST API architecture
* Vehicle listing endpoints
* Budget-based vehicle filtering and recommendations
* Request validation
* PostgreSQL persistence
* Prisma ORM
* Seeded vehicle data
* Error handling
* Automated API tests
* CORS configuration
* Vercel Serverless deployment support

## Tech Stack

* Node.js
* Express
* TypeScript
* Prisma
* PostgreSQL
* Jest / API Testing

## Frontend

The frontend application is available here:

https://github.com/amirjalalli/case-study-frontend

## Development

Run the backend in development mode:

```bash
npm run dev -w backend
```

Run tests:

```bash
npm run test -w backend
```

Push the Prisma schema to the database:

```bash
npm run db:push -w backend
```

Seed the database:

```bash
npm run db:seed -w backend
```

## Environment Variables

Create the required environment variables:

```text
PORT=4000
DATABASE_URL=
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

## Vercel Deployment

This backend is prepared to run on Vercel as a Serverless application.

Vercel entry point:

```text
api/index.ts
```

Express application structure:

```text
src/app.ts      Express app without app.listen
src/server.ts   Local execution with app.listen
api/index.ts    Exports the Express app for Vercel
```

Required production environment variables:

```text
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require
FRONTEND_URL=https://your-frontend-project.vercel.app
NODE_ENV=production
```

`FRONTEND_URL` is used for CORS configuration.

If multiple origins are required, they can be provided as a comma-separated list.

Docker is intended for local development only. Production should connect to a managed PostgreSQL database.

## Project Structure

```text
api/
  index.ts

src/
  app.ts
  server.ts
```

`src/app.ts` contains the Express application without starting the HTTP server.

`src/server.ts` is used for local development with `app.listen`.

`api/index.ts` exports the Express application for Vercel Serverless Functions.

## Author

Built by [Amir Jalali](https://github.com/amirjalalli)

* GitHub: https://github.com/amirjalalli
* LinkedIn: https://www.linkedin.com/in/amir-jalalli
