import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AIButton from "@/components/AIButton";
import { Phone, Mail, MapPin, Clock, MessageCircle, Instagram } from "lucide-react";

export const metadata = {
  title: "Contact Us — Ween by Samruddhi Group of Industries",
};

const details = [
  { icon: Phone, label: "Phone", value: "+91 94259 40136" },
  { icon: Mail, label: "Email", value: "samruddhigroupofindustries@gmail.com" },
  { icon: MapPin, label: "Address", value: "AB Road, Shajapur, Madhya Pradesh, India" },
  {
    icon: Clock,
    label: "Business Hours",
    value: "Monday – Saturday: 9:00 AM – 7:00 PM\nSunday: 10:00 AM – 4:00 PM",
  },
];

export default function Contact() {
  return (
    <main>
      <Navbar />
      <AIButton />

      <section className="pt-40 pb-20 bg-offwhite">
        <div className="max-w-[900px] mx-auto px-6 text-center">
          <p className="text-olive font-heading font-semibold uppercase tracking-widest text-xs mb-3">
            Get in Touch
          </p>
          <h1 className="font-heading font-extrabold text-[36px] md:text-[56px] text-charcoal mb-6 leading-tight">
            We&apos;d Love to Hear From You
          </h1>
          <p className="text-muted text-lg leading-relaxed">
            Send us a message and we&apos;ll respond as soon as possible.
          </p>
        </div>
      </section>

      <section className="max-w-[1000px] mx-auto px-6 pb-16 grid sm:grid-cols-2 gap-6">
        {details.map((d, i) => (
          <div key={i} className="bg-white rounded-2xl shadow-soft p-8 flex gap-4">
            <div className="w-12 h-12 rounded-full bg-mustard/20 flex items-center justify-center shrink-0">
              <d.icon className="text-forest" size={20} />
            </div>
            <div>
              <p className="font-heading font-semibold text-charcoal mb-1">{d.label}</p>
              <p className="text-muted text-sm whitespace-pre-line">{d.value}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="max-w-[1000px] mx-auto px-6 pb-24 flex flex-wrap gap-4 justify-center">
        <a
          href="https://wa.me/919425940136"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-pill"
        >
          <MessageCircle size={18} /> Chat on WhatsApp
        </a>
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline"
        >
          <Instagram size={18} /> Follow on Instagram
        </a>
      </section>

      <Footer />
    </main>
  );
}
