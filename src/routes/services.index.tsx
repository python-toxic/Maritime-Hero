import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PrimaryAction } from "@/features/public/PublicPage";
import { useServices } from "@/features/public/services";

export const Route = createFileRoute("/services/")({
  head: () => ({
    meta: [
      { title: "Services — SOS India" },
      {
        name: "description",
        content:
          "Explore SOS India's maritime consultancy, ship inspection, ship recycling, and training services.",
      },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const { data: services = [] } = useServices();
  const groups = Array.from(new Set(services.map((service) => service.service_group)));

  return (
    <div className="min-h-[70vh] bg-[#f3f6f8] text-[#102544]">
      <header className="border-b border-[#dce3e9] bg-white px-5 py-14 sm:px-8 sm:py-20 lg:px-[8vw] lg:py-24">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-[#174b8c]">Services</p>
            <h1 className="mt-4 font-serif text-[clamp(2.6rem,5vw,4.7rem)] leading-[1.02] tracking-[-0.04em]">
              Maritime support, organized around your work
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[#526988] sm:text-lg">
              Explore SOS India’s support across vessel operations, hazardous materials, ship
              surveys, recycling facilities, and workforce training.
            </p>
          </div>
          <div className="shrink-0">
            <PrimaryAction to="/contact?subject=Services" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        {groups.length === 0 ? (
          <div className="border-y border-[#dce3e9] bg-white px-6 py-12 sm:px-10 sm:py-16">
            <h2 className="font-serif text-2xl tracking-[-0.02em] sm:text-3xl">
              Our service catalogue is being updated
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#526988] sm:text-base">
              Contact SOS India to discuss a vessel, facility, or training requirement.
            </p>
            <div className="mt-6">
              <PrimaryAction to="/contact?subject=Services">Discuss a requirement</PrimaryAction>
            </div>
          </div>
        ) : (
          groups.map((group) => {
            const groupedServices = services.filter((service) => service.service_group === group);
            return (
              <section
                key={group}
                className="mb-14 last:mb-0 sm:mb-20"
                aria-labelledby={`group-${group}`}
              >
                <div className="mb-6 flex items-end justify-between gap-4 border-b border-[#cbd5df] pb-4">
                  <h2
                    id={`group-${group}`}
                    className="font-serif text-2xl leading-tight tracking-[-0.02em] sm:text-3xl"
                  >
                    {group}
                  </h2>
                  <span className="pb-1 text-sm text-[#64748b]">
                    {groupedServices.length} {groupedServices.length === 1 ? "service" : "services"}
                  </span>
                </div>

                <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                  {groupedServices.map((service) => (
                    <Link
                      key={service.slug}
                      to="/services/$slug"
                      params={{ slug: service.slug }}
                      className="group flex h-full flex-col bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174b8c] focus-visible:ring-offset-4"
                    >
                      <div className="aspect-[1.72] overflow-hidden bg-[#dce5ec]">
                        {service.image_url ? (
                          <img
                            src={service.image_url}
                            alt={service.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035] motion-reduce:transition-none"
                          />
                        ) : (
                          <div className="flex h-full items-end bg-[#e6edf2] p-5 text-sm text-[#526988]">
                            SOS India maritime services
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
                        <h3 className="font-serif text-xl leading-tight tracking-[-0.02em] text-[#102544] sm:text-[1.4rem]">
                          {service.title}
                        </h3>
                        <p className="mt-3 text-sm leading-6 text-[#526988]">
                          {service.short_description}
                        </p>
                        <span className="mt-5 inline-flex items-center gap-2 border-t border-[#e1e7ec] pt-4 text-sm font-semibold text-[#174b8c]">
                          Explore service
                          <ArrowRight
                            aria-hidden="true"
                            className="h-4 w-4 transition-transform group-hover:translate-x-1"
                          />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })
        )}

        <p className="mt-10 max-w-3xl border-t border-[#dce3e9] pt-5 text-sm leading-6 text-[#64748b]">
          Service scope and applicable requirements are confirmed for each engagement.
        </p>
      </main>
    </div>
  );
}
