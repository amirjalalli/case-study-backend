# Backend

Express + TypeScript + Prisma API برای آگهی‌های نمایشی خودرو.

```bash
npm run dev -w backend
npm run test -w backend
npm run db:push -w backend
npm run db:seed -w backend
```

Environment:

```text
PORT=4000
DATABASE_URL=
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

## Vercel

این Backend برای Vercel به شکل Serverless آماده شده است.

ورودی Vercel:

```text
api/index.ts
```

ساختار اجرای Express:

```text
src/app.ts      Express app بدون app.listen
src/server.ts   اجرای local با app.listen
api/index.ts    export app برای Vercel
```

Environment Variables لازم در Production:

```text
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require
FRONTEND_URL=https://your-frontend-project.vercel.app
NODE_ENV=production
```

`FRONTEND_URL` برای CORS استفاده می‌شود و اگر چند origin لازم باشد می‌تواند comma-separated باشد. Docker فقط برای توسعه local است و Production باید به PostgreSQL مدیریت‌شده وصل شود.
