import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Faq, Features, FinalCta, HowItWorks, Portals, Pricing, Problem, WhyIllmora } from "@/components/sections";
import { Footer } from "@/components/footer";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Problem />
        <Features />
        <Portals />
        <HowItWorks />
        <WhyIllmora />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
