import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { BudgetParseError, parseBudgetFromText } from "../src/modules/recommendations/budget-parser.js";

const { mockListings } = vi.hoisted(() => {
  const carModels = [
    {
      id: "model-1",
      brand: "تویوتا",
      name: "کرولا",
      slug: "toyota-corolla",
      category: "سدان",
      transmissionOptions: ["AUTOMATIC"],
      fuelType: "GASOLINE",
      maintenanceScore: 9,
      resaleScore: 9,
      reliabilityScore: 9,
      comfortScore: 8,
      performanceScore: 6,
      partsAvailabilityScore: 7,
      advantages: ["دوام بالا"],
      disadvantages: ["قیمت بالا"],
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: "model-2",
      brand: "کیا",
      name: "سراتو",
      slug: "kia-cerato",
      category: "سدان",
      transmissionOptions: ["AUTOMATIC"],
      fuelType: "GASOLINE",
      maintenanceScore: 7,
      resaleScore: 8,
      reliabilityScore: 8,
      comfortScore: 7,
      performanceScore: 7,
      partsAvailabilityScore: 7,
      advantages: ["بازار مناسب"],
      disadvantages: ["قطعات گران"],
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: "model-3",
      brand: "مزدا",
      name: "مزدا 3",
      slug: "mazda-3",
      category: "سدان",
      transmissionOptions: ["AUTOMATIC"],
      fuelType: "GASOLINE",
      maintenanceScore: 7,
      resaleScore: 8,
      reliabilityScore: 8,
      comfortScore: 7,
      performanceScore: 8,
      partsAvailabilityScore: 7,
      advantages: ["هندلینگ خوب"],
      disadvantages: ["فضای عقب محدود"],
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: "model-4",
      brand: "هایما",
      name: "S7",
      slug: "haima-s7",
      category: "کراس‌اوور",
      transmissionOptions: ["AUTOMATIC"],
      fuelType: "GASOLINE",
      maintenanceScore: 5,
      resaleScore: 7,
      reliabilityScore: 6,
      comfortScore: 8,
      performanceScore: 7,
      partsAvailabilityScore: 7,
      advantages: ["کابین جادار"],
      disadvantages: ["مصرف بالا"],
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  const listings = carModels.flatMap((carModel, modelIndex) =>
    Array.from({ length: 4 }, (_, index) => ({
      id: `${carModel.id}-listing-${index + 1}`,
      title: `${carModel.name} آگهی ${index + 1}`,
      slug: `${carModel.slug}-${index + 1}`,
      carModelId: carModel.id,
      carModel,
      productionYear: 1398 + index,
      price: BigInt(1_800_000_000 + modelIndex * 250_000_000 + index * 50_000_000),
      mileage: 20_000 + index * 5000,
      city: "تهران",
      district: "مرکز",
      transmission: "AUTOMATIC",
      fuelType: "GASOLINE",
      bodyStatus: "CLEAN",
      sellerType: "PERSONAL",
      description: "داده نمایشی",
      imageUrl: "https://example.com/car.jpg",
      isActive: true,
      publishedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    }))
  );

  listings.push({
    ...listings[0],
    id: "expensive-listing",
    slug: "expensive-listing",
    price: 4_500_000_000n
  });

  return { mockListings: listings };
});

vi.mock("../src/lib/prisma.js", () => ({
  prisma: {
    listing: {
      findMany: vi.fn(({ where = {} } = {}) => {
        const budget = where.price?.lte;
        return Promise.resolve(
          mockListings
            .filter((item) => item.isActive)
            .filter((item) => (budget ? item.price <= budget : true))
            .sort((a, b) => Number(b.price - a.price) || a.mileage - b.mileage)
        );
      })
    }
  }
}));

import app from "../src/app.js";

describe("parseBudgetFromText", () => {
  it("۳ میلیارد", () => {
    expect(parseBudgetFromText("۳ میلیارد")).toBe(3_000_000_000);
  });

  it("3 میلیارد", () => {
    expect(parseBudgetFromText("3 میلیارد")).toBe(3_000_000_000);
  });

  it("دو میلیارد", () => {
    expect(parseBudgetFromText("دو میلیارد")).toBe(2_000_000_000);
  });

  it("۲ میلیارد و ۵۰۰ میلیون", () => {
    expect(parseBudgetFromText("۲ میلیارد و ۵۰۰ میلیون")).toBe(2_500_000_000);
  });

  it("متن بدون بودجه", () => {
    expect(() => parseBudgetFromText("چی بخرم؟")).toThrow(BudgetParseError);
  });
});

describe("Recommendation API", () => {
  it("Query معتبر پاسخ 200 بدهد", async () => {
    const response = await request(app).post("/api/v1/recommendations").send({ query: "من ۳ میلیارد دارم چی بخرم؟" });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("بودجه درست استخراج شود", async () => {
    const response = await request(app).post("/api/v1/recommendations").send({ query: "من ۳ میلیارد دارم چی بخرم؟" });
    expect(response.body.data.parsedPreferences.budget).toBe(3_000_000_000);
  });

  it("حداکثر 3 پیشنهاد برگردد", async () => {
    const response = await request(app).post("/api/v1/recommendations").send({ query: "من ۳ میلیارد دارم چی بخرم؟" });
    expect(response.body.data.recommendations.length).toBeLessThanOrEqual(3);
  });

  it("هیچ آگهی گران‌تر از بودجه برنگردد", async () => {
    const response = await request(app).post("/api/v1/recommendations").send({ query: "من ۲ میلیارد دارم چی بخرم؟" });
    const listings = response.body.data.recommendations.flatMap((item: any) => item.listings);
    expect(listings.every((item: any) => Number(item.price) <= 2_000_000_000)).toBe(true);
  });

  it("Query خالی خطای 400 بدهد", async () => {
    const response = await request(app).post("/api/v1/recommendations").send({ query: "" });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("متن بدون بودجه خطای قابل‌فهم بدهد", async () => {
    const response = await request(app).post("/api/v1/recommendations").send({ query: "چی بخرم؟" });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("BUDGET_NOT_FOUND");
    expect(response.body.error.message).toBe("بودجه را در متن پیدا نکردم؛ مثلاً بنویس: با ۳ میلیارد چه ماشینی بخرم؟");
  });
});
