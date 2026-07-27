import { Router } from "express";
import { fail, ok } from "../../shared/api-response.js";
import { BudgetParseError } from "./budget-parser.js";
import { createRecommendationSchema } from "./recommendations.schemas.js";
import { getRecommendations } from "./recommendations.service.js";
export const recommendationsRouter = Router();
recommendationsRouter.post("/", async (req, res, next) => {
    try {
        const body = createRecommendationSchema.parse(req.body);
        const result = await getRecommendations(body.query);
        return ok(res, result);
    }
    catch (error) {
        if (error instanceof BudgetParseError) {
            return fail(res, 400, "BUDGET_NOT_FOUND", error.message);
        }
        return next(error);
    }
});
