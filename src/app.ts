const cors = require("cors");
const express = require("express");
const helmet = require("helmet");
const { env } = require("./config/env");
const { errorHandler } = require("./middlewares/error-handler");
const { notFound } = require("./middlewares/not-found");
const { carModelsRouter } = require("./modules/car-models/car-models.routes");
const { healthRouter } = require("./modules/health/health.routes");
const { listingsRouter } = require("./modules/listings/listings.routes");
const { recommendationsRouter } = require("./modules/recommendations/recommendations.routes");

const app = express();

app.use(helmet());
app.use(
  cors({
    origin(origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) {
      if (!origin || env.FRONTEND_ORIGINS.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Not allowed by CORS"));
    },
  }),
);
app.use(express.json());

app.use("/api/v1/health", healthRouter);
app.use("/api/v1/listings", listingsRouter);
app.use("/api/v1/car-models", carModelsRouter);
app.use("/api/v1/recommendations", recommendationsRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
