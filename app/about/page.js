import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AIButton from "@/components/AIButton";

export const metadata = {
  title: "About Us — Ween by Samruddhi Group of Industries",
};

export default function About() {
  return (
    <main>
      <Navbar />
      <AIButton />

      <section className="pt-40 pb-20 bg-offwhite">
        <div className="max-w-[900px] mx-auto px-6 text-center">
          <p className="text-olive font-heading font-semibold uppercase tracking-widest text-xs mb-3">
            About Us
          </p>
          <h1 className="font-heading font-extrabold text-[36px] md:text-[56px] text-charcoal mb-6 leading-tight">
            Samruddhi Group of Industries
          </h1>
          <p className="text-muted text-lg leading-relaxed">
            Bringing premium quality household products to every Indian home
            — at honest, fair prices.
          </p>
        </div>
      </section>

      <section className="max-w-[1000px] mx-auto px-6 py-16 grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl shadow-soft p-10">
          <h2 className="font-heading font-bold text-2xl text-forest mb-4">🎯 Our Mission</h2>
          <p className="text-muted leading-relaxed">
            To make high-quality household products accessible to every
            family across India, delivering trust, value, and satisfaction
            with every order.
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-soft p-10">
          <h2 className="font-heading font-bold text-2xl text-forest mb-4">🌟 Our Vision</h2>
          <p className="text-muted leading-relaxed">
            To become India&apos;s most loved local household brand — built on
            transparency, quality, and genuine care for our customers.
          </p>
        </div>
      </section>

      <section className="max-w-[900px] mx-auto px-6 pb-24 text-center">
        <h3 className="font-heading font-bold text-2xl text-charcoal mb-4">What We Make</h3>
        <p className="text-muted leading-relaxed">
          From washing powders and dishwash liquids to heavy-duty black and
          white phenyl, every Ween product is made under the Samruddhi Group
          of Industries banner — manufactured with consistent quality checks
          and priced fairly, so every Indian household can afford genuine
          care for their home.
        </p>
      </section>

      <Footer />
    </main>
  );
}
