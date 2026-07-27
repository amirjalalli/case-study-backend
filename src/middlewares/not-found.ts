import type { RequestHandler } from "express";
import { fail } from "../shared/api-response.js";

export const notFound: RequestHandler = (_req, res) => {
  return fail(res, 404, "NOT_FOUND", "مسیر مورد نظر پیدا نشد.");
};
