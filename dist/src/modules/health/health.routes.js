import { Router } from "express";
import { ok } from "../../shared/api-response.js";
export const healthRouter = Router();
healthRouter.get("/", (_req, res) => {
    return ok(res, { status: "ok" }, { service: "car-budget-api" });
});
