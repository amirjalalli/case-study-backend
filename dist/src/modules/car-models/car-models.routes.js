import { Router } from "express";
import { prisma } from "../../lib/prisma.js";
import { ok } from "../../shared/api-response.js";
export const carModelsRouter = Router();
carModelsRouter.get("/", async (_req, res, next) => {
    try {
        const models = await prisma.carModel.findMany({ orderBy: [{ brand: "asc" }, { name: "asc" }] });
        return ok(res, models);
    }
    catch (error) {
        return next(error);
    }
});
