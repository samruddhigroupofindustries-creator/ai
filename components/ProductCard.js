"use client";

import { Star, ShoppingCart } from "lucide-react";
import { createProductSlug } from "@/lib/productUtils";

const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23f5f5f5'/%3E%3Ctext x='100' y='100' font-family='Arial' font-size='60' text-anchor='middle' dominant-baseline='central'%3E🧴%3C/text%3E%3C/svg%3E";

function getImageUrl(data) {
  if (!data) return PLACEHOLDER;
  if (data.startsWith('data:image')) return data;
  if (data.startsWith('/9j/')) return `data:image/jpeg;base64,${data}`;
  if (data.startsWith('iVBOR')) return `data:image/png;base64,${data}`;
  if (data.startsWith('http')) return data;
  return PLACEHOLDER;
}

export default function ProductCard({ product, compact = false }) {
  const shopUrl = process.env.NEXT_PUBLIC_SHOP_URL || "https://getween.in";
  const slug = createProductSlug(product.name);
  const url = `${shopUrl}/products/${slug}`;
  const imageUrl = getImageUrl(product.imageBase64 || product.image);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`card-lift block bg-white rounded-xl sm:rounded-2xl shadow-soft overflow-hidden group ${
        compact ? "w-[130px] xs:w-[150px] sm:w-[180px] md:w-[200px]" : "w-full"
      }`}
    >
      <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden relative">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = PLACEHOLDER;
          }}
        />
        {product.rating && (
          <div className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-white/90 rounded-full px-1.5 sm:px-2 py-0.5 sm:py-1 text-[8px] sm:text-xs font-semibold text-forest flex items-center gap-0.5 sm:gap-1">
            <Star size={8} className="sm:w-3 sm:h-3 fill-mustard text-mustard" /> {product.rating}
          </div>
        )}
        {product.stoc !== undefined && product.stoc <= 5 && product.stoc > 0 && (
          <div className="absolute bottom-1 left-1 sm:bottom-2 sm:left-2 bg-orange-500 text-white text-[6px] sm:text-[10px] px-1 sm:px-2 py-0.5 rounded-full whitespace-nowrap">
            Only {product.stoc} left!
          </div>
        )}
        {product.stoc === 0 && (
          <div className="absolute bottom-1 left-1 sm:bottom-2 sm:left-2 bg-red-500 text-white text-[6px] sm:text-[10px] px-1 sm:px-2 py-0.5 rounded-full whitespace-nowrap">
            Out of Stock
          </div>
        )}
      </div>
      <div className="p-2 sm:p-3 md:p-4">
        <p className="text-[8px] sm:text-[10px] text-olive font-heading font-semibold uppercase tracking-wide mb-0.5 sm:mb-1 truncate">
          {product.category}
        </p>
        <h4 className="font-heading font-semibold text-charcoal text-[10px] sm:text-xs md:text-sm leading-snug line-clamp-2 mb-1 sm:mb-2">
          {product.name}
        </h4>
        <div className="flex items-center justify-between">
          <span className="font-heading font-bold text-forest text-xs sm:text-sm md:text-base">₹{product.price}</span>
          <div className="flex items-center gap-0.5 sm:gap-1 text-[8px] sm:text-xs text-muted">
            <ShoppingCart size={10} className="sm:w-3.5 sm:h-3.5 text-olive" />
            <span>{product.reviews?.length || 0}</span>
          </div>
        </div>
      </div>
    </a>
  );
}