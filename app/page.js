"use client";

import { useEffect, useRef, useState } from "react";
import { getAllProducts } from "@/lib/productUtils";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AIButton from "@/components/AIButton";
import ProductCard from "@/components/ProductCard";
import { Truck, RotateCcw, ShieldCheck, MapPin, Sparkles, Leaf } from "lucide-react";

const shopUrl = process.env.NEXT_PUBLIC_SHOP_URL || "https://getween.in";

const whyChooseUs = [
  { icon: Truck, title: "Fast, All-India Delivery", desc: "From Shajapur to your doorstep, tracked every step of the way." },
  { icon: ShieldCheck, title: "Honest, Fair Pricing", desc: "Premium quality without the premium markup — every single time." },
  { icon: RotateCcw, title: "7-Day Easy Returns", desc: "Not satisfied? Return it hassle-free within a week." },
  { icon: Sparkles, title: "Quality You Can Trust", desc: "Every batch checked for consistency before it leaves our unit." },
];

const testimonials = [
  { name: "Rekha Patil", city: "Indore", quote: "Ween ka washing powder daag chutkiyon mein saaf karta hai. Poore parivar ki pehli pasand ban gaya hai." },
  { name: "Sanjay Verma", city: "Bhopal", quote: "Dishwash liquid bahut kam matra mein bhi zyada jhaag deta hai — paisa vasool product." },
  { name: "Anita Sharma", city: "Ujjain", quote: "Delivery time pe aati hai aur packaging bhi mazboot hoti hai. Highly recommended!" },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollY, setScrollY] = useState(0);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const heroRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial((i) => (i + 1) % testimonials.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const allProducts = await getAllProducts();
        setProducts(allProducts);
      } catch (err) {
        console.error("Error fetching products:", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  const videoOpacity = Math.max(1 - scrollY / 500, 0);
  const videoScale = Math.max(1 - scrollY / 3000, 0.85);
  const categories = [...new Set(products.map(p => p.category))];

  if (loading) {
    return (
      <main className="min-h-screen bg-offwhite">
        <Navbar />
        <div className="flex items-center justify-center h-screen pt-20">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-olive border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted">Loading products...</p>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main className="overflow-x-hidden">
      <Navbar />
      <AIButton />

      {/* Hero Section with fixed video */}
      <section ref={heroRef} className="relative h-screen w-full overflow-hidden bg-forest">
        {/* Video - fixed position */}
        <div className="absolute inset-0 w-full h-full">
          <video
            className="w-full h-full object-cover"
            style={{ 
              opacity: videoOpacity, 
              transform: `scale(${videoScale})`,
              position: 'fixed',
              top: 0,
              left: 0,
              zIndex: 0,
            }}
            autoPlay
            muted
            loop
            playsInline
            poster="/images/hero-poster.jpg"
          >
            <source src="/videos/hero.mp4" type="video/mp4" />
          </video>
        </div>
        
        {/* Gradient overlay - fixed */}
        <div className="absolute inset-0 bg-gradient-to-b from-forest/70 via-forest/40 to-offwhite" style={{ position: 'fixed', zIndex: 1 }} />
        
        {/* Content - scrolls normally */}
        <div className="relative z-10 h-full max-w-[1280px] mx-auto px-6 flex flex-col items-start justify-center">
          <span className="glass text-offwhite text-xs font-heading font-semibold tracking-widest uppercase px-4 py-2 rounded-full mb-6">
            Samruddhi Group of Industries
          </span>
          <h1 className="font-heading font-extrabold text-white leading-[1.05] text-[42px] sm:text-[56px] md:text-[72px] max-w-3xl mb-6">
            Premium household <span className="glow-text">care</span>, at honest prices.
          </h1>
          <p className="text-offwhite/90 text-base md:text-lg max-w-xl mb-10">
            Bringing trusted washing powders, dishwash liquids and disinfectant
            cleaners to every Indian home — with the quality of a premium
            brand and the fairness of a family business.
          </p>
          <div className="flex flex-wrap gap-4">
            <a href={shopUrl} target="_blank" rel="noopener noreferrer" className="btn-pill">
              Shop Now
            </a>
            <a href="/ai" className="btn-outline !border-white !text-white hover:!bg-white hover:!text-forest">
              <Sparkles size={18} /> Ask WeenAI
            </a>
          </div>
        </div>
      </section>

      {/* Rest of the content scrolls normally */}
      <div className="relative z-20 bg-white">
        <section className="border-b border-black/5">
          <div className="max-w-[1280px] mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Truck, label: "Free delivery above ₹499" },
              { icon: RotateCcw, label: "7-day easy returns" },
              { icon: ShieldCheck, label: "100% secure payments" },
              { icon: MapPin, label: "All India delivery" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <item.icon className="text-olive shrink-0" size={22} />
                <span className="text-sm text-muted font-medium">{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {products.length > 0 ? (
          <>
            <section className="max-w-[1280px] mx-auto px-6 py-20">
              <div className="flex items-end justify-between mb-8">
                <div>
                  <p className="text-olive font-heading font-semibold uppercase tracking-widest text-xs mb-2">
                    Browse
                  </p>
                  <h2 className="font-heading font-extrabold text-[32px] md:text-[44px] text-charcoal">
                    Shop by Category
                  </h2>
                </div>
                <a href={shopUrl} target="_blank" rel="noopener noreferrer" className="hidden md:inline-block btn-outline !py-2 !px-6 text-sm">
                  View All
                </a>
              </div>

              <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 chat-scroll">
                {categories.slice(0, 8).map((category) => (
                  <a
                    key={category}
                    href={`${shopUrl}?category=${encodeURIComponent(category)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-lift shrink-0 min-w-[180px] bg-white rounded-2xl shadow-soft px-6 py-5 text-center"
                  >
                    <p className="font-heading font-semibold text-sm text-charcoal mb-1 line-clamp-2">{category}</p>
                    <p className="text-olive text-xs font-medium">{products.filter(p => p.category === category).length} items</p>
                  </a>
                ))}
              </div>
            </section>

            <section className="bg-white py-20">
              <div className="max-w-[1280px] mx-auto px-6">
                <p className="text-olive font-heading font-semibold uppercase tracking-widest text-xs mb-2">
                  Best Sellers
                </p>
                <h2 className="font-heading font-extrabold text-[32px] md:text-[44px] text-charcoal mb-10">
                  Loved by Households Across India
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                  {products.slice(0, 8).map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
                <div className="text-center mt-12">
                  <a href={shopUrl} target="_blank" rel="noopener noreferrer" className="btn-pill">
                    Explore Full Shop
                  </a>
                </div>
              </div>
            </section>
          </>
        ) : (
          <section className="py-20 text-center">
            <div className="max-w-[600px] mx-auto px-6">
              <p className="text-6xl mb-4">📦</p>
              <h2 className="font-heading font-extrabold text-2xl text-charcoal mb-2">No Products Found</h2>
              <p className="text-muted">Products will appear here once added to the database.</p>
            </div>
          </section>
        )}

        <section className="relative py-24 bg-offwhite overflow-hidden">
          <Leaf className="leaf-decor text-olive top-10 left-10 animate-float" size={80} />
          <Leaf className="leaf-decor text-mustard bottom-10 right-10 animate-float" size={100} />
          <div className="max-w-[1280px] mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
            <div className="relative grid grid-cols-2 gap-4">
              <img 
                src="/images/img1.png" 
                alt="Product 1" 
                className="rounded-2xl w-full aspect-[3/4] object-cover bg-forest/10"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.className = 'rounded-2xl bg-forest/10 aspect-[3/4]';
                }}
              />
              <img 
                src="/images/img2.png" 
                alt="Product 2" 
                className="rounded-2xl w-full aspect-square mt-10 object-cover bg-olive/20"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.className = 'rounded-2xl bg-olive/20 aspect-square mt-10';
                }}
              />
              <img 
                src="/images/img3.png" 
                alt="Product 3" 
                className="rounded-2xl w-full aspect-square col-span-2 object-cover bg-mustard/30"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.className = 'rounded-2xl bg-mustard/30 aspect-square col-span-2';
                }}
              />
            </div>
            <div>
              <p className="text-olive font-heading font-semibold uppercase tracking-widest text-xs mb-2">
                About Samruddhi Group of Industries
              </p>
              <h2 className="font-heading font-extrabold text-[32px] md:text-[44px] text-charcoal mb-6 leading-tight">
                Bringing premium household products to every Indian home
              </h2>
              <p className="text-muted text-base md:text-lg mb-8 leading-relaxed">
                We make high-quality household products accessible to every
                family across India, delivering trust, value and satisfaction
                with every order.
              </p>

              <div className="space-y-6">
                <div className="glass rounded-2xl p-6">
                  <h3 className="font-heading font-bold text-lg text-forest mb-2">🎯 Our Mission</h3>
                  <p className="text-sm text-muted leading-relaxed">
                    To make high-quality household products accessible to every
                    family across India, delivering trust, value, and
                    satisfaction with every order.
                  </p>
                </div>
                <div className="glass rounded-2xl p-6">
                  <h3 className="font-heading font-bold text-lg text-forest mb-2">🌟 Our Vision</h3>
                  <p className="text-sm text-muted leading-relaxed">
                    To become India&apos;s most loved local household brand — built
                    on transparency, quality, and genuine care for our
                    customers.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-24 bg-forest">
          <div className="max-w-[1280px] mx-auto px-6">
            <p className="text-mustard font-heading font-semibold uppercase tracking-widest text-xs mb-2 text-center">
              Why Choose Ween
            </p>
            <h2 className="font-heading font-extrabold text-[32px] md:text-[44px] text-white mb-14 text-center">
              Quality, Trust &amp; Value in Every Pack
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {whyChooseUs.map((item, i) => (
                <div key={i} className="glass rounded-2xl p-8 text-center">
                  <item.icon className="mx-auto text-mustard mb-4" size={32} />
                  <h4 className="font-heading font-bold text-white text-lg mb-2">{item.title}</h4>
                  <p className="text-offwhite/70 text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 bg-white">
          <div className="max-w-[800px] mx-auto px-6 text-center">
            <p className="text-olive font-heading font-semibold uppercase tracking-widest text-xs mb-2">
              Testimonials
            </p>
            <h2 className="font-heading font-extrabold text-[32px] md:text-[44px] text-charcoal mb-12">
              What Our Customers Say
            </h2>

            <div className="relative min-h-[180px]">
              {testimonials.map((t, i) => (
                <div
                  key={i}
                  className={`transition-opacity duration-700 ${
                    i === activeTestimonial ? "opacity-100" : "opacity-0 absolute inset-0"
                  }`}
                >
                  <p className="text-lg md:text-xl text-charcoal font-medium italic mb-6">&ldquo;{t.quote}&rdquo;</p>
                  <p className="font-heading font-semibold text-forest">{t.name}</p>
                  <p className="text-sm text-muted">{t.city}</p>
                </div>
              ))}
            </div>

            <div className="flex justify-center gap-2 mt-8">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveTestimonial(i)}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    i === activeTestimonial ? "bg-mustard" : "bg-black/10"
                  }`}
                  aria-label={`Show testimonial ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-gradient-to-r from-forest to-olive">
          <div className="max-w-[900px] mx-auto px-6 text-center">
            <h2 className="font-heading font-extrabold text-[28px] md:text-[40px] text-white mb-4">
              Ready to stock up on trusted household essentials?
            </h2>
            <p className="text-offwhite/85 mb-8">
              Shop the full Ween range or ask WeenAI to find exactly what you need.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href={shopUrl} target="_blank" rel="noopener noreferrer" className="btn-pill">
                Open getween.in
              </a>
              <a href="/ai" className="btn-outline !border-white !text-white hover:!bg-white hover:!text-forest">
                <Sparkles size={18} /> Ask WeenAI
              </a>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}










// "use client";

// import { useEffect, useRef, useState } from "react";
// import { getAllProducts } from "@/lib/productUtils";
// import Navbar from "@/components/Navbar";
// import Footer from "@/components/Footer";
// import AIButton from "@/components/AIButton";
// import ProductCard from "@/components/ProductCard";
// import { Truck, RotateCcw, ShieldCheck, MapPin, Sparkles, Leaf } from "lucide-react";

// const shopUrl = process.env.NEXT_PUBLIC_SHOP_URL || "https://getween.in";

// const whyChooseUs = [
//   { icon: Truck, title: "Fast, All-India Delivery", desc: "From Shajapur to your doorstep, tracked every step of the way." },
//   { icon: ShieldCheck, title: "Honest, Fair Pricing", desc: "Premium quality without the premium markup — every single time." },
//   { icon: RotateCcw, title: "7-Day Easy Returns", desc: "Not satisfied? Return it hassle-free within a week." },
//   { icon: Sparkles, title: "Quality You Can Trust", desc: "Every batch checked for consistency before it leaves our unit." },
// ];

// const testimonials = [
//   { name: "Rekha Patil", city: "Indore", quote: "Ween ka washing powder daag chutkiyon mein saaf karta hai. Poore parivar ki pehli pasand ban gaya hai." },
//   { name: "Sanjay Verma", city: "Bhopal", quote: "Dishwash liquid bahut kam matra mein bhi zyada jhaag deta hai — paisa vasool product." },
//   { name: "Anita Sharma", city: "Ujjain", quote: "Delivery time pe aati hai aur packaging bhi mazboot hoti hai. Highly recommended!" },
// ];

// export default function Home() {
//   const [products, setProducts] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [scrollY, setScrollY] = useState(0);
//   const [activeTestimonial, setActiveTestimonial] = useState(0);
//   const heroRef = useRef(null);

//   useEffect(() => {
//     const onScroll = () => setScrollY(window.scrollY);
//     window.addEventListener("scroll", onScroll, { passive: true });
//     return () => window.removeEventListener("scroll", onScroll);
//   }, []);

//   useEffect(() => {
//     const timer = setInterval(() => {
//       setActiveTestimonial((i) => (i + 1) % testimonials.length);
//     }, 4500);
//     return () => clearInterval(timer);
//   }, []);

//   useEffect(() => {
//     async function fetchProducts() {
//       setLoading(true);
//       try {
//         const allProducts = await getAllProducts();
//         setProducts(allProducts);
//       } catch (err) {
//         console.error("Error fetching products:", err);
//         setProducts([]);
//       } finally {
//         setLoading(false);
//       }
//     }
//     fetchProducts();
//   }, []);

//   const videoOpacity = Math.max(1 - scrollY / 500, 0);
//   const videoScale = Math.max(1 - scrollY / 3000, 0.85);
//   const categories = [...new Set(products.map(p => p.category))];

//   if (loading) {
//     return (
//       <main className="min-h-screen bg-offwhite">
//         <Navbar />
//         <div className="flex items-center justify-center h-screen pt-20">
//           <div className="text-center">
//             <div className="w-12 h-12 border-4 border-olive border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//             <p className="text-muted">Loading products...</p>
//           </div>
//         </div>
//         <Footer />
//       </main>
//     );
//   }

//   return (
//     <main className="overflow-x-hidden">
//       <Navbar />
//       <AIButton />

//       <section ref={heroRef} className="relative h-screen w-full overflow-hidden bg-forest">
//         <video
//           className="absolute inset-0 w-full h-full object-cover"
//           style={{ opacity: videoOpacity, transform: `scale(${videoScale})` }}
//           autoPlay
//           muted
//           loop
//           playsInline
//           poster="/images/hero-poster.jpg"
//         >
//           <source src="/videos/hero.mp4" type="video/mp4" />
//         </video>
//         <div className="absolute inset-0 bg-gradient-to-b from-forest/70 via-forest/40 to-offwhite" />

//         <div className="relative z-10 h-full max-w-[1280px] mx-auto px-6 flex flex-col items-start justify-center">
//           <span className="glass text-offwhite text-xs font-heading font-semibold tracking-widest uppercase px-4 py-2 rounded-full mb-6">
//             Samruddhi Group of Industries
//           </span>
//           <h1 className="font-heading font-extrabold text-white leading-[1.05] text-[42px] sm:text-[56px] md:text-[72px] max-w-3xl mb-6">
//             Premium household <span className="glow-text">care</span>, at honest prices.
//           </h1>
//           <p className="text-offwhite/90 text-base md:text-lg max-w-xl mb-10">
//             Bringing trusted washing powders, dishwash liquids and disinfectant
//             cleaners to every Indian home — with the quality of a premium
//             brand and the fairness of a family business.
//           </p>
//           <div className="flex flex-wrap gap-4">
//             <a href={shopUrl} target="_blank" rel="noopener noreferrer" className="btn-pill">
//               Shop Now
//             </a>
//             <a href="/ai" className="btn-outline !border-white !text-white hover:!bg-white hover:!text-forest">
//               <Sparkles size={18} /> Ask WeenAI
//             </a>
//           </div>
//         </div>
//       </section>

//       <section className="bg-white border-b border-black/5">
//         <div className="max-w-[1280px] mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
//           {[
//             { icon: Truck, label: "Free delivery above ₹499" },
//             { icon: RotateCcw, label: "7-day easy returns" },
//             { icon: ShieldCheck, label: "100% secure payments" },
//             { icon: MapPin, label: "All India delivery" },
//           ].map((item, i) => (
//             <div key={i} className="flex items-center gap-3">
//               <item.icon className="text-olive shrink-0" size={22} />
//               <span className="text-sm text-muted font-medium">{item.label}</span>
//             </div>
//           ))}
//         </div>
//       </section>

//       {products.length > 0 ? (
//         <>
//           <section className="max-w-[1280px] mx-auto px-6 py-20">
//             <div className="flex items-end justify-between mb-8">
//               <div>
//                 <p className="text-olive font-heading font-semibold uppercase tracking-widest text-xs mb-2">
//                   Browse
//                 </p>
//                 <h2 className="font-heading font-extrabold text-[32px] md:text-[44px] text-charcoal">
//                   Shop by Category
//                 </h2>
//               </div>
//               <a href={shopUrl} target="_blank" rel="noopener noreferrer" className="hidden md:inline-block btn-outline !py-2 !px-6 text-sm">
//                 View All
//               </a>
//             </div>

//             <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 chat-scroll">
//               {categories.slice(0, 8).map((category) => (
//                 <a
//                   key={category}
//                   href={`${shopUrl}?category=${encodeURIComponent(category)}`}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="card-lift shrink-0 min-w-[180px] bg-white rounded-2xl shadow-soft px-6 py-5 text-center"
//                 >
//                   <p className="font-heading font-semibold text-sm text-charcoal mb-1 line-clamp-2">{category}</p>
//                   <p className="text-olive text-xs font-medium">{products.filter(p => p.category === category).length} items</p>
//                 </a>
//               ))}
//             </div>
//           </section>

//           <section className="bg-white py-20">
//             <div className="max-w-[1280px] mx-auto px-6">
//               <p className="text-olive font-heading font-semibold uppercase tracking-widest text-xs mb-2">
//                 Best Sellers
//               </p>
//               <h2 className="font-heading font-extrabold text-[32px] md:text-[44px] text-charcoal mb-10">
//                 Loved by Households Across India
//               </h2>
//               <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
//                 {products.slice(0, 8).map((p) => (
//                   <ProductCard key={p.id} product={p} />
//                 ))}
//               </div>
//               <div className="text-center mt-12">
//                 <a href={shopUrl} target="_blank" rel="noopener noreferrer" className="btn-pill">
//                   Explore Full Shop
//                 </a>
//               </div>
//             </div>
//           </section>
//         </>
//       ) : (
//         <section className="py-20 text-center">
//           <div className="max-w-[600px] mx-auto px-6">
//             <p className="text-6xl mb-4">📦</p>
//             <h2 className="font-heading font-extrabold text-2xl text-charcoal mb-2">No Products Found</h2>
//             <p className="text-muted">Products will appear here once added to the database.</p>
//           </div>
//         </section>
//       )}

//       <section className="relative py-24 bg-offwhite overflow-hidden">
//         <Leaf className="leaf-decor text-olive top-10 left-10 animate-float" size={80} />
//         <Leaf className="leaf-decor text-mustard bottom-10 right-10 animate-float" size={100} />
//         <div className="max-w-[1280px] mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
//           <div className="relative grid grid-cols-2 gap-4">
//             <img 
//               src="/images/img1.png" 
//               alt="Product 1" 
//               className="rounded-2xl w-full aspect-[3/4] object-cover bg-forest/10"
//               onError={(e) => {
//                 e.target.style.display = 'none';
//                 e.target.parentElement.className = 'rounded-2xl bg-forest/10 aspect-[3/4]';
//               }}
//             />
//             <img 
//               src="/images/img2.png" 
//               alt="Product 2" 
//               className="rounded-2xl w-full aspect-square mt-10 object-cover bg-olive/20"
//               onError={(e) => {
//                 e.target.style.display = 'none';
//                 e.target.parentElement.className = 'rounded-2xl bg-olive/20 aspect-square mt-10';
//               }}
//             />
//             <img 
//               src="/images/img3.png" 
//               alt="Product 3" 
//               className="rounded-2xl w-full aspect-square col-span-2 object-cover bg-mustard/30"
//               onError={(e) => {
//                 e.target.style.display = 'none';
//                 e.target.parentElement.className = 'rounded-2xl bg-mustard/30 aspect-square col-span-2';
//               }}
//             />
//           </div>
//           <div>
//             <p className="text-olive font-heading font-semibold uppercase tracking-widest text-xs mb-2">
//               About Samruddhi Group of Industries
//             </p>
//             <h2 className="font-heading font-extrabold text-[32px] md:text-[44px] text-charcoal mb-6 leading-tight">
//               Bringing premium household products to every Indian home
//             </h2>
//             <p className="text-muted text-base md:text-lg mb-8 leading-relaxed">
//               We make high-quality household products accessible to every
//               family across India, delivering trust, value and satisfaction
//               with every order.
//             </p>

//             <div className="space-y-6">
//               <div className="glass rounded-2xl p-6">
//                 <h3 className="font-heading font-bold text-lg text-forest mb-2">🎯 Our Mission</h3>
//                 <p className="text-sm text-muted leading-relaxed">
//                   To make high-quality household products accessible to every
//                   family across India, delivering trust, value, and
//                   satisfaction with every order.
//                 </p>
//               </div>
//               <div className="glass rounded-2xl p-6">
//                 <h3 className="font-heading font-bold text-lg text-forest mb-2">🌟 Our Vision</h3>
//                 <p className="text-sm text-muted leading-relaxed">
//                   To become India&apos;s most loved local household brand — built
//                   on transparency, quality, and genuine care for our
//                   customers.
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       <section className="py-24 bg-forest">
//         <div className="max-w-[1280px] mx-auto px-6">
//           <p className="text-mustard font-heading font-semibold uppercase tracking-widest text-xs mb-2 text-center">
//             Why Choose Ween
//           </p>
//           <h2 className="font-heading font-extrabold text-[32px] md:text-[44px] text-white mb-14 text-center">
//             Quality, Trust &amp; Value in Every Pack
//           </h2>
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
//             {whyChooseUs.map((item, i) => (
//               <div key={i} className="glass rounded-2xl p-8 text-center">
//                 <item.icon className="mx-auto text-mustard mb-4" size={32} />
//                 <h4 className="font-heading font-bold text-white text-lg mb-2">{item.title}</h4>
//                 <p className="text-offwhite/70 text-sm leading-relaxed">{item.desc}</p>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       <section className="py-24 bg-white">
//         <div className="max-w-[800px] mx-auto px-6 text-center">
//           <p className="text-olive font-heading font-semibold uppercase tracking-widest text-xs mb-2">
//             Testimonials
//           </p>
//           <h2 className="font-heading font-extrabold text-[32px] md:text-[44px] text-charcoal mb-12">
//             What Our Customers Say
//           </h2>

//           <div className="relative min-h-[180px]">
//             {testimonials.map((t, i) => (
//               <div
//                 key={i}
//                 className={`transition-opacity duration-700 ${
//                   i === activeTestimonial ? "opacity-100" : "opacity-0 absolute inset-0"
//                 }`}
//               >
//                 <p className="text-lg md:text-xl text-charcoal font-medium italic mb-6">&ldquo;{t.quote}&rdquo;</p>
//                 <p className="font-heading font-semibold text-forest">{t.name}</p>
//                 <p className="text-sm text-muted">{t.city}</p>
//               </div>
//             ))}
//           </div>

//           <div className="flex justify-center gap-2 mt-8">
//             {testimonials.map((_, i) => (
//               <button
//                 key={i}
//                 onClick={() => setActiveTestimonial(i)}
//                 className={`w-2.5 h-2.5 rounded-full transition-colors ${
//                   i === activeTestimonial ? "bg-mustard" : "bg-black/10"
//                 }`}
//                 aria-label={`Show testimonial ${i + 1}`}
//               />
//             ))}
//           </div>
//         </div>
//       </section>

//       <section className="py-20 bg-gradient-to-r from-forest to-olive">
//         <div className="max-w-[900px] mx-auto px-6 text-center">
//           <h2 className="font-heading font-extrabold text-[28px] md:text-[40px] text-white mb-4">
//             Ready to stock up on trusted household essentials?
//           </h2>
//           <p className="text-offwhite/85 mb-8">
//             Shop the full Ween range or ask WeenAI to find exactly what you need.
//           </p>
//           <div className="flex flex-wrap justify-center gap-4">
//             <a href={shopUrl} target="_blank" rel="noopener noreferrer" className="btn-pill">
//               Open getween.in
//             </a>
//             <a href="/ai" className="btn-outline !border-white !text-white hover:!bg-white hover:!text-forest">
//               <Sparkles size={18} /> Ask WeenAI
//             </a>
//           </div>
//         </div>
//       </section>

//       <Footer />
//     </main>
//   );
// }









