"use client";

import { useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Leaf, Sparkles, ShieldCheck, Truck, RotateCcw, MapPin } from "lucide-react";
import Link from "next/link";

const shopUrl = process.env.NEXT_PUBLIC_SHOP_URL || "https://getween.in";

const whyChooseUs = [
  { icon: Truck, title: "Fast, All-India Delivery", desc: "From Shajapur to your doorstep, tracked every step of the way." },
  { icon: ShieldCheck, title: "Honest, Fair Pricing", desc: "Premium quality without the premium markup — every single time." },
  { icon: RotateCcw, title: "7-Day Easy Returns", desc: "Not satisfied? Return it hassle-free within a week." },
  { icon: Sparkles, title: "Quality You Can Trust", desc: "Every batch checked for consistency before it leaves our unit." },
];

export default function AboutPage() {
  const [scrollY, setScrollY] = useState(0);
  const heroRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const videoOpacity = Math.max(1 - scrollY / 500, 0);
  const videoScale = Math.max(1 - scrollY / 3000, 0.85);

  return (
    <main className="overflow-x-hidden">
      <Navbar />

      <section ref={heroRef} className="relative h-[70vh] min-h-[500px] w-full overflow-hidden bg-[#1e2b2b]">
        <video
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: videoOpacity, transform: `scale(${videoScale})` }}
          autoPlay
          muted
          loop
          playsInline
          poster="/images/hero-poster.jpg"
        >
          <source src="/videos/hero.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-[#1e2b2b]/70 via-[#1e2b2b]/40 to-[#f9f7f4]" />

        <div className="relative z-10 h-full max-w-[1280px] mx-auto px-6 flex flex-col items-center justify-center text-center">
          <span className="bg-white/10 backdrop-blur-sm text-[#f9f7f4] text-xs font-heading font-semibold tracking-widest uppercase px-4 py-2 rounded-full mb-6 border border-white/10">
            About Us
          </span>
          <h1 className="font-heading font-extrabold text-white leading-[1.05] text-[42px] sm:text-[56px] md:text-[72px] max-w-4xl mb-6">
            Samruddhi Group of <span className="text-[#f5b342]" style={{ textShadow: "0 0 20px rgba(245,179,66,0.3)" }}>Industries</span>
          </h1>
          <p className="text-[#f9f7f4]/90 text-base md:text-lg max-w-2xl">
            Bringing premium household products to every Indian home with trust, quality, and value.
          </p>
        </div>
      </section>

      <section className="relative py-24 bg-[#f9f7f4] overflow-hidden">
        <Leaf className="absolute text-[#5a7a5a]/20 top-10 left-10" size={80} style={{ animation: "float 6s infinite alternate" }} />
        <Leaf className="absolute text-[#f5b342]/20 bottom-10 right-10" size={100} style={{ animation: "float 6s infinite alternate 1s" }} />
        
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-[#5a7a5a] font-heading font-semibold uppercase tracking-widest text-xs mb-2">
              Our Story
            </p>
            <h2 className="font-heading font-extrabold text-[32px] md:text-[44px] text-[#1e1e1e] mb-4">
              Building Trust, One Home at a Time
            </h2>
            <p className="text-gray-600 max-w-3xl mx-auto text-base md:text-lg leading-relaxed">
              Samruddhi Group of Industries was founded with a simple mission: to provide high-quality 
              household products to every Indian family at honest prices. From our manufacturing unit 
              in Shajapur to your doorstep, we ensure premium quality without the premium markup.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="relative grid grid-cols-2 gap-4">
                <img src="/images/img1.png" alt="Manufacturing" className="rounded-2xl w-full aspect-[3/4] object-cover bg-[#1e2b2b]/10" />
                <img src="/images/img2.png" alt="Quality Check" className="rounded-2xl w-full aspect-square mt-10 object-cover bg-[#5a7a5a]/20" />
                <img src="/images/img3.png" alt="Products" className="rounded-2xl w-full aspect-square col-span-2 object-cover bg-[#f5b342]/30" />
              </div>
            </div>
            <div>
              <h3 className="font-heading font-extrabold text-[28px] md:text-[32px] text-[#1e1e1e] mb-4">
                Quality That Speaks for Itself
              </h3>
              <p className="text-gray-600 text-base leading-relaxed mb-6">
                Every product that leaves our facility undergoes rigorous quality checks to ensure 
                consistency and excellence. We believe in transparency, fair pricing, and genuine 
                care for our customers.
              </p>
              <div className="space-y-4">
                {whyChooseUs.map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <item.icon className="text-[#5a7a5a] shrink-0 mt-1" size={22} />
                    <div>
                      <h4 className="font-heading font-bold text-[#1e2b2b]">{item.title}</h4>
                      <p className="text-sm text-gray-600">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-[#1e2b2b]">
        <div className="max-w-[1280px] mx-auto px-6">
          <p className="text-[#f5b342] font-heading font-semibold uppercase tracking-widest text-xs mb-2 text-center">
            Our Commitment
          </p>
          <h2 className="font-heading font-extrabold text-[32px] md:text-[44px] text-white mb-14 text-center">
            Mission &amp; Vision
          </h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-10 text-center border border-white/5">
              <div className="text-5xl mb-4">🎯</div>
              <h3 className="font-heading font-bold text-2xl text-white mb-3">Our Mission</h3>
              <p className="text-[#f9f7f4]/80 leading-relaxed">
                To make high-quality household products accessible to every family across India, 
                delivering trust, value, and satisfaction with every order.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-10 text-center border border-white/5">
              <div className="text-5xl mb-4">🌟</div>
              <h3 className="font-heading font-bold text-2xl text-white mb-3">Our Vision</h3>
              <p className="text-[#f9f7f4]/80 leading-relaxed">
                To become India&apos;s most loved local household brand — built on transparency, 
                quality, and genuine care for our customers.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="max-w-[900px] mx-auto px-6 text-center">
          <p className="text-[#5a7a5a] font-heading font-semibold uppercase tracking-widest text-xs mb-2">
            Why Choose Us
          </p>
          <h2 className="font-heading font-extrabold text-[32px] md:text-[44px] text-[#1e1e1e] mb-12">
            Ween is Built Different
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyChooseUs.map((item, i) => (
              <div key={i} className="bg-[#f9f7f4] rounded-2xl p-8 text-center">
                <item.icon className="mx-auto text-[#5a7a5a] mb-4" size={32} />
                <h4 className="font-heading font-bold text-[#1e2b2b] text-lg mb-2">{item.title}</h4>
                <p className="text-gray-600 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-r from-[#1e2b2b] to-[#5a7a5a]">
        <div className="max-w-[900px] mx-auto px-6 text-center">
          <h2 className="font-heading font-extrabold text-[28px] md:text-[40px] text-white mb-4">
            Experience the Ween Difference
          </h2>
          <p className="text-[#f9f7f4]/85 mb-8">
            Shop our range of trusted household products and see why families across India choose Ween.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href={shopUrl} target="_blank" rel="noopener noreferrer" className="bg-[#f5b342] text-[#1e2b2b] font-bold px-8 py-3.5 rounded-full transition hover:bg-[#e6a43a] hover:scale-105 shadow-lg inline-flex items-center gap-2">
              Shop Now
            </a>
            <Link href="/" className="border-2 border-white text-white font-semibold px-7 py-3 rounded-full transition hover:bg-white hover:text-[#1e2b2b] flex items-center gap-2">
              Back to Home
            </Link>
          </div>
        </div>
      </section>

      <Footer />

      <style jsx global>{`
        @keyframes float {
          0% { transform: translateY(0) rotate(0deg); }
          100% { transform: translateY(-20px) rotate(6deg); }
        }
      `}</style>
    </main>
  );
}