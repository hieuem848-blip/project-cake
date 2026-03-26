// ============================================================
// SEED DATA – Witchy Bakery
// Chạy: node src/seed.js
// ============================================================

import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "./libs/db.js";
import Category from "./models/Category.js";
import Product from "./models/Product.js";
import ProductImage from "./models/ProductImage.js";
import ProductVariant from "./models/ProductVariant.js";

dotenv.config();

// ─── 1. DANH MỤC ────────────────────────────────────────────
const categoryData = [
  {
    name: "Bánh kem",
    slug: "banh-kem",
    description: "Bánh kem sinh nhật, kỷ niệm, tiệc tùng đủ kích cỡ",
  },
  {
    name: "Bánh kem mini",
    slug: "banh-kem-mini",
    description: "Bánh kem mini dễ thương, 1–2 người ăn",
  },
  {
    name: "Topping",
    slug: "topping",
    description: "Topping trái cây tươi, trang trí bánh",
  },
  {
    name: "Đồ uống",
    slug: "do-uong",
    description: "Đồ uống đi kèm bánh",
  },
];

// ─── 2. SẢN PHẨM ────────────────────────────────────────────
// Mỗi sản phẩm: { categorySlug, name, description, basePrice, isCustomizable, variants[] }
const productData = [
  // ── BÁNH KEM ────────────────────────────────────────────
  {
    categorySlug: "banh-kem",
    name: "Bánh Kem Sinh Nhật Classic",
    description:
      "Bánh kem bông lan mềm mịn phủ kem tươi vanilla, trang trí hoa kem tinh tế. Phù hợp cho mọi dịp sinh nhật.",
    basePrice: 320000,
    isCustomizable: true,
    variants: [
      { size: "16cm", serving: "4–6 người", price: 320000 },
      { size: "20cm", serving: "8–10 người", price: 480000 },
      { size: "24cm", serving: "12–16 người", price: 680000 },
    ],
  },
  {
    categorySlug: "banh-kem",
    name: "Bánh Kem Dâu Tây Tươi",
    description:
      "Lớp kem tươi mềm xen kẽ với dâu tây tươi ngọt lịm. Làm từ nguyên liệu nhập khẩu cao cấp.",
    basePrice: 380000,
    isCustomizable: true,
    variants: [
      { size: "16cm", serving: "4–6 người", price: 380000 },
      { size: "20cm", serving: "8–10 người", price: 550000 },
      { size: "24cm", serving: "12–16 người", price: 750000 },
    ],
  },
  {
    categorySlug: "banh-kem",
    name: "Bánh Kem Socola Bỉ",
    description:
      "Bánh kem socola đậm đà từ socola Bỉ nguyên chất, ganache mịn và lớp mousse tan chảy.",
    basePrice: 420000,
    isCustomizable: true,
    variants: [
      { size: "16cm", serving: "4–6 người", price: 420000 },
      { size: "20cm", serving: "8–10 người", price: 590000 },
      { size: "24cm", serving: "12–16 người", price: 790000 },
    ],
  },
  {
    categorySlug: "banh-kem",
    name: "Bánh Kem Trà Matcha Nhật",
    description:
      "Hương vị trà xanh matcha Nhật thuần khiết, lớp kem nhẹ nhàng thanh mát, phủ bột matcha premium.",
    basePrice: 399000,
    isCustomizable: true,
    variants: [
      { size: "16cm", serving: "4–6 người", price: 399000 },
      { size: "20cm", serving: "8–10 người", price: 569000 },
      { size: "24cm", serving: "12–16 người", price: 769000 },
    ],
  },
  {
    categorySlug: "banh-kem",
    name: "Bánh Kem Red Velvet",
    description:
      "Bánh nhung đỏ truyền thống với lớp cream cheese frosting mịn màng, màu đỏ rực rỡ, vị chua nhẹ.",
    basePrice: 410000,
    isCustomizable: true,
    variants: [
      { size: "16cm", serving: "4–6 người", price: 410000 },
      { size: "20cm", serving: "8–10 người", price: 580000 },
      { size: "24cm", serving: "12–16 người", price: 780000 },
    ],
  },
  {
    categorySlug: "banh-kem",
    name: "Bánh Kem Caramel Mặn",
    description:
      "Sự kết hợp độc đáo giữa caramel ngọt và muối biển, tạo nên hương vị phức tạp, khó quên.",
    basePrice: 360000,
    isCustomizable: false,
    variants: [
      { size: "16cm", serving: "4–6 người", price: 360000 },
      { size: "20cm", serving: "8–10 người", price: 520000 },
    ],
  },
  {
    categorySlug: "banh-kem",
    name: "Bánh Kem Tiramisu",
    description:
      "Phong cách Ý cổ điển với cà phê espresso, mascarpone béo ngậy và lớp bột cacao phủ trên cùng.",
    basePrice: 450000,
    isCustomizable: true,
    variants: [
      { size: "16cm", serving: "4–6 người", price: 450000 },
      { size: "20cm", serving: "8–10 người", price: 630000 },
      { size: "24cm", serving: "12–16 người", price: 850000 },
    ],
  },
  {
    categorySlug: "banh-kem",
    name: "Bánh Kem Chanh Leo",
    description:
      "Vị chua ngọt thanh mát của chanh leo kết hợp kem tươi, thích hợp cho những ngày hè.",
    basePrice: 350000,
    isCustomizable: false,
    variants: [
      { size: "16cm", serving: "4–6 người", price: 350000 },
      { size: "20cm", serving: "8–10 người", price: 500000 },
    ],
  },

  // ── BÁNH KEM MINI ───────────────────────────────────────
  {
    categorySlug: "banh-kem-mini",
    name: "Mini Cake Vanilla Hoa Hồng",
    description:
      "Bánh mini xinh xắn phủ kem vanilla, trang trí hoa hồng kem bơ tinh tế. Phù hợp tặng quà cá nhân.",
    basePrice: 89000,
    isCustomizable: true,
    variants: [
      { size: "8cm", serving: "1–2 người", price: 89000 },
      { size: "10cm", serving: "2–3 người", price: 120000 },
    ],
  },
  {
    categorySlug: "banh-kem-mini",
    name: "Mini Cake Dâu Tây",
    description:
      "Bánh mini với dâu tây tươi nguyên quả trên lớp kem trắng tinh. Dễ thương, thơm ngon.",
    basePrice: 95000,
    isCustomizable: false,
    variants: [
      { size: "8cm", serving: "1–2 người", price: 95000 },
      { size: "10cm", serving: "2–3 người", price: 129000 },
    ],
  },
  {
    categorySlug: "banh-kem-mini",
    name: "Mini Cake Socola Đen",
    description:
      "Bánh mini socola đậm đà, phủ ganache bóng mượt, thích hợp cho tín đồ socola.",
    basePrice: 99000,
    isCustomizable: false,
    variants: [
      { size: "8cm", serving: "1–2 người", price: 99000 },
      { size: "10cm", serving: "2–3 người", price: 135000 },
    ],
  },
  {
    categorySlug: "banh-kem-mini",
    name: "Mini Cake Matcha Đậu Đỏ",
    description:
      "Kết hợp matcha và đậu đỏ theo phong cách Nhật Bản, thanh đạm và không quá ngọt.",
    basePrice: 105000,
    isCustomizable: true,
    variants: [
      { size: "8cm", serving: "1–2 người", price: 105000 },
      { size: "10cm", serving: "2–3 người", price: 145000 },
    ],
  },
  {
    categorySlug: "banh-kem-mini",
    name: "Mini Cake Set 6 Hộp",
    description:
      "Set 6 bánh mini đa hương vị: vanilla, dâu, socola, matcha, caramel, chanh leo. Lý tưởng để làm quà.",
    basePrice: 490000,
    isCustomizable: false,
    variants: [
      { size: "8cm x6", serving: "6 người", price: 490000 },
    ],
  },

  // ── TOPPING ─────────────────────────────────────────────
  {
    categorySlug: "topping",
    name: "Topping Dâu Tây Tươi (500g)",
    description:
      "Dâu tây nhập khẩu Đà Lạt tươi ngon, ngọt đỏ. Dùng trang trí bánh hoặc ăn kèm.",
    basePrice: 65000,
    isCustomizable: false,
    variants: [],
  },
  {
    categorySlug: "topping",
    name: "Topping Việt Quất Tươi (200g)",
    description:
      "Việt quất nhập khẩu tươi, căng mọng. Giàu dinh dưỡng, hoàn hảo để trang trí bánh.",
    basePrice: 85000,
    isCustomizable: false,
    variants: [],
  },
  {
    categorySlug: "topping",
    name: "Topping Kiwi Vàng (3 quả)",
    description:
      "Kiwi vàng ngọt thanh, lát mỏng trang trí. Tạo điểm nhấn màu sắc cho bánh kem.",
    basePrice: 45000,
    isCustomizable: false,
    variants: [],
  },
  {
    categorySlug: "topping",
    name: "Topping Xoài Cắt Sẵn (300g)",
    description:
      "Xoài cát Hòa Lộc ngọt thơm, cắt miếng sẵn. Phù hợp trang trí bánh kem tropical.",
    basePrice: 55000,
    isCustomizable: false,
    variants: [],
  },
  {
    categorySlug: "topping",
    name: "Topping Nho Đen Không Hạt (250g)",
    description:
      "Nho đen không hạt nhập khẩu, căng tròn bóng mượt. Tạo vẻ sang trọng cho bánh.",
    basePrice: 75000,
    isCustomizable: false,
    variants: [],
  },
  {
    categorySlug: "topping",
    name: "Set Topping Mix Trái Cây",
    description:
      "Set trái cây hỗn hợp gồm dâu, việt quất, kiwi, nho. Đủ topping cho 1 bánh 20cm.",
    basePrice: 150000,
    isCustomizable: false,
    variants: [],
  },

  // ── ĐỒ UỐNG ─────────────────────────────────────────────
  {
    categorySlug: "do-uong",
    name: "Trà Sữa Matcha Bánh Bao",
    description:
      "Trà sữa matcha pha từ matcha ceremonial grade, kết hợp sữa tươi béo ngậy và trân châu giòn.",
    basePrice: 55000,
    isCustomizable: false,
    variants: [
      { size: "M (500ml)", serving: "1 người", price: 55000 },
      { size: "L (700ml)", serving: "1 người", price: 65000 },
    ],
  },
  {
    categorySlug: "do-uong",
    name: "Cà Phê Sữa Đá Witchy",
    description:
      "Cà phê Arabica đặc trưng, kết hợp sữa đặc Ông Thọ và đá viên. Đậm đà theo phong cách Việt.",
    basePrice: 45000,
    isCustomizable: false,
    variants: [
      { size: "Ly nhỏ", serving: "1 người", price: 45000 },
      { size: "Ly lớn", serving: "1 người", price: 55000 },
    ],
  },
  {
    categorySlug: "do-uong",
    name: "Soda Dâu Tươi",
    description:
      "Nước soda mát lạnh pha với siro dâu tươi và dâu nguyên quả. Chua ngọt sảng khoái.",
    basePrice: 40000,
    isCustomizable: false,
    variants: [
      { size: "350ml", serving: "1 người", price: 40000 },
    ],
  },
  {
    categorySlug: "do-uong",
    name: "Nước Ép Cam Tươi",
    description:
      "Cam vắt tươi 100% không đường, giàu vitamin C. Đi kèm hoàn hảo với bánh ngọt.",
    basePrice: 50000,
    isCustomizable: false,
    variants: [
      { size: "300ml", serving: "1 người", price: 50000 },
    ],
  },
  {
    categorySlug: "do-uong",
    name: "Chocolate Nóng Bỉ",
    description:
      "Chocolate nóng pha từ bột cacao Bỉ nguyên chất, thêm marshmallow và kem tươi phủ trên.",
    basePrice: 60000,
    isCustomizable: false,
    variants: [
      { size: "Ly 300ml", serving: "1 người", price: 60000 },
    ],
  },
];

