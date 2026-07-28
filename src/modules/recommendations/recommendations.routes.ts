const { Router } = require("express");
const { fail, ok } = require("../../shared/api-response");
const { BudgetParseError } = require("./budget-parser");
const { createRecommendationSchema } = require("./recommendations.schemas");
const { getRecommendations } = require("./recommendations.service");

const recommendationsRouter = Router();

recommendationsRouter.post("/", async (req: any, res: any, next: any) => {
  try {
    const body = createRecommendationSchema.parse(req.body);
    const result = await getRecommendations(body.query);
    return ok(res, result);
  } catch (error) {
    if (error instanceof BudgetParseError) {
      return fail(res, 400, "BUDGET_NOT_FOUND", (error as Error).message);
    }
    return next(error);
  }
});

exports.recommendationsRouter = recommendationsRouter;
