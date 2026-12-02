import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useServices } from "@/features/public/services";

const brandSerif = {
  fontFamily: '"DM Serif Display", serif',
};

export function ServicesSection() {
  const { data: services = [] } = useServices();
  const recentServices = services
    .filter((service) => service.status === "published" && Boolean(service.show_on_home))
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.id - b.id)
    .slice(0, 6);

  return (
    <section
      id="services"
      className="bg-[#ffffff] px-6 pt-20 pb-24 text-[#102544] sm:px-8 lg:px-[6.35vw] lg:pt-24 lg:pb-28"
    >
      <div className="mx-auto max-w-[1200px]">
        {/* Section heading and description */}
        <div className="mb-9 flex flex-col items-center gap-7 text-center md:mb-10">
          {/* Centered section heading */}
          <div className="flex flex-col items-center">
            <div className="mb-5 flex items-center justify-center gap-3">
              <span className="h-px w-12 bg-[#0d203d] opacity-75" />

              <p className="text-[0.74rem] font-medium uppercase tracking-[0.24em] text-[#203957]">
                Our Services
              </p>

              <span className="h-px w-12 bg-[#0d203d] opacity-75" />
            </div>

            <h2
              className="max-w-[680px] text-[clamp(2.5rem,4vw,4rem)] leading-[0.98] tracking-[-0.045em] text-[#102544]"
              style={{
                ...brandSerif,
                fontWeight: 400,
              }}
            >
              Comprehensive Maritime
              <span className="block">Solutions</span>
            </h2>
          </div>

          {/* Description and CTA grouped beneath the heading */}
          <div className="flex flex-col items-center gap-5 border-t border-[#d9dde3] pt-5">
            <p className="max-w-[520px] text-[0.98rem] leading-[1.65] text-[#64748b]">
              From regulatory compliance to sustainable recycling, we provide end-to-end maritime
              services that support safer operations, greater efficiency and a more sustainable
              future.
            </p>

            <Link to="/services" className="home-text-cta">
              View All Services
              <ArrowRight aria-hidden="true" className="home-text-cta-arrow h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Service cards */}
        <div className="grid gap-x-4 gap-y-6 md:grid-cols-2 lg:grid-cols-3">
          {recentServices.map((service) => (
            <article key={service.id} className="home-service-card group">
              {/* The photo overlaps the copy panel to give the card its layered profile. */}
              <div className="home-service-card-image relative z-[1] aspect-[2.8] overflow-hidden bg-slate-200">
                <img
                  src={service.image_url}
                  alt={service.title}
                  loading="lazy"
                  decoding="async"
                  className="home-hover-image h-full w-full object-cover transition-transform duration-500"
                />
              </div>

              {/* Card content */}
              <div className="home-service-card-content relative flex min-h-[190px] flex-col">
                <h3
                  className="mb-2 pr-2 text-[clamp(1.15rem,1.35vw,1.4rem)] leading-[1.12] tracking-[-0.025em] text-[#102544]"
                  style={{
                    ...brandSerif,
                    fontWeight: 400,
                  }}
                >
                  {service.title}
                </h3>

                <p className="max-w-[36ch] text-[0.84rem] leading-[1.55] text-[#64748b]">
                  {service.short_description}
                </p>

                <div className="mt-auto flex min-h-10 w-full items-center border-t border-[#e4e9ef] pt-3">
                  <Link
                    to="/services/$slug"
                    params={{ slug: service.slug }}
                    aria-label={`Explore ${service.title}`}
                    className="home-service-card-link inline-flex min-h-7 items-center gap-2 text-[0.78rem] font-semibold tracking-[0.01em] text-[#174b8c] transition-colors hover:text-[#102544] focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174b8c]"
                  >
                    <span>Explore service</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="home-service-card-arrow h-3.5 w-3.5"
                    />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
