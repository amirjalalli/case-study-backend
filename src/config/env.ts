const dotenv = require("dotenv");
const { z } = require("zod");

dotenv.config();

const envSchema = z.object({
  DATABASE_URL: z.string().min(1).optional(),
  PORT: z.coerce.number().default(4000),
  FRONTEND_URL: z.string().min(1).default("http://localhost:3000"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development")
});

const parsedEnv = envSchema.parse(process.env);

const frontendOrigins = parsedEnv.FRONTEND_URL.split(",")
  .map((origin: string) => origin.trim())
  .filter(Boolean);

const hasLocalhostOrigin = frontendOrigins.some((origin: string) => {
  try {
    const { hostname } = new URL(origin);
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
  } catch {
    return false;
  }
});

if (parsedEnv.NODE_ENV === "production" && !parsedEnv.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set for production deployments.");
}

if (parsedEnv.NODE_ENV === "production" && !process.env.FRONTEND_URL) {
  throw new Error("FRONTEND_URL must be set for production deployments.");
}

if (parsedEnv.NODE_ENV === "production" && hasLocalhostOrigin) {
  throw new Error("Local frontend origins are not allowed in production deployments.");
}

const env = {
  ...parsedEnv,
  FRONTEND_ORIGINS: frontendOrigins
};

exports.env = env;
