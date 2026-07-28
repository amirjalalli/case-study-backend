const { Router } = require("express");
const { ok } = require("../../shared/api-response");

const healthRouter = Router();

healthRouter.get("/", (_req: any, res: any) => {
  return ok(res, { status: "ok" }, { service: "car-budget-api" });
});

exports.healthRouter = healthRouter;
