import dotenv from "dotenv";
import { z } from "zod";
dotenv.config();
const envSchema = z.object({
    DATABASE_URL: z.string().min(1),
    PORT: z.coerce.number().default(4000),
    FRONTEND_URL: z.string().min(1).default("http://localhost:3000"),
    NODE_ENV: z.enum(["development", "test", "production"]).default("development")
});
const parsedEnv = envSchema.parse(process.env);
if (parsedEnv.NODE_ENV === "production" && !process.env.FRONTEND_URL) {
    throw new Error("FRONTEND_URL must be set for production deployments.");
}
export const env = {
    ...parsedEnv,
    FRONTEND_ORIGINS: parsedEnv.FRONTEND_URL.split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
};
