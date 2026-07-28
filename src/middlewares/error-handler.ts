const { ZodError } = require("zod");
const { logger } = require("../lib/logger");
const { fail } = require("../shared/api-response");

const errorHandler = (error: unknown, _req: any, res: any, _next: any) => {
  if (error instanceof ZodError) {
    return fail(res, 400, "VALIDATION_ERROR", "داده‌های ورودی معتبر نیستند.", (error as typeof ZodError.prototype).flatten());
  }

  logger.error(error);
  return fail(res, 500, "INTERNAL_SERVER_ERROR", "خطای غیرمنتظره رخ داد.");
};

exports.errorHandler = errorHandler;
