import { z } from "zod";
export const createRecommendationSchema = z.object({
    query: z.string().trim().min(1, "متن درخواست را وارد کنید.")
});
