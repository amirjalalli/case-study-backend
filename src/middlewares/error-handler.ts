import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { logger } from "../lib/logger.js";
import { fail } from "../shared/api-response.js";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    return fail(res, 400, "VALIDATION_ERROR", "داده‌های ورودی معتبر نیستند.", error.flatten());
  }

  logger.error(error);
  return fail(res, 500, "INTERNAL_SERVER_ERROR", "خطای غیرمنتظره رخ داد.");
};
