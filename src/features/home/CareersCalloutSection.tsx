import { Link } from "@tanstack/react-router";
import { ArrowRight, Compass } from "lucide-react";
import navVesselImage from "../../../assets/Navi-Vessel.png";

const serif = { fontFamily: '"DM Serif Display", Georgia, serif' };

export function CareersCalloutSection() {
  return (
    <section
      aria-labelledby="careers-callout-title"
      className="overflow-hidden bg-[#fbfaf7] px-5 pb-12 pt-10 text-[#102544] sm:px-8 sm:pb-16 sm:pt-12 lg:px-[6.05%] lg:pb-20 lg:pt-14"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-7 flex items-center gap-5 sm:mb-10">
          <p className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#102544] sm:text-xs sm:tracking-[0.22em]">
            Careers <span className="px-1 text-[#b4553a]">/</span> Join our team
          </p>
          <span className="h-px flex-1 bg-[#c49a43]" />
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
          <div className="py-2 lg:py-10">
            <h2
              id="careers-callout-title"
              style={serif}
              className="max-w-[720px] text-[clamp(2.65rem,5.1vw,5.2rem)] leading-[0.99] tracking-[-0.04em]"
            >
              Bring your expertise to safer seas.
            </h2>
            <p className="mt-5 max-w-[490px] text-base leading-[1.65] text-[#526988] sm:mt-7 sm:text-lg">
              Join a team working across maritime safety, compliance, ship
              recycling and training.
            </p>
            <Link
              to="/careers"
              className="home-animated-cta group mt-7 inline-flex min-h-12 items-center gap-7 bg-[#102544] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1c3a60] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b4553a] sm:mt-9 sm:px-7 sm:text-base"
            >
              Explore careers
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div
            aria-label="Maritime navigation artwork showing a vessel"
            role="img"
            className="relative flex min-h-[250px] w-full items-center justify-center overflow-hidden sm:min-h-[340px] lg:min-h-[470px]"
            data-image-placeholder="careers-navigation-artwork"
          >
            <img
              src={navVesselImage}
              alt=""
              className="h-full w-full object-contain object-center"
            />
          </div>
        </div>

        <div className="mt-8 flex items-center gap-5 sm:mt-10 sm:gap-7">
          <span className="h-px flex-1 bg-[#c49a43]" />
          <Compass
            aria-hidden="true"
            className="h-7 w-7 shrink-0 text-[#b78527] sm:h-9 sm:w-9"
            strokeWidth={1.25}
          />
          <span className="h-px flex-1 bg-[#c49a43]" />
        </div>
      </div>
    </section>
  );
}
