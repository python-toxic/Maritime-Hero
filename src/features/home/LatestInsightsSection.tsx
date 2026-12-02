import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { articlesApi } from "@/lib/api";
import type { Article } from "@/features/insights/types";
import vesselImage from "../../../assets/Cargo-Vessel.webp";

const fallbackImages = [
  "/courses/training-ihm-awareness.webp",
  "/courses/training-confined-space.webp",
  "/courses/training-hazardous-materials.webp",
];

const mockInsights: Article[] = [
  {
    slug: "mock-responsible-ship-recycling",
    title: "A smarter route to responsible ship recycling",
    excerpt:
      "How clearer planning, the right documentation and trusted facilities can make ship recycling safer, more compliant and more sustainable.",
    category: "Sustainability",
    publishedAt: "2025-06-12T00:00:00.000Z",
    readingTime: 5,
    coverImage: vesselImage,
    author: "SOS India Editorial",
    body: [],
  },
  {
    slug: "mock-ihm-updates",
    title: "What shipowners should know about IHM updates",
    excerpt: "A practical overview of current Inventory of Hazardous Materials responsibilities.",
    category: "Compliance",
    publishedAt: "2025-06-05T00:00:00.000Z",
    readingTime: 4,
    coverImage: fallbackImages[0],
    author: "SOS India Editorial",
    body: [],
  },
  {
    slug: "mock-confined-space-safety",
    title: "Preparing crews for safer confined-space work",
    excerpt: "Practical preparation helps crews recognize hazards and follow safe entry procedures.",
    category: "Safety",
    publishedAt: "2025-05-29T00:00:00.000Z",
    readingTime: 4,
    coverImage: fallbackImages[1],
    author: "SOS India Editorial",
    body: [],
  },
  {
    slug: "mock-vessel-compliance",
    title: "Building a clearer path to vessel compliance",
    excerpt: "A coordinated approach to documentation and inspections can make compliance easier to manage.",
    category: "Compliance",
    publishedAt: "2025-05-22T00:00:00.000Z",
    readingTime: 3,
    coverImage: fallbackImages[2],
    author: "SOS India Editorial",
    body: [],
  },
];

function mapArticle(article: any): Article {
  return {
    ...article,
    category: article.category_name || article.category || "General",
    excerpt: article.excerpt || article.summary || "",
    author: article.author || "SOS India Editorial",
    publishedAt: article.published_at || article.created_at || new Date().toISOString(),
    coverImage: article.featured_image_url || article.coverImage || vesselImage,
    readingTime: article.readingTime || 1,
    body: Array.isArray(article.body) ? article.body : [],
  };
}

function formatInsightDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date).toUpperCase();
}

function InsightLink({
  article,
  children,
  className,
}: {
  article: Article;
  children: React.ReactNode;
  className: string;
}) {
  if (article.slug.startsWith("mock-")) {
    return (
      <Link to="/insights" className={className}>
        {children}
      </Link>
    );
  }

  return (
    <Link
      to="/insights/$slug"
      params={{ slug: article.slug }}
      className={className}
    >
      {children}
    </Link>
  );
}

const serif = { fontFamily: '"DM Serif Display", Georgia, serif' };

