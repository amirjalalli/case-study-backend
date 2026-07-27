import { fail } from "../shared/api-response.js";
export const notFound = (_req, res) => {
    return fail(res, 404, "NOT_FOUND", "مسیر مورد نظر پیدا نشد.");
};
