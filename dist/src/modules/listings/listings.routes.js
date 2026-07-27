import { Router } from "express";
import { ok, fail } from "../../shared/api-response.js";
import { getListingBySlug, getListingFilters, getListings } from "./listings.service.js";
import { listListingsSchema } from "./listings.schemas.js";
export const listingsRouter = Router();
listingsRouter.get("/", async (req, res, next) => {
    try {
        const query = listListingsSchema.parse(req.query);
        const result = await getListings(query);
        return ok(res, result.items, {
            page: result.page,
            limit: result.limit,
            totalItems: result.totalItems,
            hasMore: result.hasMore
        });
    }
    catch (error) {
        return next(error);
    }
});
listingsRouter.get("/filters", async (_req, res, next) => {
    try {
        return ok(res, await getListingFilters());
    }
    catch (error) {
        return next(error);
    }
});
listingsRouter.get("/:slug", async (req, res, next) => {
    try {
        const listing = await getListingBySlug(req.params.slug);
        if (!listing)
            return fail(res, 404, "LISTING_NOT_FOUND", "آگهی مورد نظر پیدا نشد.");
        return ok(res, listing);
    }
    catch (error) {
        return next(error);
    }
});
