const { z } = require("zod");

const createRecommendationSchema = z.object({
  query: z.string().trim().min(1, "متن درخواست را وارد کنید.")
});

exports.createRecommendationSchema = createRecommendationSchema;
