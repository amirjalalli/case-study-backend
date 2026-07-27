import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockListings, mockCarModels } = vi.hoisted(() => {
  const carModels = Array.from({ length: 12 }, (_, index) => ({
    id: `model-${index + 1}`,
    brand: ["ایران‌خودرو", "کرمان موتور", "مدیران خودرو", "تویوتا"][index % 4],
    name: `مدل ${index + 1}`,
    slug: `model-${index + 1}`,
    category: "سدان",
    transmissionOptions: ["MANUAL", "AUTOMATIC"],
    fuelType: "GASOLINE",
    maintenanceScore: 7,
    resaleScore: 7,
    reliabilityScore: 7,
    comfortScore: 7,
    performanceScore: 7,
    partsAvailabilityScore: 7,
    advantages: ["مزیت نمایشی"],
    disadvantages: ["عیب نمایشی"],
    createdAt: new Date(),
    updatedAt: new Date()
  }));

  const listings = Array.from({ length: 100 }, (_, index) => {
    const carModel = carModels[index % carModels.length];
    return {
      id: `listing-${index + 1}`,
      title: `${carModel.name} آگهی ${index + 1}`,
      slug: `listing-${index + 1}`,
      carModelId: carModel.id,
      carModel,
      productionYear: 1395 + (index % 10),
      price: BigInt(500_000_000 + index * 10_000_000),
      mileage: 10_000 + index * 1000,
      city: index % 2 === 0 ? "تهران" : "اصفهان",
      district: "مرکز",
      transmission: index % 2 === 0 ? "AUTOMATIC" : "MANUAL",
      fuelType: "GASOLINE",
      bodyStatus: index % 2 === 0 ? "CLEAN" : "PAINTED",
      sellerType: "PERSONAL",
      description: "داده نمایشی",
      imageUrl: "https://example.com/car.jpg",
      isActive: true,
      publishedAt: new Date(Date.now() - index * 1000),
      createdAt: new Date(),
      updatedAt: new Date()
    };
  });

  return { mockListings: listings, mockCarModels: carModels };
});

vi.mock("../src/lib/prisma.js", () => {
  function applyWhere(items: typeof mockListings, where: any) {
    return items.filter((item) => {
      if (where.isActive !== undefined && item.isActive !== where.isActive) return false;
      if (where.price?.gte !== undefined && item.price < where.price.gte) return false;
      if (where.price?.lte !== undefined && item.price > where.price.lte) return false;
      if (where.productionYear?.gte !== undefined && item.productionYear < where.productionYear.gte) return false;
      if (where.mileage?.lte !== undefined && item.mileage > where.mileage.lte) return false;
      if (where.city && item.city !== where.city) return false;
      if (where.transmission && item.transmission !== where.transmission) return false;
      if (where.bodyStatus && item.bodyStatus !== where.bodyStatus) return false;
      if (where.carModel?.brand && item.carModel.brand !== where.carModel.brand) return false;
      if (where.carModel?.name && item.carModel.name !== where.carModel.name) return false;
      return true;
    });
  }

  function applyOrder(items: typeof mockListings, orderBy: any) {
    const [[key, direction]] = Object.entries(orderBy ?? { publishedAt: "desc" });
    return [...items].sort((a: any, b: any) => {
      const left = a[key];
      const right = b[key];
      if (left === right) return 0;
      const result = left > right ? 1 : -1;
      return direction === "asc" ? result : -result;
    });
  }

  return {
    prisma: {
      listing: {
        findMany: vi.fn(({ where = {}, orderBy, skip = 0, take = 20 } = {}) =>
          Promise.resolve(applyOrder(applyWhere(mockListings, where), orderBy).slice(skip, skip + take))
        ),
        count: vi.fn(({ where = {} } = {}) => Promise.resolve(applyWhere(mockListings, where).length)),
        findFirst: vi.fn(({ where = {} } = {}) => Promise.resolve(mockListings.find((item) => item.slug === where.slug && item.isActive === where.isActive) ?? null))
      },
      carModel: {
        findMany: vi.fn(() => Promise.resolve(mockCarModels)),
        count: vi.fn(() => Promise.resolve(mockCarModels.length))
      }
    }
  };
});

import app from "../src/app.js";

describe("API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("health باید Status 200 بدهد", async () => {
    const response = await request(app).get("/api/v1/health");
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("listings بدون Query حداکثر 20 رکورد بدهد", async () => {
    const response = await request(app).get("/api/v1/listings");
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(20);
  });

  it("meta.totalItems بعد از Seed برابر 100 باشد", async () => {
    const response = await request(app).get("/api/v1/listings");
    expect(response.body.meta.totalItems).toBe(100);
  });

  it("page=2&limit=20 صفحه دوم را بدهد", async () => {
    const response = await request(app).get("/api/v1/listings?page=2&limit=20");
    expect(response.status).toBe(200);
    expect(response.body.meta.page).toBe(2);
    expect(response.body.data).toHaveLength(20);
    expect(response.body.data[0].id).not.toBe(mockListings[0].id);
  });

  it("limit=-5 خطای 400 بدهد", async () => {
    const response = await request(app).get("/api/v1/listings?limit=-5");
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("page=text خطای 400 بدهد", async () => {
    const response = await request(app).get("/api/v1/listings?page=text");
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("maxPrice آگهی‌های گران‌تر را حذف کند", async () => {
    const response = await request(app).get("/api/v1/listings?maxPrice=550000000");
    expect(response.status).toBe(200);
    expect(response.body.data.every((item: any) => BigInt(item.price) <= 550_000_000n)).toBe(true);
  });

  it("مسیر ناموجود خطای استاندارد 404 بدهد", async () => {
    const response = await request(app).get("/api/v1/missing");
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("slug ناموجود خطای استاندارد 404 بدهد", async () => {
    const response = await request(app).get("/api/v1/listings/not-real");
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe("LISTING_NOT_FOUND");
  });
});
