import { Hero } from "@/components/hero/Hero";
import { Marquee } from "@/components/home/Marquee";
import { AboutIntro } from "@/components/home/AboutIntro";
import { HorizontalServices } from "@/components/home/HorizontalServices";
import { CategorySplit } from "@/components/home/CategorySplit";
import { ProcessTimeline } from "@/components/services/ProcessTimeline";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { CompatibilityFinder } from "@/components/products/CompatibilityFinder";
import { WhyChoose } from "@/components/home/WhyChoose";
import { ReviewCarousel } from "@/components/home/ReviewCarousel";
import { HomeEnquirySection } from "@/components/home/HomeEnquirySection";
import { VisitSection } from "@/components/home/VisitSection";
import { RecentlyViewed } from "@/components/products/RecentlyViewed";
import { Home3DShell } from "@/components/home/Home3DWrapper";
import { Section3D } from "@/components/animations/Scroll3DSection";

export default function HomePage() {
  return (
    <Home3DShell>
      <div id="top">
        <Hero showScene={false} />
      </div>
      <Marquee />
      <div id="about-section" className="scroll-mt-20">
        <Section3D><AboutIntro /></Section3D>
      </div>
      <div id="services-section" className="scroll-mt-20">
        <Section3D><HorizontalServices /></Section3D>
      </div>
      <div id="categories-section" className="scroll-mt-20">
        <Section3D><CategorySplit /></Section3D>
      </div>
      <div id="process-section" className="scroll-mt-20">
        <Section3D><ProcessTimeline /></Section3D>
      </div>
      <div id="products-section" className="scroll-mt-20">
        <Section3D><FeaturedProducts /></Section3D>
      </div>
      <div id="finder-section" className="scroll-mt-20">
        <Section3D subtle><CompatibilityFinder /></Section3D>
      </div>
      <div id="why-section" className="scroll-mt-20">
        <Section3D><WhyChoose /></Section3D>
      </div>
      <div id="reviews-section" className="scroll-mt-20">
        <Section3D><ReviewCarousel /></Section3D>
      </div>
      <RecentlyViewed showEngineCode={false} />
      <Section3D subtle><HomeEnquirySection /></Section3D>
      <div id="visit-section" className="scroll-mt-20">
        <Section3D subtle><VisitSection /></Section3D>
      </div>
    </Home3DShell>
  );
}
