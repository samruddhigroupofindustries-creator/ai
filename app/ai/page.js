"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import ProductCard from "@/components/ProductCard";
import { sampleProducts } from "@/lib/sampleProducts";
import { ArrowLeft, Send, Sparkles } from "lucide-react";

const shopUrl = process.env.NEXT_PUBLIC_SHOP_URL || "https://getween.in";

// Very small, dependable "understanding" layer.
// It looks for product / category words in what the user typed and matches
// them against whatever is in Firestore. No external AI API key needed —
// this is the "Firestore-only AI" the brief asked for.
function findMatches(text, products) {
  const q = text.toLowerCase();
  const words = q.split(/\s+/).filter((w) => w.length > 2);

  const scored = products.map((p) => {
    const haystack = `${p.name} ${p.category}`.toLowerCase();
    let score = 0;
    words.forEach((w) => {
      if (haystack.includes(w)) score += 1;
    });
    return { product: p, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((s) => s.product);
}

function replyFor(userText, matches) {
  if (matches.length === 0) {
    return "Mujhe abhi is naam se koi product nahi mila. Aap try kar sakte hain: 'washing powder', 'dishwash liquid', 'black phenyl', ya 'floor cleaner'.";
  }
  if (matches.length === 1) {
    return `Ji haan, yeh raha — ${matches[0].name}, ₹${matches[0].price} mein available hai. Neeche card par click karke seedha order kar sakte hain.`;
  }
  return `Yeh rahe aapke liye kuch options — sabse achha match sabse upar hai. Jo pasand aaye us par click karke order karein.`;
}

function AIChat() {
  const searchParams = useSearchParams();
  const productId = searchParams.get("product");

  const [products, setProducts] = useState(sampleProducts);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Namaste! Main WeenAI hoon 👋 Aap mujhse Ween ke kisi bhi product ke baare mein pooch sakte hain — jaise 'washing powder dikhao' ya 'dishwash liquid ka price kya hai'.",
      products: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef(null);

  // Load full product catalogue from Firestore once.
  useEffect(() => {
    async function loadProducts() {
      try {
        const snap = await getDocs(collection(db, "products"));
        if (!snap.empty) {
          setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      } catch (err) {
        console.warn("Using sample products (Firestore not reachable):", err.message);
      }
    }
    loadProducts();
  }, []);

  // If the page was opened as /ai?product=DOC_ID, fetch that exact
  // document from Firestore and show it immediately in the chat.
  useEffect(() => {
    if (!productId) return;
    async function loadSingleProduct() {
      setThinking(true);
      try {
        const ref = doc(db, "products", productId);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const product = { id: snap.id, ...snap.data() };
          setMessages((m) => [
            ...m,
            {
              role: "assistant",
              text: `Aapne is product ke baare mein poocha tha — yeh raha!`,
              products: [product],
            },
          ]);
        } else {
          setMessages((m) => [
            ...m,
            { role: "assistant", text: "Yeh product ab available nahi hai.", products: [] },
          ]);
        }
      } catch (err) {
        console.warn("Could not load product from URL:", err.message);
      } finally {
        setThinking(false);
      }
    }
    loadSingleProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  function handleSend(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;

    setMessages((m) => [...m, { role: "user", text, products: [] }]);
    setInput("");
    setThinking(true);

    // Small delay purely for a natural "thinking" feel.
    setTimeout(() => {
      const matches = findMatches(text, products);
      setMessages((m) => [
        ...m,
        { role: "assistant", text: replyFor(text, matches), products: matches },
      ]);
      setThinking(false);
    }, 500);
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-forest flex flex-col">
      {/* Ambient glow blobs */}
      <div className="pointer-events-none absolute -top-40 -left-40 w-96 h-96 rounded-full bg-olive/30 blur-3xl animate-float" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 w-[28rem] h-[28rem] rounded-full bg-mustard/30 blur-3xl animate-float" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 glass">
        <Link href="/" className="flex items-center gap-2 text-offwhite hover:text-mustard transition-colors">
          <ArrowLeft size={18} /> <span className="text-sm font-heading font-medium">Back</span>
        </Link>
        <h1 className="font-heading font-extrabold text-xl glow-text flex items-center gap-2">
          <Sparkles size={20} className="text-mustard" /> WeenAI
        </h1>
        <a
          href={shopUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-heading font-semibold text-offwhite/80 hover:text-mustard transition-colors hidden sm:block"
        >
          getween.in ↗
        </a>
      </header>

      {/* Chat area */}
      <div ref={scrollRef} className="relative z-10 flex-1 overflow-y-auto chat-scroll px-4 sm:px-8 py-8">
        <div className="max-w-[720px] mx-auto flex flex-col gap-6">
          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[85%] ${m.role === "user" ? "items-end" : "items-start"} flex flex-col gap-3`}>
                  <div
                    className={`rounded-2xl px-5 py-3 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "bg-mustard text-charcoal rounded-br-sm"
                        : "glass text-offwhite rounded-bl-sm"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.products?.length > 0 && (
                    <div className="flex gap-4 overflow-x-auto chat-scroll pb-2 -mx-1 px-1">
                      {m.products.map((p) => (
                        <ProductCard key={p.id} product={p} compact />
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {thinking && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
              <div className="glass rounded-2xl px-5 py-3 flex gap-1 rounded-bl-sm">
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    className="w-2 h-2 rounded-full bg-mustard animate-bounce"
                    style={{ animationDelay: `${d * 0.15}s` }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="relative z-10 px-4 sm:px-8 py-5 glass">
        <div className="max-w-[720px] mx-auto flex items-center gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type here… e.g. 'show me washing powder'"
            className="flex-1 bg-white/90 rounded-full px-5 py-3 text-sm text-charcoal outline-none focus:ring-2 focus:ring-mustard"
          />
          <button
            type="submit"
            className="w-11 h-11 rounded-full bg-mustard flex items-center justify-center text-charcoal hover:bg-mustard-dark transition-colors shrink-0"
            aria-label="Send message"
          >
            <Send size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AIPage() {
  return (
    <Suspense fallback={<div className="h-screen w-screen bg-forest" />}>
      <AIChat />
    </Suspense>
  );
}
