const { prisma } = require("../../lib/prisma");
const { parseBudgetFromText } = require("./budget-parser");
type CarModel = {
  id: string;
  brand: string;
  name: string;
  reliabilityScore: number;
  maintenanceScore: number;
  resaleScore: number;
  comfortScore: number;
  performanceScore: number;
  partsAvailabilityScore: number;
  advantages: unknown;
  disadvantages: unknown;
};

const listingInclude = {
  carModel: true
};

type ListingWithModel = {
  id: string;
  carModelId: string;
  carModel: CarModel;
  price: bigint;
  mileage: number;
  [key: string]: unknown;
};

function calculateRecommendationScore(carModel: Pick<CarModel, "reliabilityScore" | "maintenanceScore" | "resaleScore" | "comfortScore" | "performanceScore" | "partsAvailabilityScore">) {
  const score =
    carModel.reliabilityScore * 0.25 +
    carModel.maintenanceScore * 0.25 +
    carModel.resaleScore * 0.2 +
    carModel.partsAvailabilityScore * 0.15 +
    carModel.comfortScore * 0.1 +
    carModel.performanceScore * 0.05;

  return Number(score.toFixed(1));
}

async function getRecommendations(query: string) {
  const budget = parseBudgetFromText(query);
  const listings = await prisma.listing.findMany({
    where: {
      isActive: true,
      price: { lte: BigInt(budget) }
    },
    include: listingInclude,
    orderBy: [{ price: "desc" }, { mileage: "asc" }]
  });

  const groups = groupListingsByModel(listings);
  const ranked = [...groups.values()]
    .map((group) => {
      const score = calculateRecommendationScore(group.carModel);
      return {
        rank: 0,
        carModel: group.carModel,
        score,
        reason: buildRecommendationReason(group.carModel),
        advantages: asStringArray(group.carModel.advantages),
        disadvantages: asStringArray(group.carModel.disadvantages),
        listingCount: group.listings.length,
        averagePrice: group.averagePrice,
        minPrice: group.minPrice,
        averageMileage: group.averageMileage,
        listings: group.listings.slice(0, 3).map(serializeListing)
      };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.listingCount !== a.listingCount) return b.listingCount - a.listingCount;
      return a.averagePrice - b.averagePrice;
    })
    .slice(0, 3)
    .map((item, index) => ({ ...item, rank: index + 1 }));

  return {
    query,
    parsedPreferences: { budget },
    recommendations: ranked,
    comparison: buildComparison(ranked.map((item) => item.carModel))
  };
}

function groupListingsByModel(listings: ListingWithModel[]) {
  const groups = new Map<string, {
    carModel: ListingWithModel["carModel"];
    listings: ListingWithModel[];
    averagePrice: number;
    minPrice: number;
    averageMileage: number;
  }>();

  for (const listing of listings) {
    const current = groups.get(listing.carModelId);
    if (current) {
      current.listings.push(listing);
    } else {
      groups.set(listing.carModelId, {
        carModel: listing.carModel,
        listings: [listing],
        averagePrice: 0,
        minPrice: 0,
        averageMileage: 0
      });
    }
  }

  for (const group of groups.values()) {
    group.averagePrice = Math.round(group.listings.reduce((sum, item) => sum + Number(item.price), 0) / group.listings.length);
    group.minPrice = Math.min(...group.listings.map((item) => Number(item.price)));
    group.averageMileage = Math.round(group.listings.reduce((sum, item) => sum + item.mileage, 0) / group.listings.length);
    group.listings.sort((a, b) => Number(b.price - a.price) || a.mileage - b.mileage);
  }

  return groups;
}

function buildRecommendationReason(carModel: CarModel) {
  const reasons: string[] = [];
  if (carModel.maintenanceScore >= 7) reasons.push("هزینه نگهداری مناسب");
  if (carModel.partsAvailabilityScore >= 7) reasons.push("دسترسی بهتر به قطعات");
  if (carModel.resaleScore >= 7) reasons.push("بازار فروش قوی‌تر");
  if (carModel.reliabilityScore >= 8) reasons.push("اعتمادپذیری بالاتر");
  if (carModel.comfortScore >= 8) reasons.push("راحتی بیشتر");

  if (reasons.length === 0) {
    return "این مدل با توجه به بودجه واردشده و امتیازهای کلی خودرو در بین گزینه‌های موجود انتخاب شده است.";
  }

  return `این مدل به دلیل ${joinPersianList(reasons)} انتخاب شده است.`;
}

function buildComparison(models: CarModel[]) {
  return {
    cheapestToMaintain: pickBestModel(models, "maintenanceScore"),
    bestResale: pickBestModel(models, "resaleScore"),
    mostComfortable: pickBestModel(models, "comfortScore"),
    mostPowerful: pickBestModel(models, "performanceScore")
  };
}

function pickBestModel(models: CarModel[], key: keyof Pick<CarModel, "maintenanceScore" | "resaleScore" | "comfortScore" | "performanceScore">) {
  const model = [...models].sort((a, b) => b[key] - a[key])[0];
  return model ? { id: model.id, brand: model.brand, name: model.name, score: model[key] } : null;
}

function joinPersianList(items: string[]) {
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join("، ")} و ${items[items.length - 1]}`;
}

function asStringArray(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function serializeListing(listing: ListingWithModel) {
  return {
    ...listing,
    price: listing.price.toString()
  };
}

exports.calculateRecommendationScore = calculateRecommendationScore;
exports.getRecommendations = getRecommendations;
