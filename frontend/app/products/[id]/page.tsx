"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Star, ShoppingCart, Heart, ChevronLeft, Minus, Plus, Truck, Shield, RefreshCw, AlertCircle, Send } from "lucide-react";
import { productApi, reviewApi, formatPrice, type ApiProductDetail, type Review } from "@/app/lib/api";
import { useCart } from "@/app/context/CartContext";
import { useAuth } from "@/app/context/AuthContext";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [data, setData] = useState<ApiProductDetail | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(undefined);
  const [liked, setLiked] = useState(false);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<"desc" | "info" | "reviews">("desc");
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      productApi.getById(id),
      reviewApi.getByProduct(id).catch(() => []),
    ]).then(([pData, rData]) => {
      setData(pData);
      setReviews(rData);
      if (pData.variants?.[0]) setSelectedVariant(pData.variants[0]._id);
    }).catch(() => setError("Không tìm thấy sản phẩm")).finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) { router.push(`/auth/login?redirect=/products/${id}`); return; }
    setAdding(true);
    try {
      await addToCart(id, quantity, selectedVariant);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!user) { router.push(`/auth/login?redirect=/products/${id}`); return; }
    await addToCart(id, quantity, selectedVariant);
    router.push("/cart");
  };

  const placeholders = ["/cake.jpg", "/cake1.jpg", "/cake2.jpg", "/cake3.jpg"];
  const allImages = data?.images?.length
    ? data.images.map((i) => i.url)
    : placeholders.slice(0, 3);

  const selectedVariantObj = data?.variants?.find((v) => v._id === selectedVariant);
  const displayPrice = selectedVariantObj ? selectedVariantObj.price : (data?.product.basePrice ?? 0);

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  if (loading) return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-[#C8A96A] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-gray-400">Đang tải sản phẩm...</p>
      </div>
    </main>
  );

  if (error || !data) return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 page-fade">
      <p className="text-5xl">🎂</p>
      <h1 className="text-2xl font-bold text-gray-700">Không tìm thấy sản phẩm</h1>
      <Link href="/products" className="btn-gold px-6 py-2.5 rounded-full text-sm">← Quay lại cửa hàng</Link>
    </main>
  );

  const { product, variants } = data;

  return (
    <main className="min-h-screen page-fade" style={{ background: "var(--background)" }}>
      {/* Breadcrumb */}
      <div className="border-b border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-2 text-xs text-gray-400">
          <Link href="/" className="hover:text-[#C8A96A] transition">Trang chủ</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[#C8A96A] transition">Sản phẩm</Link>
          <span>/</span>
          <span className="text-gray-600 font-medium truncate max-w-[200px]">{product.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
          {/* Left – Images */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-amber-50 shadow-sm">
              <Image src={allImages[activeImg] || "/cake.jpg"} alt={product.name} fill className="object-cover" priority
                onError={(e) => { (e.target as HTMLImageElement).src = "/cake.jpg"; }} />
              <button onClick={() => setLiked(!liked)}
                className="absolute top-4 right-4 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-md hover:bg-white transition">
                <Heart size={18} className={liked ? "fill-red-400 text-red-400" : "text-gray-400"} />
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {allImages.map((src, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={`relative shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition ${i === activeImg ? "border-[#C8A96A]" : "border-transparent hover:border-gray-300"}`}>
                  <Image src={src} alt="" fill className="object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).src = "/cake.jpg"; }} />
                </button>
              ))}
            </div>
          </div>

          {/* Right – Info */}
          <div className="space-y-5">
            <div>
              <p className="text-xs text-[#C8A96A] font-semibold tracking-wider uppercase mb-2">
                {typeof product.category === "object" ? product.category.name : "Bánh kem"}
              </p>
              <h1 className="text-3xl font-bold text-gray-800 mb-3" style={{ fontFamily: "var(--font-heading)" }}>
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex gap-0.5">
                  {[1,2,3,4,5].map((s) => (
                    <Star key={s} size={14} className={avgRating && s <= Math.round(Number(avgRating)) ? "fill-amber-400 text-amber-400" : "text-gray-200"} />
                  ))}
                </div>
                <span className="text-sm text-gray-500">
                  {avgRating ? `${avgRating} (${reviews.length} đánh giá)` : "Chưa có đánh giá"}
                </span>
              </div>

              <div className="text-3xl font-bold text-[#C8A96A]">{formatPrice(displayPrice)}</div>
            </div>

            {/* Variants */}
            {variants && variants.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Kích thước / Phục vụ:</p>
                <div className="flex flex-wrap gap-2">
                  {variants.map((v) => (
                    <button key={v._id} onClick={() => setSelectedVariant(v._id)}
                      className={`px-4 py-2 rounded-xl border text-sm font-medium transition ${selectedVariant === v._id ? "border-[#C8A96A] bg-[#C8A96A]/10 text-[#C8A96A]" : "border-gray-200 hover:border-[#C8A96A] text-gray-600"}`}>
                      {v.size} · {v.serving} người · {formatPrice(v.price)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Qty */}
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">Số lượng:</p>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                  <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition">
                    <Minus size={14} />
                  </button>
                  <span className="w-12 text-center text-sm font-semibold">{quantity}</span>
                  <button onClick={() => setQuantity(q => q + 1)}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition">
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* CTA buttons */}
            <div className="flex gap-3 pt-2">
              <button onClick={handleAddToCart} disabled={adding}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl font-semibold text-sm transition ${added ? "bg-green-500 text-white" : "bg-[#C8A96A] text-white hover:bg-[#a0823e]"} disabled:opacity-60`}>
                {adding ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <ShoppingCart size={16} />}
                {added ? "Đã thêm!" : "Thêm vào giỏ"}
              </button>
              <button onClick={handleBuyNow}
                className="flex-1 py-3.5 rounded-2xl border-2 border-gray-800 text-gray-800 font-semibold text-sm hover:bg-gray-800 hover:text-white transition">
                Mua ngay
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-gray-100">
              {[
                { icon: <Truck size={16} />, text: "Giao hàng\nnhanh" },
                { icon: <Shield size={16} />, text: "Đảm bảo\nchất lượng" },
                { icon: <RefreshCw size={16} />, text: "Đổi trả\ndễ dàng" },
              ].map((b, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5 text-center">
                  <div className="w-8 h-8 bg-amber-50 rounded-full flex items-center justify-center text-[#C8A96A]">{b.icon}</div>
                  <p className="text-xs text-gray-500 whitespace-pre-line leading-tight">{b.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-12">
          <div className="flex gap-8 border-b border-gray-200 mb-6">
            {(["desc", "info", "reviews"] as const).map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`pb-3 text-sm font-medium transition border-b-2 -mb-px ${activeTab === tab ? "border-[#C8A96A] text-[#C8A96A]" : "border-transparent text-gray-400 hover:text-gray-600"}`}>
                {tab === "desc" ? "Mô tả" : tab === "info" ? "Thông tin" : `Đánh giá (${reviews.length})`}
              </button>
            ))}
          </div>

          {activeTab === "desc" && (
            <div className="prose prose-sm max-w-none text-gray-600 leading-relaxed">
              <p>{product.description || "Chưa có mô tả chi tiết."}</p>
            </div>
          )}
          {activeTab === "info" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {[
                { label: "Tên sản phẩm", value: product.name },
                { label: "Danh mục", value: typeof product.category === "object" ? product.category.name : "—" },
                { label: "Giá cơ bản", value: formatPrice(product.basePrice) },
                { label: "Có thể tùy chỉnh", value: product.isCustomizable ? "Có" : "Không" },
                { label: "Trạng thái", value: product.status === "active" ? "Còn hàng" : "Hết hàng" },
              ].map((row) => (
                <div key={row.label} className="flex justify-between py-3 border-b border-gray-100">
                  <span className="text-gray-400">{row.label}</span>
                  <span className="font-medium text-gray-700">{row.value}</span>
                </div>
              ))}
            </div>
          )}
          {activeTab === "reviews" && (
            <div className="space-y-5">
              {reviews.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <p className="text-3xl mb-3">⭐</p>
                  <p>Chưa có đánh giá nào. Hãy là người đầu tiên!</p>
                </div>
              ) : reviews.map((r) => (
                <div key={r._id} className="bg-white rounded-2xl p-5 border border-gray-100">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-full bg-[#C8A96A]/10 flex items-center justify-center text-[#C8A96A] font-bold text-sm">
                      {r.user?.displayName?.[0] || "U"}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{r.user?.displayName || "Khách hàng"}</p>
                      <div className="flex gap-0.5">
                        {[1,2,3,4,5].map((s) => (
                          <Star key={s} size={11} className={s <= r.rating ? "fill-amber-400 text-amber-400" : "text-gray-200"} />
                        ))}
                      </div>
                    </div>
                    <span className="ml-auto text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString("vi-VN")}</span>
                  </div>
                  <p className="text-sm text-gray-600">{r.comment}</p>
                  {r.autoReply && (
                    <div className="mt-3 bg-amber-50 rounded-xl p-3 flex gap-2">
                      <Send size={13} className="text-[#C8A96A] shrink-0 mt-0.5" />
                      <p className="text-xs text-gray-600 italic">{r.autoReply}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
