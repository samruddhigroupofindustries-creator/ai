import Link from "next/link";
import { Phone, Mail, MapPin, Instagram, MessageCircle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-forest text-offwhite">
      <div className="max-w-[1280px] mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div>
          <h3 className="font-heading font-extrabold text-2xl mb-3">
            Ween<span className="text-mustard">.</span>
          </h3>
          <p className="text-sm text-offwhite/70 leading-relaxed">
            Samruddhi Group of Industries — premium quality household products
            delivered to your doorstep across India.
          </p>
          <div className="flex gap-3 mt-5">
            <a
              href="https://wa.me/919425940136"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-mustard hover:text-charcoal transition-colors"
              aria-label="Chat on WhatsApp"
            >
              <MessageCircle size={18} />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-mustard hover:text-charcoal transition-colors"
              aria-label="Follow on Instagram"
            >
              <Instagram size={18} />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-heading font-semibold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm text-offwhite/80">
            <li>
              <a href={process.env.NEXT_PUBLIC_SHOP_URL || "https://getween.in"}>🛍️ Shop</a>
            </li>
            <li>
              <a href={`${process.env.NEXT_PUBLIC_SHOP_URL || "https://getween.in"}/orders`}>📦 My Orders</a>
            </li>
            <li>
              <Link href="/about">ℹ️ About</Link>
            </li>
            <li>
              <Link href="/contact">📞 Contact</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-heading font-semibold mb-4">Policies</h4>
          <ul className="space-y-2 text-sm text-offwhite/80">
            <li>Privacy Policy</li>
            <li>Terms &amp; Conditions</li>
            <li>Return Policy</li>
            <li>Shipping Info</li>
          </ul>
        </div>

        <div>
          <h4 className="font-heading font-semibold mb-4">Contact</h4>
          <ul className="space-y-3 text-sm text-offwhite/80">
            <li className="flex items-center gap-2">
              <Phone size={16} className="text-mustard" /> +91 94259 40136
            </li>
            <li className="flex items-center gap-2">
              <Mail size={16} className="text-mustard" /> samruddhigroupofindustries@gmail.com
            </li>
            <li className="flex items-start gap-2">
              <MapPin size={16} className="text-mustard mt-1" /> AB Road, Shajapur, Madhya Pradesh, India
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6 text-center text-xs text-offwhite/60">
        © 2026 Ween by Samruddhi Group of Industries · All rights reserved · UPI, COD accepted 🏦 💳 📱
      </div>
    </footer>
  );
}
