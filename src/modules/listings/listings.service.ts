import type { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import type { listListingsSchema } from "./listings.schemas.js";
import type { z } from "zod";

type ListingQuery = z.infer<typeof listListingsSchema>;

const listingInclude = {
  carModel: true
} satisfies Prisma.ListingInclude;

export async function getListings(query: ListingQuery) {
  const where: Prisma.ListingWhereInput = {
    isActive: true,
    ...((query.minPrice || query.maxPrice) ? { price: { ...(query.minPrice ? { gte: query.minPrice } : {}), ...(query.maxPrice ? { lte: query.maxPrice } : {}) } } : {}),
    ...(query.minYear ? { productionYear: { gte: query.minYear } } : {}),
    ...(query.maxMileage ? { mileage: { lte: query.maxMileage } } : {}),
    ...(query.city ? { city: query.city } : {}),
    ...(query.transmission ? { transmission: query.transmission } : {}),
    ...(query.bodyStatus ? { bodyStatus: query.bodyStatus } : {}),
    ...((query.brand || query.model) ? { carModel: { ...(query.brand ? { brand: query.brand } : {}), ...(query.model ? { name: query.model } : {}) } } : {})
  };

  const orderBy: Prisma.ListingOrderByWithRelationInput =
    query.sort === "price-asc"
      ? { price: "asc" }
      : query.sort === "price-desc"
        ? { price: "desc" }
        : query.sort === "mileage-asc"
          ? { mileage: "asc" }
          : query.sort === "year-desc"
            ? { productionYear: "desc" }
          : { publishedAt: "desc" };

  const [items, total] = await Promise.all([
    prisma.listing.findMany({
      where,
      include: listingInclude,
      orderBy,
      skip: (query.page - 1) * query.limit,
      take: query.limit
    }),
    prisma.listing.count({ where })
  ]);

  return {
    items: items.map(serializeListing),
    totalItems: total,
    page: query.page,
    limit: query.limit,
    hasMore: query.page * query.limit < total
  };
}

export async function getListingBySlug(slug: string) {
  const listing = await prisma.listing.findFirst({
    where: { slug, isActive: true },
    include: listingInclude
  });

  return listing ? serializeListing(listing) : null;
}

export async function getListingFilters() {
  const [brands, cities] = await Promise.all([
    prisma.carModel.findMany({ select: { brand: true }, distinct: ["brand"], orderBy: { brand: "asc" } }),
    prisma.listing.findMany({ select: { city: true }, distinct: ["city"], orderBy: { city: "asc" } })
  ]);

  return {
    brands: brands.map((item) => item.brand),
    cities: cities.map((item) => item.city)
  };
}

function serializeListing<T extends Prisma.ListingGetPayload<{ include: typeof listingInclude }>>(listing: T) {
  return {
    ...listing,
    price: listing.price.toString()
  };
}
