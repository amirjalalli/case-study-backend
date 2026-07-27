import { BodyStatus, FuelType, PrismaClient, SellerType, Transmission } from "@prisma/client";
const prisma = new PrismaClient();
const imageUrls = [
    "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1494905998402-395d579af36f?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80"
];
const models = [
    ["ایران‌خودرو", "تارا V4", "tara-v4", "سدان", FuelType.GASOLINE, 6, 8, 6, 7, 6, 8, ["بازار خریدوفروش مناسب", "امکانات رفاهی قابل قبول"], ["کیفیت مونتاژ متوسط", "مصرف شهری نسبتاً بالا"]],
    ["ایران‌خودرو", "تارا V2", "tara-v2", "سدان", FuelType.GASOLINE, 7, 8, 6, 6, 5, 8, ["هزینه نگهداری منطقی", "دسترسی خوب به قطعات"], ["کابین ساده", "شتاب معمولی"]],
    ["ایران‌خودرو", "دنا پلاس اتوماتیک", "dena-plus-automatic", "سدان", FuelType.GASOLINE, 6, 8, 6, 7, 6, 8, ["امکانات بیشتر از رقبا", "خدمات گسترده"], ["استهلاک گیربکس در کارکرد بالا", "فضای عقب متوسط"]],
    ["ایران‌خودرو", "پژو 207 اتوماتیک", "peugeot-207-automatic", "هاچ‌بک", FuelType.GASOLINE, 6, 8, 6, 5, 7, 8, ["بازار فروش خوب", "ابعاد مناسب شهر"], ["فضای صندوق کم", "سواری نسبتاً خشک"]],
    ["کرمان موتور", "جک J4", "jac-j4", "سدان", FuelType.GASOLINE, 7, 6, 7, 6, 5, 6, ["مصرف اقتصادی", "گیربکس نرم"], ["بازار فروش متوسط", "کابین ساده"]],
    ["کرمان موتور", "جک S5", "jac-s5", "کراس‌اوور", FuelType.GASOLINE, 5, 6, 5, 7, 8, 6, ["شتاب خوب", "فضای کابین مناسب"], ["مصرف سوخت بالا", "حساسیت به سرویس منظم"]],
    ["مدیران خودرو", "آریزو 5 FL", "arrizo-5-fl", "سدان", FuelType.GASOLINE, 6, 6, 6, 7, 6, 6, ["طراحی به‌روز", "امکانات رفاهی خوب"], ["افت قیمت بیشتر", "هزینه قطعات بالاتر"]],
    ["مدیران خودرو", "X33 Cross", "x33-cross", "کراس‌اوور", FuelType.GASOLINE, 6, 6, 6, 7, 5, 6, ["ارتفاع مناسب", "ظاهر مدرن"], ["پیشرانه معمولی", "بازار فروش محدودتر"]],
    ["ایران‌خودرو", "هایما S7", "haima-s7", "کراس‌اوور", FuelType.GASOLINE, 5, 7, 6, 8, 7, 7, ["کابین جادار", "بازار دست‌دوم مناسب"], ["مصرف سوخت زیاد", "هزینه نگهداری بالاتر"]],
    ["تویوتا", "کرولا", "toyota-corolla", "سدان", FuelType.GASOLINE, 9, 9, 9, 8, 6, 7, ["دوام عالی", "افت قیمت کم"], ["قیمت خرید بالا", "امکانات کمتر در برخی تیپ‌ها"]],
    ["کیا", "سراتو", "kia-cerato", "سدان", FuelType.GASOLINE, 7, 8, 8, 7, 7, 7, ["بازار فروش خوب", "سواری متعادل"], ["حساسیت به قطعات اصلی", "قیمت نمونه سالم بالا"]],
    ["مزدا", "مزدا 3", "mazda-3", "سدان", FuelType.GASOLINE, 7, 8, 8, 7, 8, 7, ["هندلینگ جذاب", "کیفیت ساخت خوب"], ["ارتفاع کم", "فضای عقب محدود"]]
];
async function main() {
    await prisma.listing.deleteMany();
    await prisma.carModel.deleteMany();
    const createdModels = await Promise.all(models.map(([brand, name, slug, category, fuelType, maintenanceScore, resaleScore, reliabilityScore, comfortScore, performanceScore, partsAvailabilityScore, advantages, disadvantages]) => prisma.carModel.create({
        data: {
            brand,
            name,
            slug,
            category,
            fuelType,
            transmissionOptions: [Transmission.MANUAL, Transmission.AUTOMATIC],
            maintenanceScore,
            resaleScore,
            reliabilityScore,
            comfortScore,
            performanceScore,
            partsAvailabilityScore,
            advantages,
            disadvantages
        }
    })));
    const cities = ["تهران", "کرج", "مشهد", "اصفهان", "شیراز", "تبریز"];
    const districts = ["مرکز", "شمال", "غرب", "شرق", "بلوار اصلی", "منطقه آزاد"];
    for (let index = 0; index < 100; index += 1) {
        const model = createdModels[index % createdModels.length];
        const year = 1396 + (index % 8);
        const mileage = 12000 + index * 4300;
        const price = BigInt(850_000_000 + index * 78_000_000 + (index % 5) * 35_000_000);
        await prisma.listing.create({
            data: {
                title: `${model.name} مدل ${year}`,
                slug: `${model.slug}-${year}-${index + 1}`,
                carModelId: model.id,
                productionYear: year,
                price,
                mileage,
                city: cities[index % cities.length],
                district: districts[index % districts.length],
                transmission: index % 3 === 0 ? Transmission.MANUAL : Transmission.AUTOMATIC,
                fuelType: FuelType.GASOLINE,
                bodyStatus: [BodyStatus.CLEAN, BodyStatus.MINOR_PAINT, BodyStatus.PAINTED][index % 3],
                sellerType: index % 4 === 0 ? SellerType.DEALER : SellerType.PERSONAL,
                description: "این آگهی با داده نمایشی ساخته شده و فقط برای ارزیابی تجربه محصول استفاده می‌شود.",
                imageUrl: imageUrls[index % imageUrls.length],
                isActive: true,
                publishedAt: new Date(Date.now() - index * 36 * 60 * 60 * 1000)
            }
        });
    }
    const [carModelCount, listingCount] = await Promise.all([
        prisma.carModel.count(),
        prisma.listing.count()
    ]);
    console.log(`Car models seeded: ${carModelCount}`);
    console.log(`Listings seeded: ${listingCount}`);
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
});
