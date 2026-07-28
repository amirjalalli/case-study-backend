const { z } = require("zod");

const listListingsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(20).default(20),
  minPrice: z.coerce.bigint().optional(),
  maxPrice: z.coerce.bigint().optional(),
  brand: z.string().trim().optional(),
  model: z.string().trim().optional(),
  city: z.string().trim().optional(),
  transmission: z.enum(["MANUAL", "AUTOMATIC"]).optional(),
  bodyStatus: z.enum(["CLEAN", "MINOR_PAINT", "PAINTED", "ACCIDENTED"]).optional(),
  minYear: z.coerce.number().int().min(1300).optional(),
  maxMileage: z.coerce.number().int().min(0).optional(),
  sort: z.enum(["newest", "price-asc", "price-desc", "mileage-asc", "year-desc"]).default("newest")
});

exports.listListingsSchema = listListingsSchema;