// ─── 3. SEED ────────────────────────────────────────────────
async function seed() {
  try {
    await connectDB();
    console.log("✅ Đã kết nối MongoDB");

    // Xóa data cũ
    await Category.deleteMany({});
    await Product.deleteMany({});
    await ProductImage.deleteMany({});
    await ProductVariant.deleteMany({});
    console.log("🗑️  Đã xóa dữ liệu cũ");

    // Thêm categories
    const createdCategories = await Category.insertMany(categoryData);
    console.log(`📁 Đã thêm ${createdCategories.length} danh mục`);

    // Map slug → _id
    const categoryMap = {};
    createdCategories.forEach((c) => { categoryMap[c.slug] = c._id; });

    // Thêm products + variants
    let totalProducts = 0;
    let totalVariants = 0;

    for (const item of productData) {
      const { categorySlug, variants, ...productFields } = item;
      const categoryId = categoryMap[categorySlug];

      if (!categoryId) {
        console.warn(`⚠️  Không tìm thấy category: ${categorySlug}`);
        continue;
      }

      const product = await Product.create({
        ...productFields,
        category: categoryId,
        status: "active",
      });

      totalProducts++;

      // Thêm variants nếu có
      if (variants && variants.length > 0) {
        const variantDocs = variants.map((v) => ({ ...v, product: product._id }));
        await ProductVariant.insertMany(variantDocs);
        totalVariants += variantDocs.length;
      }
    }

    console.log(`🎂 Đã thêm ${totalProducts} sản phẩm`);
    console.log(`📦 Đã thêm ${totalVariants} variants`);
    console.log("\n🎉 Seed dữ liệu thành công!");
    console.log("👉 Mở http://localhost:3000/products để xem kết quả\n");

  } catch (err) {
    console.error("❌ Lỗi seed:", err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
