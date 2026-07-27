import { prisma } from "../../lib/prisma.js";
import { parseBudgetFromText } from "./budget-parser.js";
const listingInclude = {
    carModel: true
};
export function calculateRecommendationScore(carModel) {
    const score = carModel.reliabilityScore * 0.25 +
        carModel.maintenanceScore * 0.25 +
        carModel.resaleScore * 0.2 +
        carModel.partsAvailabilityScore * 0.15 +
        carModel.comfortScore * 0.1 +
        carModel.performanceScore * 0.05;
    return Number(score.toFixed(1));
}
export async function getRecommendations(query) {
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
        if (b.score !== a.score)
            return b.score - a.score;
        if (b.listingCount !== a.listingCount)
            return b.listingCount - a.listingCount;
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
function groupListingsByModel(listings) {
    const groups = new Map();
    for (const listing of listings) {
        const current = groups.get(listing.carModelId);
        if (current) {
            current.listings.push(listing);
        }
        else {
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
function buildRecommendationReason(carModel) {
    const reasons = [];
    if (carModel.maintenanceScore >= 7)
        reasons.push("هزینه نگهداری مناسب");
    if (carModel.partsAvailabilityScore >= 7)
        reasons.push("دسترسی بهتر به قطعات");
    if (carModel.resaleScore >= 7)
        reasons.push("بازار فروش قوی‌تر");
    if (carModel.reliabilityScore >= 8)
        reasons.push("اعتمادپذیری بالاتر");
    if (carModel.comfortScore >= 8)
        reasons.push("راحتی بیشتر");
    if (reasons.length === 0) {
        return "این مدل با توجه به بودجه واردشده و امتیازهای کلی خودرو در بین گزینه‌های موجود انتخاب شده است.";
    }
    return `این مدل به دلیل ${joinPersianList(reasons)} انتخاب شده است.`;
}
function buildComparison(models) {
    return {
        cheapestToMaintain: pickBestModel(models, "maintenanceScore"),
        bestResale: pickBestModel(models, "resaleScore"),
        mostComfortable: pickBestModel(models, "comfortScore"),
        mostPowerful: pickBestModel(models, "performanceScore")
    };
}
function pickBestModel(models, key) {
    const model = [...models].sort((a, b) => b[key] - a[key])[0];
    return model ? { id: model.id, brand: model.brand, name: model.name, score: model[key] } : null;
}
function joinPersianList(items) {
    if (items.length === 1)
        return items[0];
    return `${items.slice(0, -1).join("، ")} و ${items[items.length - 1]}`;
}
function asStringArray(value) {
    return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}
function serializeListing(listing) {
    return {
        ...listing,
        price: listing.price.toString()
    };
}
