"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { getAllProducts, getProductBySlug } from "@/lib/productUtils";
import { getAIResponse } from "@/lib/ai";
import ProductCard from "@/components/ProductCard";
import { ArrowLeft, Send, Sparkles, Mic, MicOff } from "lucide-react";

const shopUrl = process.env.NEXT_PUBLIC_SHOP_URL || "https://getween.in";

function AIChat() {
  const searchParams = useSearchParams();
  const productSlug = searchParams.get("product");
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "🌟 *Welcome to WeenAI!*\n\nI can help you find products, check prices, and more!\n\n💡 *Try:*\n• \"washing powder dikhao\"\n• \"dishwash liquid price\"\n• \"black phenyl available\"\n\n🤖 What are you looking for?",
      products: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    async function loadProducts() {
      try {
        const all = await getAllProducts();
        setProducts(all);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  useEffect(() => {
    if (!productSlug || loading) return;
    async function loadSingleProduct() {
      setThinking(true);
      try {
        const p = await getProductBySlug(productSlug);
        if (p) {
          setMessages(m => [...m, {
            role: "assistant",
            text: `✅ *${p.name}*\n💰 Price: ₹${p.price}\n📦 Stock: ${p.stoc > 0 ? `✅ ${p.stoc} available` : '❌ Out of stock'}\n\n👉 Click below to buy!`,
            products: [p]
          }]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setThinking(false);
      }
    }
    loadSingleProduct();
  }, [productSlug, loading]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  const toggleVoiceInput = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'hi-IN';
      recognition.continuous = false;
      recognition.interimResults = false;
      
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
        setTimeout(() => {
          if (transcript.trim()) {
            handleSend(new Event('submit'));
          }
        }, 500);
      };
      recognition.start();
    } else {
      alert('Voice input not supported');
    }
  };

  async function handleSend(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading || thinking) return;

    setMessages(m => [...m, { role: "user", text, products: [] }]);
    setInput("");
    setThinking(true);

    try {
      const response = await getAIResponse(text, products);
      setMessages(m => [...m, {
        role: "assistant",
        text: response.text,
        products: response.products || []
      }]);
    } catch (err) {
      console.error(err);
      setMessages(m => [...m, {
        role: "assistant",
        text: "❌ Something went wrong. Please try again.",
        products: []
      }]);
    } finally {
      setThinking(false);
    }
  }

  if (loading) {
    return (
      <div className="h-screen w-screen bg-forest flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-mustard border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-offwhite">Loading WeenAI...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-forest flex flex-col">
      {/* Background */}
      <div className="pointer-events-none absolute -top-40 -left-40 w-96 h-96 rounded-full bg-olive/30 blur-3xl animate-float" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 w-[28rem] h-[28rem] rounded-full bg-mustard/30 blur-3xl animate-float" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-3 sm:px-6 py-3 sm:py-5 glass">
        <Link href="/" className="flex items-center gap-1.5 sm:gap-2 text-offwhite hover:text-mustard transition-colors">
          <ArrowLeft size={16} className="sm:w-[18px] sm:h-[18px]" /> 
          <span className="text-xs sm:text-sm font-heading font-medium">Back</span>
        </Link>
        <h1 className="font-heading font-extrabold text-sm sm:text-xl glow-text flex items-center gap-1.5 sm:gap-2">
          <Sparkles size={14} className="sm:w-5 sm:h-5 text-mustard" /> 
          <span className="hidden xs:inline">WeenAI</span>
          <span className="xs:hidden">AI</span>
          <span className="text-[8px] sm:text-[10px] bg-mustard/20 text-mustard px-1.5 sm:px-2 py-0.5 rounded-full whitespace-nowrap">Smart</span>
        </h1>
        <a href={shopUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] sm:text-xs font-heading font-semibold text-offwhite/60 hover:text-mustard transition-colors hidden xs:block">
          getween.in ↗
        </a>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="relative z-10 flex-1 overflow-y-auto chat-scroll px-3 sm:px-6 md:px-8 py-3 sm:py-8">
        <div className="max-w-3xl mx-auto flex flex-col gap-3 sm:gap-6">
          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[92%] sm:max-w-[85%] ${m.role === "user" ? "items-end" : "items-start"} flex flex-col gap-2 sm:gap-3`}>
                  <div
                    className={`rounded-2xl px-3.5 sm:px-5 py-2 sm:py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-mustard text-charcoal rounded-br-sm"
                        : "glass text-offwhite rounded-bl-sm"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.products?.length > 0 && (
                    <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-3 chat-scroll max-w-[90vw] sm:max-w-[70vw] px-1">
                      {m.products.map((p) => (
                        <div key={p.id} className="flex-shrink-0 w-[130px] xs:w-[150px] sm:w-[180px] md:w-[200px]">
                          <ProductCard product={p} compact />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {thinking && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
              <div className="glass rounded-2xl px-3.5 sm:px-5 py-2 sm:py-3 flex gap-1 rounded-bl-sm">
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-mustard animate-bounce"
                    style={{ animationDelay: `${d * 0.15}s` }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="relative z-10 px-3 sm:px-6 md:px-8 py-2.5 sm:py-5 glass">
        <div className="max-w-3xl mx-auto flex items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            onClick={toggleVoiceInput}
            className={`p-2 sm:p-3 rounded-full flex-shrink-0 transition-colors ${
              isListening 
                ? 'bg-red-500 text-white animate-pulse' 
                : 'glass text-offwhite hover:bg-white/20'
            }`}
            aria-label="Voice input"
          >
            {isListening ? <MicOff size={14} className="sm:w-5 sm:h-5" /> : <Mic size={14} className="sm:w-5 sm:h-5" />}
          </button>
          
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isListening ? "🎤 Listening..." : "Type your message..."}
            className="flex-1 bg-white/90 rounded-full px-3.5 sm:px-5 py-2 sm:py-3 text-xs sm:text-sm text-charcoal outline-none focus:ring-2 focus:ring-mustard min-w-[60px]"
            disabled={loading || thinking || isListening}
          />
          
          <button
            type="submit"
            className="p-2 sm:p-3 rounded-full bg-mustard flex items-center justify-center text-charcoal hover:bg-mustard-dark transition-colors shrink-0 disabled:opacity-50"
            aria-label="Send message"
            disabled={loading || thinking || !input.trim()}
          >
            <Send size={14} className="sm:w-5 sm:h-5" />
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AIPage() {
  return (
    <Suspense fallback={<div className="h-screen w-screen bg-forest flex items-center justify-center"><p className="text-offwhite">Loading...</p></div>}>
      <AIChat />
    </Suspense>
  );
}