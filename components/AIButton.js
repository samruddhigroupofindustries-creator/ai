"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function AIButton() {
  return (
    <Link
      href="/ai"
      className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-forest text-offwhite px-5 py-4 shadow-glow animate-glowPulse hover:scale-105 transition-transform"
      aria-label="Open WeenAI assistant"
    >
      <Sparkles size={20} className="text-mustard" />
      <span className="font-heading font-semibold text-sm hidden sm:inline">Ask WeenAI</span>
    </Link>
  );
}
