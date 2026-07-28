const { fail } = require("../shared/api-response");

const notFound = (_req: any, res: any) => {
  return fail(res, 404, "NOT_FOUND", "مسیر مورد نظر پیدا نشد.");
};

exports.notFound = notFound;
