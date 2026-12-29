import { About } from "../components/About";
import { CareTeam } from "../components/CareTeam";
import { CategorySection } from "../components/Collection";
import { FAQ } from "../components/FAQ";
import { Founder } from "../components/Founder";
import { Hero } from "../components/Hero";
import { HowItWorks } from "../components/HowItWorks";
import { Treatments } from "../components/Treatments";
import { WhyUs } from "../components/WhyUs";

/**
 * The template's homepage, section for section. The one addition is Testosterone, which the client's plan includes; it
 * follows Hormone Therapy. Compounding, medication explainers and life-on-a-program sections live on the treatment pages.
 */
export function Home() {
  return (
    <main>
      <Hero />
      <About />
      <Treatments />
      <HowItWorks />
      <CategorySection id="weight-management" />
      <CategorySection id="peptides" />
      <CareTeam />
      <CategorySection id="hormone-therapy" />
      <CategorySection id="testosterone" />
      <CategorySection id="hair-loss" />
      <Founder />
      <CategorySection id="skincare" />
      <CategorySection id="sexual-health" />
      <WhyUs />
      <FAQ />
    </main>
  );
}
