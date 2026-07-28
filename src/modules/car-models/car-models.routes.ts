const { Router } = require("express");
const { prisma } = require("../../lib/prisma");
const { ok } = require("../../shared/api-response");

const carModelsRouter = Router();

carModelsRouter.get("/", async (_req: any, res: any, next: any) => {
  try {
    const models = await prisma.carModel.findMany({ orderBy: [{ brand: "asc" }, { name: "asc" }] });
    return ok(res, models);
  } catch (error) {
    return next(error);
  }
});

exports.carModelsRouter = carModelsRouter;