export function LatestInsightsSection() {
  const { data: cmsArticles = [], isPending } = useQuery<Article[]>({
    queryKey: ["home", "latest-insights"],
    queryFn: async () => {
      try {
        const response = await articlesApi.list(1, 4, undefined, "published");
        if (!response.success || !Array.isArray(response.data)) {
          throw new Error("Latest insights could not be loaded");
        }
        return response.data
          .map(mapArticle)
          .sort(
            (a, b) =>
              new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
          )
          .slice(0, 4);
      } catch (error) {
        if (import.meta.env.DEV) return [];
        throw error;
      }
    },
    staleTime: 60_000,
    retry: false,
  });

  const articles = cmsArticles.length > 0
    ? cmsArticles
    : import.meta.env.DEV
      ? mockInsights
      : [];
  const featured = articles[0];
  const recent = articles.slice(1, 4);

  return (
    <section
      id="latest-insights"
      aria-labelledby="latest-insights-title"
      className="overflow-hidden bg-white px-5 py-16 text-[#102544] sm:px-8 sm:py-20 lg:px-[6.05%] lg:py-24"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-8 flex items-center gap-4 sm:mb-10">
          <span className="h-px flex-1 bg-[#c49a43]" />
          <p className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#203957] sm:text-xs">
            Latest Insights
          </p>
          <span className="h-px flex-1 bg-[#c49a43]" />
        </div>

        <div className="mb-9 grid gap-5 lg:mb-12 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-10">
          <h2
            id="latest-insights-title"
            style={serif}
            className="max-w-[760px] text-[clamp(2.25rem,4.2vw,4rem)] leading-[1.02] tracking-[-0.035em]"
          >
            Ideas for a safer, more sustainable maritime future.
          </h2>
          <p className="border-l border-[#c49a43] pl-5 text-sm leading-[1.75] text-[#526988] sm:pl-7 sm:text-base lg:text-[17px]">
            Expert perspectives, regulatory updates and practical guidance from
            the SOS India team — helping shipowners and operators navigate
            compliance, safety and sustainability with confidence.
          </p>
        </div>

        {isPending ? (
          <div className="grid animate-pulse gap-8 lg:grid-cols-[1.08fr_0.92fr]">
            <div className="h-[430px] rounded-sm bg-[#e8edf1]" />
            <div className="space-y-3">
              {[0, 1, 2].map((item) => (
                <div key={item} className="h-[130px] rounded-xl border border-[#e0e4e8] bg-white p-3 shadow-[0_5px_18px_rgba(16,37,68,0.08)]">
                  <div className="h-full rounded-lg bg-[#e8edf1]" />
                </div>
              ))}
            </div>
          </div>
        ) : articles.length === 0 ? (
          <div className="border-y border-[#d9dde3] py-10 text-center">
            <p className="text-sm leading-7 text-[#526988]">
              {import.meta.env.DEV
                ? "Latest insights are temporarily unavailable."
                : "No newsletters have been published yet. Please check back soon."}
            </p>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
            <article className="min-w-0">
              <InsightLink
                article={featured}
                className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#174b8c]"
              >
                <div className="relative aspect-[16/8.2] overflow-hidden rounded-2xl bg-[#e8edf1]">
                  <img
                    src={featured.coverImage}
                    alt=""
                    loading="lazy"
                    className="home-hover-image h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                  />
                  <span className="absolute left-0 top-0 rounded-tl-2xl bg-[#102544] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white sm:px-6 sm:text-xs">
                    Featured Newsletter
                  </span>
                </div>
                <div className="pt-5 sm:pt-6">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#805f1d] sm:text-xs">
                    {featured.category}
                  </p>
                  <h3
                    style={serif}
                    className="mt-2 text-[clamp(1.8rem,3vw,2.7rem)] leading-[1.04] tracking-[-0.025em] transition-colors group-hover:text-[#174b8c]"
                  >
                    {featured.title}
                  </h3>
                  {featured.excerpt && (
                    <p className="mt-3 max-w-[760px] text-sm leading-[1.65] text-[#526988] sm:text-base">
                      {featured.excerpt}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium uppercase tracking-[0.14em] text-[#243b59] sm:text-sm">
                    <time dateTime={featured.publishedAt}>
                      {formatInsightDate(featured.publishedAt)}
                    </time>
                    <span className="h-5 w-px bg-[#9aa5b2]" />
                    <span className="inline-flex items-center gap-2 text-[#174b8c]">
                      Read newsletter
                      <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                    </span>
                  </div>
                </div>
              </InsightLink>
            </article>

            <div className="flex min-w-0 flex-col gap-3">
              {recent.length > 0 ? (
                recent.map((article) => (
                  <InsightLink
                    key={article.slug}
                    article={article}
                    className="group grid grid-cols-[minmax(96px,0.86fr)_minmax(0,1.14fr)] items-center gap-4 rounded-xl border border-[#e0e4e8] bg-white p-3 shadow-[0_5px_18px_rgba(16,37,68,0.08)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-[#c49a43] hover:shadow-[0_9px_24px_rgba(16,37,68,0.13)] sm:gap-6 sm:p-4"
                  >
                    <div className="aspect-[4/3] overflow-hidden rounded-lg bg-[#e8edf1]">
                      <img
                        src={article.coverImage}
                        alt=""
                        loading="lazy"
                        className="home-hover-image h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3
                        style={serif}
                        className="text-[clamp(1.15rem,1.8vw,1.75rem)] leading-[1.12] tracking-[-0.02em] transition-colors group-hover:text-[#174b8c]"
                      >
                        {article.title}
                      </h3>
                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] font-medium uppercase tracking-[0.15em] text-[#243b59] sm:text-[11px]">
                        <time dateTime={article.publishedAt}>
                          {formatInsightDate(article.publishedAt)}
                        </time>
                        <span aria-hidden="true" className="text-[#a9afb6]">|</span>
                        <span className="text-[#805f1d]">{article.category}</span>
                      </div>
                    </div>
                  </InsightLink>
                ))
              ) : (
                <div className="flex flex-1 items-center border-y border-[#d9dde3] py-8 lg:px-6">
                  <p className="max-w-sm text-sm leading-7 text-[#526988]">
                    More maritime perspectives and practical guidance are on
                    the way. Browse all insights for the latest from our team.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mt-8 border-t border-[#c49a43] pt-5 sm:mt-10 sm:pt-6">
          <Link
            to="/insights"
            className="home-text-cta"
          >
            Browse all insights
            <ArrowRight aria-hidden="true" className="home-text-cta-arrow h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
