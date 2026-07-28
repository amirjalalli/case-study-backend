const { Router } = require("express");
const { ok, fail } = require("../../shared/api-response");
const { getListingBySlug, getListingFilters, getListings } = require("./listings.service");
const { listListingsSchema } = require("./listings.schemas");

const listingsRouter = Router();

listingsRouter.get("/", async (req: any, res: any, next: any) => {
  try {
    const query = listListingsSchema.parse(req.query);
    const result = await getListings(query);
    return ok(res, result.items, {
      page: result.page,
      limit: result.limit,
      totalItems: result.totalItems,
      hasMore: result.hasMore
    });
  } catch (error) {
    return next(error);
  }
});

listingsRouter.get("/filters", async (_req: any, res: any, next: any) => {
  try {
    return ok(res, await getListingFilters());
  } catch (error) {
    return next(error);
  }
});

listingsRouter.get("/:slug", async (req: any, res: any, next: any) => {
  try {
    const listing = await getListingBySlug(req.params.slug);
    if (!listing) return fail(res, 404, "LISTING_NOT_FOUND", "آگهی مورد نظر پیدا نشد.");
    return ok(res, listing);
  } catch (error) {
    return next(error);
  }
});

exports.listingsRouter = listingsRouter;
