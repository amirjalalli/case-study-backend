const { prisma } = require("../../lib/prisma");

type ListingQuery = {
  page: number;
  limit: number;
  minPrice?: bigint;
  maxPrice?: bigint;
  brand?: string;
  model?: string;
  city?: string;
  transmission?: "MANUAL" | "AUTOMATIC";
  bodyStatus?: "CLEAN" | "MINOR_PAINT" | "PAINTED" | "ACCIDENTED";
  minYear?: number;
  maxMileage?: number;
  sort: "newest" | "price-asc" | "price-desc" | "mileage-asc" | "year-desc";
};

const listingInclude = {
  carModel: true
};

async function getListings(query: ListingQuery) {
  const where: any = {
    isActive: true,
    ...((query.minPrice || query.maxPrice) ? { price: { ...(query.minPrice ? { gte: query.minPrice } : {}), ...(query.maxPrice ? { lte: query.maxPrice } : {}) } } : {}),
    ...(query.minYear ? { productionYear: { gte: query.minYear } } : {}),
    ...(query.maxMileage ? { mileage: { lte: query.maxMileage } } : {}),
    ...(query.city ? { city: query.city } : {}),
    ...(query.transmission ? { transmission: query.transmission } : {}),
    ...(query.bodyStatus ? { bodyStatus: query.bodyStatus } : {}),
    ...((query.brand || query.model) ? { carModel: { ...(query.brand ? { brand: query.brand } : {}), ...(query.model ? { name: query.model } : {}) } } : {})
  };

  const orderBy: any =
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

async function getListingBySlug(slug: string) {
  const listing = await prisma.listing.findFirst({
    where: { slug, isActive: true },
    include: listingInclude
  });

  return listing ? serializeListing(listing) : null;
}

async function getListingFilters() {
  const [brands, cities] = await Promise.all([
    prisma.carModel.findMany({ select: { brand: true }, distinct: ["brand"], orderBy: { brand: "asc" } }),
    prisma.listing.findMany({ select: { city: true }, distinct: ["city"], orderBy: { city: "asc" } })
  ]);

  return {
    brands: brands.map((item: any) => item.brand),
    cities: cities.map((item: any) => item.city)
  };
}

function serializeListing<T extends { price: bigint }>(listing: T) {
  return {
    ...listing,
    price: listing.price.toString()
  };
}

exports.getListings = getListings;
exports.getListingBySlug = getListingBySlug;
exports.getListingFilters = getListingFilters;
