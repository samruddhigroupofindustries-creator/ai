"use client";

import { useState } from "react";
import { Star, Star as StarEmpty } from "lucide-react";

const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'%3E%3Crect width='300' height='300' fill='%23f5f5f5'/%3E%3Ctext x='150' y='150' font-family='Arial' font-size='60' text-anchor='middle' dominant-baseline='central'%3E🧴%3C/text%3E%3C/svg%3E";

function getImageUrl(data) {
  if (!data) return PLACEHOLDER;
  if (data.startsWith('data:image')) return data;
  if (data.startsWith('/9j/')) return `data:image/jpeg;base64,${data}`;
  if (data.startsWith('iVBOR')) return `data:image/png;base64,${data}`;
  if (data.startsWith('http')) return data;
  return PLACEHOLDER;
}

export default function ProductDetails({ product }) {
  const images = [product.imageBase64, product.image, ...(product.images || [])].filter(Boolean).map(getImageUrl);
  const [selected, setSelected] = useState(images[0] || PLACEHOLDER);
  const [tab, setTab] = useState('description');

  if (!product) return <div className="text-center py-20">Product not found</div>;

  const reviews = product.reviews || [];
  const avgRating = product.rating || 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <div className="aspect-square bg-gray-50 rounded-2xl overflow-hidden mb-4">
            <img 
              src={selected} 
              alt={product.name} 
              className="w-full h-full object-cover" 
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = PLACEHOLDER;
              }}
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button 
                  key={i} 
                  onClick={() => setSelected(img)} 
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 flex-shrink-0 ${selected === img ? 'border-olive' : 'border-transparent'}`}
                >
                  <img 
                    src={img} 
                    alt={`Product ${i + 1}`} 
                    className="w-full h-full object-cover" 
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = PLACEHOLDER;
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <h1 className="font-heading font-extrabold text-3xl text-charcoal mb-2">{product.name}</h1>
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1">
              {[1,2,3,4,5].map(s => s <= avgRating ? <Star key={s} size={18} className="fill-mustard text-mustard" /> : <StarEmpty key={s} size={18} className="text-gray-300" />)}
            </div>
            <span className="text-sm text-muted">({reviews.length} reviews)</span>
          </div>
          <div className="text-3xl font-heading font-bold text-forest mb-4">₹{product.price}</div>
          {product.stoc !== undefined && (
            <p className={`text-sm mb-4 ${product.stoc > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {product.stoc > 0 ? `✓ In Stock (${product.stoc} available)` : '✗ Out of Stock'}
            </p>
          )}
          <p className="text-muted mb-6">{product.description}</p>
          <a href={`${process.env.NEXT_PUBLIC_SHOP_URL || "https://getween.in"}?product=${product.id}`} target="_blank" rel="noopener noreferrer" className="btn-pill w-full text-center">Buy Now</a>
        </div>
      </div>
      <div className="mt-12">
        <div className="flex gap-4 border-b border-gray-200">
          <button onClick={() => setTab('description')} className={`px-4 py-2 font-semibold ${tab === 'description' ? 'border-b-2 border-olive text-olive' : 'text-muted'}`}>Description</button>
          <button onClick={() => setTab('reviews')} className={`px-4 py-2 font-semibold ${tab === 'reviews' ? 'border-b-2 border-olive text-olive' : 'text-muted'}`}>Reviews ({reviews.length})</button>
        </div>
        <div className="py-6">
          {tab === 'description' && <p>{product.description || 'No description available.'}</p>}
          {tab === 'reviews' && (
            <div>
              {reviews.length === 0 ? <p className="text-muted">No reviews yet.</p> : reviews.map((r) => (
                <div key={r.id} className="bg-offwhite rounded-xl p-4 mb-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">{r.user}</span>
                    <div className="flex items-center gap-1">{[1,2,3,4,5].map(s => s <= r.rating ? <Star key={s} size={14} className="fill-mustard text-mustard" /> : <StarEmpty key={s} size={14} className="text-gray-300" />)}</div>
                  </div>
                  <p className="text-sm text-muted">{r.comment}</p>
                  <p className="text-xs text-muted mt-1">{r.date}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}