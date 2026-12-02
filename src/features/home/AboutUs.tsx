import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import vesselImage from "../../../assets/about-vessel-hero-raised.png";

const brandSerif = {
  fontFamily: '"DM Serif Display", serif',
};

const brandSans = {
  fontFamily: "Inter, sans-serif",
};

export function AboutSection() {
  return (
    <section id="about" className="w-full overflow-hidden bg-white text-[#0f2547]">
      <div className="relative isolate mx-auto w-full px-5 sm:px-8 lg:px-[6.05%]">
        <div className="about-mission-inner relative mx-auto flex min-h-[590px] w-full max-w-[1400px] flex-col justify-center py-14 sm:py-16 lg:min-h-[clamp(440px,38vw,720px)] lg:py-16">
          <div
            aria-hidden="true"
            className="about-mission-rings pointer-events-none absolute bottom-[-125%] aspect-square w-[min(110vw,2090px)] rounded-full bg-[repeating-radial-gradient(circle,transparent_0,transparent_52px,rgb(16_37_68_/_6%)_53px,transparent_54px)]"
          />
          <div
            aria-hidden="true"
            className="about-mission-vessel pointer-events-none relative z-[1] order-2 mx-auto mt-8 aspect-square w-[min(88vw,460px)] overflow-hidden rounded-full sm:w-[min(78vw,500px)] lg:absolute lg:top-full lg:order-none lg:mt-0 lg:w-[min(96vw,1824px)] lg:-translate-y-[37%]"
          >
            <img
              src={vesselImage}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center"
            />
          </div>

          <div className="relative z-10 max-w-[820px] lg:w-[48%]">
            <div className="mb-5 flex items-center gap-4">
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0f2547] lg:text-[13px]"
                style={brandSans}
              >
                Our mission
              </p>
              <span className="h-px w-[46px] shrink-0 bg-[#b4553a]" />
            </div>

            <h2
              className="max-w-[820px] text-[clamp(2.35rem,4.5vw,5rem)] leading-[0.99] tracking-[-0.035em] text-[#0f2547]"
              style={brandSerif}
            >
              Maritime expertise for safer, more{" "}
              <em className="font-normal text-[#b4553a]">sustainable</em> operations.
            </h2>

            <div className="mt-7 max-w-[600px]">
              <p
                className="text-[12px] leading-[1.55] text-[#455b78] sm:text-[13px] lg:text-[18px]"
                style={brandSans}
              >
                Solution Overall For Shipping India (SOS) Pvt. Ltd. provides
                technical consultancy and training services for surveys,
                hazardous materials management and vessel recycling.
              </p>

              <Link
                to="/contact"
                className="home-text-cta home-text-cta--medium mt-4"
                style={brandSans}
              >
                Contact our team
                <ArrowRight aria-hidden="true" className="home-text-cta-arrow h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
