import { Star } from "lucide-react";

export default function ProductCard({ product, compact = false }) {
  const shopUrl = process.env.NEXT_PUBLIC_SHOP_URL || "https://getween.in";

  return (
    <a
      href={`${shopUrl}?product=${product.id}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`card-lift block bg-white rounded-2xl shadow-soft overflow-hidden ${
        compact ? "w-56 shrink-0" : ""
      }`}
    >
      <div className="aspect-square bg-offwhite flex items-center justify-center overflow-hidden">
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-4xl">🧴</span>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs text-olive font-heading font-semibold uppercase tracking-wide mb-1">
          {product.category}
        </p>
        <h4 className="font-heading font-semibold text-charcoal text-sm leading-snug line-clamp-2 mb-2">
          {product.name}
        </h4>
        <div className="flex items-center justify-between">
          <span className="font-heading font-bold text-forest">₹{product.price}</span>
          {product.rating && (
            <span className="flex items-center gap-1 text-xs text-muted">
              <Star size={12} className="fill-mustard text-mustard" /> {product.rating}
            </span>
          )}
        </div>
      </div>
    </a>
  );
}
