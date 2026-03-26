"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Star, Heart } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/app/context/CartContext";
import { useAuth } from "@/app/context/AuthContext";
import { formatPrice, type ApiProduct } from "@/app/lib/api";
import { useRouter } from "next/navigation";

interface Props { product: ApiProduct; }

export default function ProductCard({ product }: Props) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [liked, setLiked] = useState(false);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) { router.push(`/auth/login?redirect=/products`); return; }
    setAdding(true);
    try {
      await addToCart(product._id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } finally {
      setAdding(false);
    }
  };

  // Pick a placeholder image based on product name hash
  const placeholders = ["/cake.jpg", "/cake1.jpg", "/cake2.jpg", "/cake3.jpg", "/cakebg.png"];
  const imgIndex = product.name.charCodeAt(0) % placeholders.length;
  const imgSrc = placeholders[imgIndex];

  return (
    <Link href={`/products/${product._id}`} className="group product-card bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition block">
      <div className="relative aspect-square bg-amber-50 overflow-hidden">
        <Image src={imgSrc} alt={product.name} fill className="object-cover group-hover:scale-105 transition duration-500" />
        <button
          onClick={(e) => { e.preventDefault(); setLiked(!liked); }}
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white transition z-10"
        >
          <Heart size={14} className={liked ? "fill-red-400 text-red-400" : "text-gray-400"} />
        </button>
        {product.isCustomizable && (
          <span className="absolute top-3 left-3 bg-[#C8A96A] text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
            Custom
          </span>
        )}
      </div>

      <div className="p-4">
        <p className="text-xs text-[#C8A96A] mb-1 font-medium">
          {typeof product.category === "object" ? product.category.name : "Bánh kem"}
        </p>
        <h3 className="text-sm font-semibold text-gray-800 mb-1 line-clamp-2 leading-snug group-hover:text-[#C8A96A] transition">
          {product.name}
        </h3>
        <p className="text-xs text-gray-400 line-clamp-2 mb-3 leading-relaxed">{product.description}</p>

        <div className="flex items-center gap-1 mb-3">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star key={s} size={11} className={s <= 5 ? "fill-amber-400 text-amber-400" : "text-gray-200"} />
          ))}
          <span className="text-xs text-gray-400 ml-1">(–)</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-base font-bold text-gray-800">{formatPrice(product.basePrice)}</span>
          <button
            onClick={handleAddToCart}
            disabled={adding}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${added ? "bg-green-500 text-white" : "bg-[#C8A96A] text-white hover:bg-[#a0823e]"} disabled:opacity-60`}
          >
            {adding ? (
              <span className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <ShoppingCart size={12} />
            )}
            {added ? "Đã thêm!" : "Thêm vào giỏ"}
          </button>
        </div>
      </div>
    </Link>
  );
}
