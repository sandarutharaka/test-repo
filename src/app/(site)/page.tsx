import { AboutSection } from "@/components/home/AboutSection";
import { ContactSection } from "@/components/home/ContactSection";
import { FAQSection } from "@/components/home/FAQSection";
import { FoundersSection } from "@/components/home/FoundersSection";
import { Hero } from "@/components/home/Hero";
import { PortfolioSection } from "@/components/home/PortfolioSection";
import { PricingSection } from "@/components/home/PricingSection";
import { ProcessSection } from "@/components/home/ProcessSection";
import { ProductsSection } from "@/components/home/ProductsSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";

export default function HomePage() {
  return (
    <main id="main" className="flex-1">
      <Hero />
      <AboutSection />
      <ServicesSection />
      <PortfolioSection />
      <ProductsSection />
      <PricingSection />
      <ProcessSection />
      <FoundersSection />
      <WhyChooseUs />
      <FAQSection />
      <ContactSection />
    </main>
  );
}
