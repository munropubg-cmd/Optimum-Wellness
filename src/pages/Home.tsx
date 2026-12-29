import { AfterRx } from "../components/AfterRx";
import { IntroInline } from "../components/AboutOptions";
import { CategorySection } from "../components/Collection";
import { Compounded } from "../components/Compounded";
import { FAQ } from "../components/FAQ";
import { Hero } from "../components/Hero";
import { HowItWorks } from "../components/HowItWorks";
import { Labs } from "../components/Labs";
import { Medications } from "../components/Medications";
import { Treatments } from "../components/Treatments";
import { WhyUs } from "../components/WhyUs";

/**
 * Dark treatment sections (photo or film backgrounds) never sit next to each other. The light sections between them
 * are about the treatments themselves (medicines, life on a program, compounding, labs), not about the company.
 *
 *   hero (dark) → intro → areas of care → how it works (dark) → medications → weight (dark) → after you're prescribed →
 *   peptides (dark) → compounded vs commercial → hormone therapy (dark) → labs → testosterone (dark) →
 *   skincare (light, film on the left) → hair loss (dark) → why Optimum Wellness → sexual health (dark) → FAQ → footer (dark)
 *
 * The Founder section (components/Founder.tsx) is kept out until the client supplies an approved bio and photo.
 */
export function Home() {
  return (
    <main>
      <Hero />
      <IntroInline />
      <Treatments />
      <HowItWorks />
      <Medications />
      <CategorySection id="weight-management" />
      <AfterRx />
      <CategorySection id="peptides" />
      <Compounded />
      <CategorySection id="hormone-therapy" />
      <Labs />
      <CategorySection id="testosterone" />
      <CategorySection id="skincare" />
      <CategorySection id="hair-loss" />
      <WhyUs />
      <CategorySection id="sexual-health" />
      <FAQ />
    </main>
  );
}
