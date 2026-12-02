import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown } from "lucide-react";

import { faqsApi } from "@/lib/api";
import { SEED_FAQS } from "@/features/faq/data/faqs";
import type { FAQ } from "@/features/faq/types";

type HomeFaq = Pick<FAQ, "id" | "question" | "answer" | "category">;

export function HomeFaqSection() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const { data: publishedFaqs = [], isPending } = useQuery<HomeFaq[]>({
    queryKey: ["faqs", "published", "home"],
    queryFn: async () => {
      try {
        const response = await faqsApi.list(1, 4, undefined, "published");
        if (!response.success || !Array.isArray(response.data)) return [];

        return response.data
          .filter(
            (faq: any) =>
              typeof faq.question === "string" &&
              typeof faq.answer === "string" &&
              faq.question.trim() !== "" &&
              faq.answer.trim() !== "",
          )
          .map((faq: any) => ({
            id: String(faq.id),
            question: faq.question,
            answer: faq.answer,
            category: faq.category_name || faq.category || "General",
          })) as HomeFaq[];
      } catch {
        return [];
      }
    },
    staleTime: 60_000,
    retry: false,
  });

  const faqs = publishedFaqs.length > 0 ? publishedFaqs : SEED_FAQS.slice(0, 4);

  return (
    <section
      id="home-faq"
      aria-labelledby="home-faq-title"
      aria-busy={isPending}
      className="border-t border-[#e1e4e8] bg-white px-5 py-16 text-[#102544] sm:px-8 sm:py-20 lg:px-[6.05%] lg:py-24"
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="grid gap-6 border-b border-[#d9dde3] pb-7 sm:pb-9 lg:grid-cols-[minmax(0,0.8fr)_minmax(280px,0.7fr)] lg:items-end lg:justify-between lg:gap-12">
          <div>
            <p className="mb-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#203957] sm:text-xs">
              <span aria-hidden="true" className="h-px w-8 bg-[#203957]" />
              Support and guidance
            </p>
            <h2
              id="home-faq-title"
              className="font-serif text-[clamp(2.15rem,4vw,3.5rem)] leading-[1.02] tracking-[-0.035em]"
            >
              Frequently asked questions
            </h2>
          </div>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between lg:justify-self-end lg:gap-8">
            <p className="max-w-md text-sm leading-6 text-[#526988] sm:text-base">
              Quick answers about our services, training and maritime safety.
            </p>
            <Link
              to="/faq"
              className="home-text-cta shrink-0"
            >
              View all FAQs
              <ArrowRight
                aria-hidden="true"
                className="home-text-cta-arrow h-4 w-4"
              />
            </Link>
          </div>
        </div>

        {isPending ? (
          <div role="status" aria-live="polite" className="grid gap-x-10 md:grid-cols-2 md:gap-x-12">
            <span className="sr-only">Loading frequently asked questions</span>
            {[0, 1, 2, 3].map((item) => (
              <div key={item} aria-hidden="true" className="flex h-[76px] items-center border-b border-[#d9dde3] sm:h-[84px]">
                <div className="h-4 w-4/5 animate-pulse rounded-sm bg-[#e4e7e9] motion-reduce:animate-none" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-x-10 md:grid-cols-2 md:gap-x-12">
            {faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              const answerId = `home-faq-answer-${faq.id}`;

              return (
                <div key={faq.id} className="border-b border-[#d9dde3]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="group flex min-h-[76px] w-full cursor-pointer items-center justify-between gap-5 py-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174b8c] sm:min-h-[84px] sm:py-6"
                  >
                  <span className="font-medium leading-snug text-[#102544] sm:text-[17px]">
                    {faq.question}
                  </span>
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-colors ${isOpen ? "border-[#c49a43] bg-[#f1ead8] text-[#805f1d]" : "border-[#d5dbe1] text-[#526988]"}`}>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-4 w-4 transition-transform duration-300 motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
                    />
                  </span>
                  </button>
                  <div
                    id={answerId}
                    aria-hidden={!isOpen}
                    className={`grid transition-all duration-300 ease-in-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                  >
                    <div className="overflow-hidden">
                      <div className="max-w-[58ch] pb-6 pr-10 text-sm leading-7 text-[#526988] sm:pb-7 sm:text-[15px]">
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
