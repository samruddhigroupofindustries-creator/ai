"use client";

import { Suspense, useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { getAllProducts, getProductBySlug } from "@/lib/productUtils";
import { getAIResponse } from "@/lib/ai";
import ProductCard from "@/components/ProductCard";
import { ArrowLeft, Send, Sparkles, Mic, MicOff, StopCircle } from "lucide-react";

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
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const scrollRef = useRef(null);
  const abortControllerRef = useRef(null);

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
            text: `✅ *${p.name}*\n💰 Price: ₹${p.price}\n📦 Stock: ${p.stock > 0 ? `✅ ${p.stock} available` : '❌ Out of stock'}\n\n👉 Click below to buy!`,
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
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, thinking, streamingText]);

  const toggleVoiceInput = useCallback(() => {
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
      alert('Voice input not supported in this browser');
    }
  }, []);

  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
    setThinking(false);
    
    if (streamingText) {
      setMessages(m => {
        const lastMsg = m[m.length - 1];
        if (lastMsg && lastMsg.streaming) {
          const newMessages = [...m];
          newMessages[newMessages.length - 1] = {
            role: "assistant",
            text: streamingText + "\n\n⏹️ *Stopped*",
            products: [],
          };
          return newMessages;
        }
        return m;
      });
      setStreamingText("");
    }
  }, [streamingText]);

  async function handleSend(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading || thinking || isStreaming) return;

    setMessages(m => [...m, { role: "user", text, products: [] }]);
    setInput("");
    setThinking(true);
    setIsStreaming(true);
    setStreamingText("");

    setMessages(m => [...m, { 
      role: "assistant", 
      text: "", 
      products: [],
      streaming: true 
    }]);

    abortControllerRef.current = new AbortController();

    try {
      let fullText = '';

      const response = await getAIResponse(
        text, 
        products, 
        (chunk) => {
          fullText += chunk;
          setStreamingText(fullText);
          
          setMessages(m => {
            const newMessages = [...m];
            const lastIndex = newMessages.length - 1;
            if (newMessages[lastIndex]?.streaming) {
              newMessages[lastIndex] = {
                ...newMessages[lastIndex],
                text: fullText,
              };
            }
            return newMessages;
          });
        },
        abortControllerRef.current.signal
      );

      setMessages(m => {
        const newMessages = [...m];
        const lastIndex = newMessages.length - 1;
        if (newMessages[lastIndex]?.streaming) {
          newMessages[lastIndex] = {
            role: "assistant",
            text: response.text || fullText || "Here's what I found!",
            products: response.products || [],
          };
        }
        return newMessages;
      });

      setStreamingText("");
      setIsStreaming(false);
      setThinking(false);
      abortControllerRef.current = null;

    } catch (err) {
      console.error('AI Error:', err);
      
      if (err.name === 'AbortError') {
        if (streamingText) {
          setMessages(m => {
            const newMessages = [...m];
            const lastIndex = newMessages.length - 1;
            if (newMessages[lastIndex]?.streaming) {
              newMessages[lastIndex] = {
                role: "assistant",
                text: streamingText + "\n\n⏹️ *Stopped*",
                products: [],
              };
            }
            return newMessages;
          });
        }
      } else {
        setMessages(m => {
          const newMessages = [...m];
          const lastIndex = newMessages.length - 1;
          if (newMessages[lastIndex]?.streaming) {
            newMessages[lastIndex] = {
              role: "assistant",
              text: "❌ Sorry, I encountered an error. Please try again.",
              products: [],
            };
          }
          return newMessages;
        });
      }
      
      setStreamingText("");
      setIsStreaming(false);
      setThinking(false);
      abortControllerRef.current = null;
    }
  }

  if (loading) {
    return (
      <div className="h-screen w-screen bg-[#1e2b2b] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#f5b342] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#f9f7f4] font-heading">Loading WeenAI...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#1e2b2b] flex flex-col">
      {/* Background decorations */}
      <div className="pointer-events-none absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#5a7a5a]/30 blur-3xl animate-float" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 w-[28rem] h-[28rem] rounded-full bg-[#f5b342]/30 blur-3xl animate-float" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 bg-white/10 backdrop-blur-sm border-b border-white/10">
        <Link 
          href="/" 
          className="flex items-center gap-2 text-[#f9f7f4] hover:text-[#f5b342] transition-colors"
        >
          <ArrowLeft size={18} />
          <span className="text-sm font-heading font-medium">Back</span>
        </Link>
        
        <h1 className="font-heading font-extrabold text-xl flex items-center gap-2 text-white">
          <Sparkles size={20} className="text-[#f5b342]" />
          <span>WeenAI</span>
          <span className="text-[10px] bg-[#f5b342]/20 text-[#f5b342] px-2 py-0.5 rounded-full">
            {isStreaming ? 'Streaming...' : 'Smart'}
          </span>
        </h1>
        
        <a 
          href={shopUrl} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-xs font-heading font-semibold text-[#f9f7f4]/60 hover:text-[#f5b342] transition-colors hidden sm:block"
        >
          getween.in ↗
        </a>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-6 md:px-8 py-4 sm:py-8">
        <div className="max-w-3xl mx-auto flex flex-col gap-4 sm:gap-6">
          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[85%] ${m.role === "user" ? "items-end" : "items-start"} flex flex-col gap-2 sm:gap-3`}>
                  <div
                    className={`rounded-2xl px-4 sm:px-5 py-2.5 sm:py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-[#f5b342] text-[#1e2b2b] rounded-br-sm"
                        : m.streaming
                        ? "bg-white/10 backdrop-blur-sm text-[#f9f7f4] rounded-bl-sm border border-[#f5b342]/30"
                        : "bg-white/10 backdrop-blur-sm text-[#f9f7f4] rounded-bl-sm border border-white/10"
                    }`}
                  >
                    {m.text || (m.streaming && "Thinking...")}
                    {m.streaming && m.text && (
                      <span className="inline-block w-1.5 h-4 bg-[#f5b342] animate-pulse ml-0.5 align-middle"></span>
                    )}
                  </div>
                  
                  {m.products?.length > 0 && (
                    <div className="flex gap-3 overflow-x-auto pb-3 max-w-[90vw] sm:max-w-[70vw] px-1">
                      {m.products.map((p) => (
                        <div key={p.id} className="flex-shrink-0 w-[150px] sm:w-[180px] md:w-[200px]">
                          <ProductCard product={p} compact />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Thinking indicator */}
          {thinking && !isStreaming && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl px-4 sm:px-5 py-2.5 sm:py-3 flex gap-1 rounded-bl-sm border border-white/10">
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    className="w-2 h-2 rounded-full bg-[#f5b342] animate-bounce"
                    style={{ animationDelay: `${d * 0.15}s` }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Input form */}
      <form onSubmit={handleSend} className="relative z-10 px-4 sm:px-6 md:px-8 py-3 sm:py-5 bg-white/10 backdrop-blur-sm border-t border-white/10">
        <div className="max-w-3xl mx-auto flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleVoiceInput}
            disabled={isStreaming}
            className={`p-2.5 sm:p-3 rounded-full flex-shrink-0 transition-colors ${
              isListening 
                ? 'bg-red-500 text-white animate-pulse' 
                : 'bg-white/10 text-[#f9f7f4] hover:bg-white/20'
            } ${isStreaming ? 'opacity-50 cursor-not-allowed' : ''}`}
            aria-label="Voice input"
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
          
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isListening ? "🎤 Listening..." : isStreaming ? "⏳ AI is responding..." : "Type your message..."}
            className="flex-1 bg-white/90 rounded-full px-4 sm:px-5 py-2.5 sm:py-3 text-sm text-[#1e1e1e] outline-none focus:ring-2 focus:ring-[#f5b342] min-w-[60px]"
            disabled={loading || thinking || isListening || isStreaming}
          />
          
          {isStreaming ? (
            <button
              type="button"
              onClick={stopStreaming}
              className="p-2.5 sm:p-3 rounded-full bg-red-500/80 hover:bg-red-500 flex items-center justify-center text-white transition-colors shrink-0"
              aria-label="Stop streaming"
            >
              <StopCircle size={18} />
            </button>
          ) : (
            <button
              type="submit"
              className="p-2.5 sm:p-3 rounded-full bg-[#f5b342] flex items-center justify-center text-[#1e2b2b] hover:bg-[#e6a43a] transition-colors shrink-0 disabled:opacity-50"
              aria-label="Send message"
              disabled={loading || thinking || !input.trim() || isStreaming}
            >
              <Send size={18} />
            </button>
          )}
        </div>
      </form>

      <style jsx global>{`
        @keyframes float {
          0% { transform: translateY(0) rotate(0deg); }
          100% { transform: translateY(-20px) rotate(6deg); }
        }
        .animate-float {
          animation: float 6s infinite alternate;
        }
        .chat-scroll::-webkit-scrollbar {
          width: 4px;
          height: 4px;
        }
        .chat-scroll::-webkit-scrollbar-thumb {
          background: #f5b342;
          border-radius: 20px;
        }
        .chat-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
      `}</style>
    </div>
  );
}

export default function AIPage() {
  return (
    <Suspense fallback={
      <div className="h-screen w-screen bg-[#1e2b2b] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#f5b342] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#f9f7f4] font-heading">Loading...</p>
        </div>
      </div>
    }>
      <AIChat />
    </Suspense>
  );
}






// "use client";

// import { Suspense, useEffect, useRef, useState, useCallback } from "react";
// import { useSearchParams } from "next/navigation";
// import Link from "next/link";
// import { motion, AnimatePresence } from "framer-motion";
// import { getAllProducts, getProductBySlug } from "@/lib/productUtils";
// import { getAIResponse } from "@/lib/ai";
// import ProductCard from "@/components/ProductCard";
// import { ArrowLeft, Send, Sparkles, Mic, MicOff, StopCircle } from "lucide-react";

// const shopUrl = process.env.NEXT_PUBLIC_SHOP_URL || "https://getween.in";

// function AIChat() {
//   const searchParams = useSearchParams();
//   const productSlug = searchParams.get("product");
  
//   const [products, setProducts] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [messages, setMessages] = useState([
//     {
//       role: "assistant",
//       text: "🌟 *Welcome to WeenAI!*\n\nI can help you find products, check prices, and more!\n\n💡 *Try:*\n• \"washing powder dikhao\"\n• \"dishwash liquid price\"\n• \"black phenyl available\"\n\n🤖 What are you looking for?",
//       products: [],
//     },
//   ]);
//   const [input, setInput] = useState("");
//   const [thinking, setThinking] = useState(false);
//   const [isListening, setIsListening] = useState(false);
//   const [isStreaming, setIsStreaming] = useState(false);
//   const [streamingText, setStreamingText] = useState("");
//   const scrollRef = useRef(null);
//   const abortControllerRef = useRef(null);

//   useEffect(() => {
//     async function loadProducts() {
//       try {
//         const all = await getAllProducts();
//         setProducts(all);
//       } catch (err) {
//         console.error(err);
//       } finally {
//         setLoading(false);
//       }
//     }
//     loadProducts();
//   }, []);

//   useEffect(() => {
//     if (!productSlug || loading) return;
//     async function loadSingleProduct() {
//       setThinking(true);
//       try {
//         const p = await getProductBySlug(productSlug);
//         if (p) {
//           setMessages(m => [...m, {
//             role: "assistant",
//             text: `✅ *${p.name}*\n💰 Price: ₹${p.price}\n📦 Stock: ${p.stoc > 0 ? `✅ ${p.stoc} available` : '❌ Out of stock'}\n\n👉 Click below to buy!`,
//             products: [p]
//           }]);
//         }
//       } catch (err) {
//         console.error(err);
//       } finally {
//         setThinking(false);
//       }
//     }
//     loadSingleProduct();
//   }, [productSlug, loading]);

//   useEffect(() => {
//     if (scrollRef.current) {
//       scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
//     }
//   }, [messages, thinking, streamingText]);

//   const toggleVoiceInput = useCallback(() => {
//     if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
//       const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
//       const recognition = new SpeechRecognition();
//       recognition.lang = 'hi-IN';
//       recognition.continuous = false;
//       recognition.interimResults = false;
      
//       recognition.onstart = () => setIsListening(true);
//       recognition.onend = () => setIsListening(false);
//       recognition.onresult = (event) => {
//         const transcript = event.results[0][0].transcript;
//         setInput(transcript);
//         setIsListening(false);
//         setTimeout(() => {
//           if (transcript.trim()) {
//             handleSend(new Event('submit'));
//           }
//         }, 500);
//       };
//       recognition.start();
//     } else {
//       alert('Voice input not supported in this browser');
//     }
//   }, []);

//   const stopStreaming = useCallback(() => {
//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//       abortControllerRef.current = null;
//     }
//     setIsStreaming(false);
//     setThinking(false);
    
//     if (streamingText) {
//       setMessages(m => {
//         const lastMsg = m[m.length - 1];
//         if (lastMsg && lastMsg.streaming) {
//           const newMessages = [...m];
//           newMessages[newMessages.length - 1] = {
//             role: "assistant",
//             text: streamingText + "\n\n⏹️ *Stopped*",
//             products: [],
//           };
//           return newMessages;
//         }
//         return m;
//       });
//       setStreamingText("");
//     }
//   }, [streamingText]);

//   async function handleSend(e) {
//     e.preventDefault();
//     const text = input.trim();
//     if (!text || loading || thinking || isStreaming) return;

//     setMessages(m => [...m, { role: "user", text, products: [] }]);
//     setInput("");
//     setThinking(true);
//     setIsStreaming(true);
//     setStreamingText("");

//     setMessages(m => [...m, { 
//       role: "assistant", 
//       text: "", 
//       products: [],
//       streaming: true 
//     }]);

//     abortControllerRef.current = new AbortController();

//     try {
//       let fullText = '';

//       const response = await getAIResponse(
//         text, 
//         products, 
//         (chunk) => {
//           fullText += chunk;
//           setStreamingText(fullText);
          
//           setMessages(m => {
//             const newMessages = [...m];
//             const lastIndex = newMessages.length - 1;
//             if (newMessages[lastIndex]?.streaming) {
//               newMessages[lastIndex] = {
//                 ...newMessages[lastIndex],
//                 text: fullText,
//               };
//             }
//             return newMessages;
//           });
//         },
//         abortControllerRef.current.signal
//       );

//       setMessages(m => {
//         const newMessages = [...m];
//         const lastIndex = newMessages.length - 1;
//         if (newMessages[lastIndex]?.streaming) {
//           newMessages[lastIndex] = {
//             role: "assistant",
//             text: response.text || fullText || "Here's what I found!",
//             products: response.products || [],
//           };
//         }
//         return newMessages;
//       });

//       setStreamingText("");
//       setIsStreaming(false);
//       setThinking(false);
//       abortControllerRef.current = null;

//     } catch (err) {
//       console.error('AI Error:', err);
      
//       if (err.name === 'AbortError') {
//         if (streamingText) {
//           setMessages(m => {
//             const newMessages = [...m];
//             const lastIndex = newMessages.length - 1;
//             if (newMessages[lastIndex]?.streaming) {
//               newMessages[lastIndex] = {
//                 role: "assistant",
//                 text: streamingText + "\n\n⏹️ *Stopped*",
//                 products: [],
//               };
//             }
//             return newMessages;
//           });
//         }
//       } else {
//         setMessages(m => {
//           const newMessages = [...m];
//           const lastIndex = newMessages.length - 1;
//           if (newMessages[lastIndex]?.streaming) {
//             newMessages[lastIndex] = {
//               role: "assistant",
//               text: "❌ Sorry, I encountered an error. Please try again.",
//               products: [],
//             };
//           }
//           return newMessages;
//         });
//       }
      
//       setStreamingText("");
//       setIsStreaming(false);
//       setThinking(false);
//       abortControllerRef.current = null;
//     }
//   }

//   if (loading) {
//     return (
//       <div className="h-screen w-screen bg-forest flex items-center justify-center">
//         <div className="text-center">
//           <div className="w-12 h-12 border-4 border-mustard border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//           <p className="text-offwhite font-heading">Loading WeenAI...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="relative h-screen w-screen overflow-hidden bg-forest flex flex-col">
//       <div className="pointer-events-none absolute -top-40 -left-40 w-96 h-96 rounded-full bg-olive/30 blur-3xl animate-float" />
//       <div className="pointer-events-none absolute -bottom-40 -right-20 w-[28rem] h-[28rem] rounded-full bg-mustard/30 blur-3xl animate-float" />

//       <header className="relative z-10 flex items-center justify-between px-3 sm:px-6 py-3 sm:py-5 glass">
//         <Link href="/" className="flex items-center gap-1.5 sm:gap-2 text-offwhite hover:text-mustard transition-colors">
//           <ArrowLeft size={16} className="sm:w-[18px] sm:h-[18px]" /> 
//           <span className="text-xs sm:text-sm font-heading font-medium">Back</span>
//         </Link>
//         <h1 className="font-heading font-extrabold text-sm sm:text-xl glow-text flex items-center gap-1.5 sm:gap-2">
//           <Sparkles size={14} className="sm:w-5 sm:h-5 text-mustard" /> 
//           <span className="hidden xs:inline">WeenAI</span>
//           <span className="xs:hidden">AI</span>
//           <span className="text-[8px] sm:text-[10px] bg-mustard/20 text-mustard px-1.5 sm:px-2 py-0.5 rounded-full whitespace-nowrap">
//             {isStreaming ? 'Streaming...' : 'Smart'}
//           </span>
//         </h1>
//         <a href={shopUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] sm:text-xs font-heading font-semibold text-offwhite/60 hover:text-mustard transition-colors hidden xs:block">
//           getween.in ↗
//         </a>
//       </header>

//       <div ref={scrollRef} className="relative z-10 flex-1 overflow-y-auto chat-scroll px-3 sm:px-6 md:px-8 py-3 sm:py-8">
//         <div className="max-w-3xl mx-auto flex flex-col gap-3 sm:gap-6">
//           <AnimatePresence initial={false}>
//             {messages.map((m, i) => (
//               <motion.div
//                 key={i}
//                 initial={{ opacity: 0, y: 20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.3 }}
//                 className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
//               >
//                 <div className={`max-w-[92%] sm:max-w-[85%] ${m.role === "user" ? "items-end" : "items-start"} flex flex-col gap-2 sm:gap-3`}>
//                   <div
//                     className={`rounded-2xl px-3.5 sm:px-5 py-2 sm:py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
//                       m.role === "user"
//                         ? "bg-mustard text-charcoal rounded-br-sm"
//                         : m.streaming
//                         ? "glass text-offwhite rounded-bl-sm border border-mustard/30"
//                         : "glass text-offwhite rounded-bl-sm"
//                     }`}
//                   >
//                     {m.text || (m.streaming && "Thinking...")}
//                     {m.streaming && m.text && (
//                       <span className="inline-block w-1.5 h-3.5 bg-mustard animate-pulse ml-0.5 align-middle"></span>
//                     )}
//                   </div>
//                   {m.products?.length > 0 && (
//                     <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-3 chat-scroll max-w-[90vw] sm:max-w-[70vw] px-1">
//                       {m.products.map((p) => (
//                         <div key={p.id} className="flex-shrink-0 w-[130px] xs:w-[150px] sm:w-[180px] md:w-[200px]">
//                           <ProductCard product={p} compact />
//                         </div>
//                       ))}
//                     </div>
//                   )}
//                 </div>
//               </motion.div>
//             ))}
//           </AnimatePresence>

//           {thinking && !isStreaming && (
//             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
//               <div className="glass rounded-2xl px-3.5 sm:px-5 py-2 sm:py-3 flex gap-1 rounded-bl-sm">
//                 {[0, 1, 2].map((d) => (
//                   <span
//                     key={d}
//                     className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-mustard animate-bounce"
//                     style={{ animationDelay: `${d * 0.15}s` }}
//                   />
//                 ))}
//               </div>
//             </motion.div>
//           )}
//         </div>
//       </div>

//       <form onSubmit={handleSend} className="relative z-10 px-3 sm:px-6 md:px-8 py-2.5 sm:py-5 glass">
//         <div className="max-w-3xl mx-auto flex items-center gap-1.5 sm:gap-3">
//           <button
//             type="button"
//             onClick={toggleVoiceInput}
//             disabled={isStreaming}
//             className={`p-2 sm:p-3 rounded-full flex-shrink-0 transition-colors ${
//               isListening 
//                 ? 'bg-red-500 text-white animate-pulse' 
//                 : 'glass text-offwhite hover:bg-white/20'
//             } ${isStreaming ? 'opacity-50 cursor-not-allowed' : ''}`}
//             aria-label="Voice input"
//           >
//             {isListening ? <MicOff size={14} className="sm:w-5 sm:h-5" /> : <Mic size={14} className="sm:w-5 sm:h-5" />}
//           </button>
          
//           <input
//             value={input}
//             onChange={(e) => setInput(e.target.value)}
//             placeholder={isListening ? "🎤 Listening..." : isStreaming ? "⏳ AI is responding..." : "Type your message..."}
//             className="flex-1 bg-white/90 rounded-full px-3.5 sm:px-5 py-2 sm:py-3 text-xs sm:text-sm text-charcoal outline-none focus:ring-2 focus:ring-mustard min-w-[60px]"
//             disabled={loading || thinking || isListening || isStreaming}
//           />
          
//           {isStreaming ? (
//             <button
//               type="button"
//               onClick={stopStreaming}
//               className="p-2 sm:p-3 rounded-full bg-red-500/80 hover:bg-red-500 flex items-center justify-center text-white transition-colors shrink-0"
//               aria-label="Stop streaming"
//             >
//               <StopCircle size={14} className="sm:w-5 sm:h-5" />
//             </button>
//           ) : (
//             <button
//               type="submit"
//               className="p-2 sm:p-3 rounded-full bg-mustard flex items-center justify-center text-charcoal hover:bg-mustard-dark transition-colors shrink-0 disabled:opacity-50"
//               aria-label="Send message"
//               disabled={loading || thinking || !input.trim() || isStreaming}
//             >
//               <Send size={14} className="sm:w-5 sm:h-5" />
//             </button>
//           )}
//         </div>
//       </form>
//     </div>
//   );
// }

// export default function AIPage() {
//   return (
//     <Suspense fallback={
//       <div className="h-screen w-screen bg-forest flex items-center justify-center">
//         <div className="text-center">
//           <div className="w-12 h-12 border-4 border-mustard border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//           <p className="text-offwhite font-heading">Loading...</p>
//         </div>
//       </div>
//     }>
//       <AIChat />
//     </Suspense>
//   );
// }