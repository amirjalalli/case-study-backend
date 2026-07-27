import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/error-handler.js";
import { notFound } from "./middlewares/not-found.js";
import { carModelsRouter } from "./modules/car-models/car-models.routes.js";
import { healthRouter } from "./modules/health/health.routes.js";
import { listingsRouter } from "./modules/listings/listings.routes.js";
import { recommendationsRouter } from "./modules/recommendations/recommendations.routes.js";
const app = express();
app.use(helmet());
app.use(cors({
    origin(origin, callback) {
        if (!origin || env.FRONTEND_ORIGINS.includes(origin)) {
            callback(null, true);
            return;
        }
        callback(new Error("Not allowed by CORS"));
    },
}));
app.use(express.json());
app.use("/api/v1/health", healthRouter);
app.use("/api/v1/listings", listingsRouter);
app.use("/api/v1/car-models", carModelsRouter);
app.use("/api/v1/recommendations", recommendationsRouter);
app.use(notFound);
app.use(errorHandler);
export default app;
