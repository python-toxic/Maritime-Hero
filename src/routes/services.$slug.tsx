import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useEffect } from "react";
import { PrimaryAction } from "@/features/public/PublicPage";
import { useServices } from "@/features/public/services";

export const Route = createFileRoute("/services/$slug")({
  head: ({ params }) => ({ meta: [{ title: `Service — SOS India` }] }),
  component: ServiceDetailPage,
});

function ServiceDetailPage() {
  const { slug } = Route.useParams();
  const { data: services = [] } = useServices();
  const service = services.find((item) => item.slug === slug);
  const relatedServices = service
    ? services.filter((item) => item.service_group === service.service_group && item.slug !== slug).slice(0, 3)
    : [];

  useEffect(() => {
    if (service) document.title = `${service.title} — SOS India`;
  }, [service]);

  if (!service) {
    return (
      <div className="min-h-[70vh] bg-[#f3f6f8] px-5 py-20 text-[#102544] sm:px-8">
        <div className="mx-auto max-w-4xl">
          <p className="text-sm font-medium text-[#174b8c]">Services</p>
          <h1 className="mt-4 font-serif text-4xl tracking-tight">Service not found</h1>
          <p className="mt-4 max-w-xl leading-7 text-[#526988]">
            This service page may have moved. Browse the catalogue to find the information you need.
          </p>
          <Link to="/services" className="mt-7 inline-flex items-center gap-2 font-semibold text-[#174b8c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#174b8c]">
            <ArrowLeft className="h-4 w-4" /> Browse all services
          </Link>
        </div>
      </div>
    );
  }

  const quotePath = `/contact?subject=${encodeURIComponent(service.title)}`;

  return (
    <div className="min-h-[70vh] bg-[#f3f6f8] text-[#102544]">
      <section className="bg-white px-5 pb-12 pt-8 sm:px-8 sm:pb-16 sm:pt-10 lg:px-[8vw] lg:pb-20">
        <div className="mx-auto max-w-6xl">
          <nav aria-label="Breadcrumb" className="mb-9 flex flex-wrap items-center gap-2 text-sm text-[#64748b]">
            <Link to="/" className="hover:text-[#174b8c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174b8c]">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/services" className="hover:text-[#174b8c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174b8c]">Services</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-[#102544]">{service.title}</span>
          </nav>

          <div className="grid items-center gap-9 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div>
              <p className="text-sm font-medium text-[#174b8c]">{service.service_group}</p>
              <h1 className="mt-4 max-w-2xl font-serif text-[clamp(2.7rem,5vw,4.8rem)] leading-[1.02] tracking-[-0.04em]">
                {service.title}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-[#526988] sm:text-lg sm:leading-8">
                {service.short_description}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <PrimaryAction to={quotePath} />
                <Link to="/services" className="inline-flex min-h-11 items-center gap-2 px-1 text-sm font-semibold text-[#174b8c] hover:text-[#102544] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174b8c]">
                  <ArrowLeft className="h-4 w-4" /> All services
                </Link>
              </div>
            </div>

            {service.image_url ? (
              <figure className="relative aspect-[1.32] overflow-hidden bg-[#dce5ec] lg:aspect-[1.28]">
                <img src={service.image_url} alt={service.title} fetchPriority="high" decoding="async" className="h-full w-full object-cover" />
                <figcaption className="absolute bottom-0 left-0 bg-white/95 px-4 py-3 text-sm font-medium text-[#102544] sm:px-5">
                  {service.title}
                </figcaption>
              </figure>
            ) : (
              <div className="flex aspect-[1.32] items-end bg-[#e6edf2] p-6 text-sm text-[#526988] lg:aspect-[1.28]">
                SOS India maritime services
              </div>
            )}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-20">
          <section aria-labelledby="service-summary">
            <h2 id="service-summary" className="font-serif text-2xl tracking-[-0.02em] sm:text-3xl">About this service</h2>
            <p className="mt-5 max-w-[58ch] text-[15px] leading-7 text-[#526988] sm:text-base sm:leading-8">
              {service.summary}
            </p>
          </section>

          <section aria-labelledby="service-support">
            <div className="flex items-end justify-between gap-4 border-b border-[#cbd5df] pb-4">
              <h2 id="service-support" className="font-serif text-2xl tracking-[-0.02em] sm:text-3xl">Areas of support</h2>
            </div>
            <ul className="divide-y divide-[#dce3e9]">
              {service.focus.map((item) => (
                <li key={item} className="flex items-start gap-4 py-4 text-[15px] leading-6 text-[#344a64]">
                  <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-[#174b8c]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-6 text-[#64748b]">
              Service scope and applicable requirements are confirmed for each engagement.
            </p>
          </section>
        </div>

        <section className="mt-14 flex flex-col items-start justify-between gap-6 border-y border-[#cbd5df] py-8 sm:mt-20 sm:flex-row sm:items-center sm:py-10">
          <div>
            <h2 className="font-serif text-2xl tracking-[-0.02em] sm:text-3xl">Discuss your requirement</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#526988] sm:text-base">
              Tell us about the vessel, facility, or team need and the work you are planning.
            </p>
          </div>
          <PrimaryAction to={quotePath} />
        </section>

        {relatedServices.length > 0 && (
          <section className="mt-14 sm:mt-20" aria-labelledby="related-services">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[#174b8c]">Continue exploring</p>
                <h2 id="related-services" className="mt-2 font-serif text-2xl tracking-[-0.02em] sm:text-3xl">Related services</h2>
              </div>
              <Link to="/services" className="hidden items-center gap-2 text-sm font-semibold text-[#174b8c] hover:text-[#102544] sm:inline-flex">
                All services <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedServices.map((related) => (
                <Link key={related.slug} to="/services/$slug" params={{ slug: related.slug }} className="group flex min-h-32 flex-col justify-between border-t-2 border-[#174b8c] bg-white p-5 transition-colors hover:bg-[#f8fafb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174b8c] focus-visible:ring-offset-2 sm:p-6">
                  <span className="font-serif text-lg leading-snug text-[#102544]">{related.title}</span>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#174b8c]">
                    View service <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
