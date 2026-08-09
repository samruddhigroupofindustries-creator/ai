"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Sparkles, Menu, X } from "lucide-react";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-white/95 backdrop-blur-md shadow-lg py-3" : "bg-transparent py-6"
      }`}
    >
      <nav className="max-w-[1280px] mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <img 
            src="/images/logo.png" 
            alt="Ween Logo" 
            className="h-10 w-auto object-contain"
            onError={(e) => {
              e.target.style.display = 'none';
              const parent = e.target.parentElement;
              const fallback = document.createElement('span');
              fallback.className = 'font-heading font-extrabold text-2xl text-forest';
              fallback.innerHTML = 'Ween<span class="text-mustard">.</span>';
              parent.appendChild(fallback);
            }}
          />
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="font-heading font-medium text-charcoal hover:text-olive transition-colors text-base"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <a
            href={process.env.NEXT_PUBLIC_SHOP_URL || "https://getween.in"}
            target="_blank"
            rel="noopener noreferrer"
            className="border-2 border-[#1e1e1e] text-[#1e1e1e] font-semibold py-2 px-5 rounded-full text-sm transition hover:bg-[#1e1e1e] hover:text-white"
          >
            Shop Now
          </a>
          <Link href="/ai" className="bg-[#f5b342] text-[#1e2b2b] font-bold py-2 px-5 rounded-full text-sm transition hover:bg-[#e6a43a] hover:scale-105 shadow-lg inline-flex items-center gap-1.5">
            <Sparkles size={16} /> Ask WeenAI
          </Link>
        </div>

        <button className="md:hidden text-forest" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden bg-white/95 backdrop-blur-md mt-3 mx-4 rounded-2xl p-6 flex flex-col gap-4 shadow-lg">
          {links.map((l) => (
            <Link 
              key={l.href} 
              href={l.href} 
              onClick={() => setOpen(false)} 
              className="font-heading font-medium text-charcoal hover:text-olive transition-colors text-base"
            >
              {l.label}
            </Link>
          ))}
          <a 
            href={process.env.NEXT_PUBLIC_SHOP_URL || "https://getween.in"} 
            className="border-2 border-[#1e1e1e] text-[#1e1e1e] font-semibold py-2.5 px-5 rounded-full text-sm text-center transition hover:bg-[#1e1e1e] hover:text-white"
          >
            Shop Now
          </a>
          <Link 
            href="/ai" 
            onClick={() => setOpen(false)} 
            className="bg-[#f5b342] text-[#1e2b2b] font-bold py-2.5 px-5 rounded-full text-sm text-center transition hover:bg-[#e6a43a] inline-flex items-center justify-center gap-1.5"
          >
            <Sparkles size={16} /> Ask WeenAI
          </Link>
        </div>
      )}
    </header>
  );
}



// "use client";

// import Link from "next/link";
// import { useEffect, useState } from "react";
// import { Sparkles, Menu, X } from "lucide-react";

// const links = [
//   { href: "/", label: "Home" },
//   { href: "/about", label: "About" },
//   { href: "/contact", label: "Contact" },
// ];

// export default function Navbar() {
//   const [scrolled, setScrolled] = useState(false);
//   const [open, setOpen] = useState(false);

//   useEffect(() => {
//     const onScroll = () => setScrolled(window.scrollY > 40);
//     window.addEventListener("scroll", onScroll);
//     return () => window.removeEventListener("scroll", onScroll);
//   }, []);

//   return (
//     <header
//       className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
//         scrolled ? "glass shadow-soft py-3" : "bg-transparent py-6"
//       }`}
//     >
//       <nav className="max-w-[1280px] mx-auto px-6 flex items-center justify-between">
//         <Link href="/" className="font-heading font-extrabold text-2xl text-forest">
//           Ween<span className="text-mustard">.</span>
//         </Link>

//         <div className="hidden md:flex items-center gap-8">
//           {links.map((l) => (
//             <Link
//               key={l.href}
//               href={l.href}
//               className="font-heading font-medium text-charcoal hover:text-olive transition-colors"
//             >
//               {l.label}
//             </Link>
//           ))}
//         </div>

//         <div className="hidden md:flex items-center gap-3">
//           <a
//             href={process.env.NEXT_PUBLIC_SHOP_URL || "https://getween.in"}
//             target="_blank"
//             rel="noopener noreferrer"
//             className="btn-outline !py-2 !px-5 text-sm"
//           >
//             Shop Now
//           </a>
//           <Link href="/ai" className="btn-pill !py-2 !px-5 text-sm animate-glowPulse">
//             <Sparkles size={16} /> Ask WeenAI
//           </Link>
//         </div>

//         <button className="md:hidden text-forest" onClick={() => setOpen(!open)} aria-label="Toggle menu">
//           {open ? <X /> : <Menu />}
//         </button>
//       </nav>

//       {open && (
//         <div className="md:hidden glass mt-3 mx-4 rounded-2xl p-6 flex flex-col gap-4">
//           {links.map((l) => (
//             <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="font-heading font-medium">
//               {l.label}
//             </Link>
//           ))}
//           <a href={process.env.NEXT_PUBLIC_SHOP_URL || "https://getween.in"} className="btn-outline text-center">
//             Shop Now
//           </a>
//           <Link href="/ai" onClick={() => setOpen(false)} className="btn-pill text-center">
//             <Sparkles size={16} className="inline mr-1" /> Ask WeenAI
//           </Link>
//         </div>
//       )}
//     </header>
//   );
// }
