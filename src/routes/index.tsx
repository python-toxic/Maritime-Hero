import { createFileRoute } from "@tanstack/react-router";

import { HeroSection } from "../features/home/HeroSection";
import { ServicesSection } from "../features/home/ServicesSection";
import { AboutSection } from "../features/home/AboutUs";
import Training from "../features/home/Training";
import { LatestInsightsSection } from "../features/home/LatestInsightsSection";
import { HomeFaqSection } from "../features/home/HomeFaqSection";
import { NextStepsSection } from "../features/home/NextStepsSection";

function HomePage() {
  return (
    <main className="home-motion">
      <HeroSection />
      <ServicesSection />
      <AboutSection />
      <Training />
      <LatestInsightsSection />
      <HomeFaqSection />
      <NextStepsSection />
    </main>
  );
}

export const Route = createFileRoute("/")({
  component: HomePage,
});
