import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import trainingBackground from "../../../assets/train-bg.png";
import { courseImageUrl, useCourses } from "@/features/public/courses";

const Styles = () => (
  <style>{`
    .training-serif { font-family: "DM Serif Display", "Playfair Display", Georgia, serif; font-weight: 400; }
    .training-gallery-track {
      display: flex; align-items: stretch; gap: 18px; min-height: 390px;
      overflow-x: auto; padding: 12px 3px 18px; scroll-padding-inline: 3px;
      scroll-snap-type: x mandatory; scrollbar-width: none; -webkit-overflow-scrolling: touch;
    }
    .training-gallery-track::-webkit-scrollbar { display: none; }
    .training-card {
      position: relative; display: block; flex: 0 0 min(76vw, 330px); min-width: 0;
      height: 360px; overflow: hidden; border: 1px solid rgb(255 255 255 / 14%);
      border-radius: 18px; background: #061b2b; scroll-snap-align: center;
      transition: flex-basis 520ms cubic-bezier(.2,.75,.25,1), border-color 350ms ease;
    }
    .training-card.is-active { flex-basis: min(86vw, 620px); border-color: #e8b45c; }
    .training-card-image-wrap { position: absolute; inset: 0; width: 100%; overflow: hidden; transition: width 520ms cubic-bezier(.2,.75,.25,1); }
    .training-card.is-active .training-card-image-wrap { width: 54%; }
    .training-card-image { width: 100%; height: 100%; object-fit: cover; transition: transform 700ms cubic-bezier(.2,.75,.25,1); }
    .training-card.is-active .training-card-image { transform: scale(1.035); }
    .training-card-shade { position: absolute; inset: 0; background: linear-gradient(0deg, rgb(2 14 25 / 88%), transparent 58%); }
    .training-card.is-active .training-card-shade { background: linear-gradient(0deg, rgb(2 14 25 / 62%), transparent 55%); }
    .training-card-collapsed-content { position: absolute; right: 18px; bottom: 18px; left: 18px; color: white; transition: opacity 180ms ease, transform 260ms ease; }
    .training-card.is-active .training-card-collapsed-content { opacity: 0; transform: translateY(6px); pointer-events: none; }
    .training-card-active-content {
      position: absolute; inset: 0 0 0 54%; display: flex; flex-direction: column; align-items: flex-start;
      justify-content: center; padding: 26px 28px; color: white; opacity: 0; visibility: hidden;
      transform: translateX(8px); transition: opacity 220ms ease, transform 300ms ease, visibility 0s linear 300ms;
    }
    .training-card.is-active .training-card-active-content { opacity: 1; visibility: visible; transform: translateX(0); transition-delay: 120ms, 80ms, 0s; }
    .training-card-select { position: absolute; z-index: 3; inset: 0; border-radius: inherit; }
    .training-card-select:focus-visible { outline: 3px solid #e8b45c; outline-offset: -5px; }
    .training-card-details { position: relative; z-index: 4; color: #efb550; }
    .training-gallery-nav button { display:grid; width:42px; height:42px; place-items:center; border:1px solid rgb(255 255 255 / 65%); border-radius:50%; color:white; transition:background 180ms ease,color 180ms ease; }
    .training-gallery-nav button:hover { background:white; color:#062033; }
    .training-gallery-nav button:focus-visible { outline:2px solid #e8b45c; outline-offset:3px; }
    @media (min-width: 768px) {
      /* Width changes move the snap points on every frame. Keep snap for touch,
         but let desktop flex transitions run without the browser re-snapping. */
      .training-gallery-track { min-height: 430px; gap: 18px; padding: 12px 4px 20px; scroll-snap-type: none; }
      .training-card { flex-basis: 25%; height: 390px; }
      .training-card.is-active { flex-basis: 48%; }
    }
    @media (min-width: 1280px) {
      .training-gallery-track { min-height: 450px; gap: 22px; }
      .training-card { flex-basis: 24%; height: 408px; }
      .training-card.is-active { flex-basis: 48%; }
    }
    @media (max-width: 767px) {
      .training-gallery-track { min-height: 0; gap: 12px; margin-inline: -10px; padding: 10px 10px 16px; }
      .training-card { height: 390px; }
      .training-card.is-active { flex-basis: min(84vw, 390px); }
      .training-card.is-active .training-card-image-wrap { width: 100%; height: 45%; }
      .training-card-active-content { inset: 45% 0 0; padding: 16px 18px 18px; }
      .training-card.is-active .training-card-shade { background: linear-gradient(0deg, rgb(2 14 25 / 35%), transparent 60%); }
      .training-gallery-nav button { width:38px; height:38px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .training-card,.training-card-image-wrap,.training-card-image,.training-card-collapsed-content,.training-card-active-content,.training-gallery-nav button { transition-duration:.01ms !important; transition-delay:0ms !important; }
    }
  `}</style>
);

export default function Training() {
  const { data: allCourses = [] } = useCourses();
  const courses = allCourses
    .filter((course) => course.status === "published" && Boolean(course.show_on_home))
    .sort((a, b) => a.sort_order - b.sort_order);
  const [activeIndex, setActiveIndex] = useState(0);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);

  const selectCourse = (index: number, bringIntoView = false) => {
    setActiveIndex(index);
    if (bringIntoView) {
      requestAnimationFrame(() => cardRefs.current[index]?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "nearest", inline: "center",
      }));
    }
  };
  const moveActiveCourse = (direction: -1 | 1) => {
    if (courses.length < 1) return;
    selectCourse((activeIndex + direction + courses.length) % courses.length, true);
  };

  return (
    <section
      id="training"
      className="relative overflow-hidden bg-[#041c2c] px-6 pb-14 pt-14 text-white sm:px-10 sm:pb-16 lg:px-[6.05%] lg:pt-16 lg:pb-20"
      style={{ backgroundImage: `linear-gradient(180deg, rgb(3 25 40 / 94%), rgb(3 25 40 / 75%)), url(${trainingBackground})`, backgroundPosition: "center", backgroundSize: "cover" }}
    >
      <Styles />
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-9 grid gap-6 lg:mb-10 lg:grid-cols-[1.08fr_.92fr] lg:items-end lg:gap-12">
          <div>
            <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold tracking-[0.3em] text-white/80 sm:text-[11px]"><span className="h-px w-8 bg-white/60" />COURSES &amp; TRAINING</p>
            <h2 className="training-serif max-w-[700px] text-[42px] leading-[1.02] tracking-[-0.025em] sm:text-5xl lg:text-[62px]">Building Safer<br className="hidden sm:block" /> Maritime Practices.</h2>
          </div>
          <div className="border-l border-white/20 pl-5 sm:pl-7 lg:mb-1">
            <p className="max-w-[490px] text-[14px] leading-[1.75] text-white/85 sm:text-[15px]">Practical, industry-focused training programmes for ship and shore personnel, supporting compliance, safety and responsible operations across the maritime sector.</p>
            <a href="#courses" className="mt-3 inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-[#efb550] transition-colors hover:text-[#ffd080] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#efb550]">Explore Our Programmes <ArrowRight size={17} /></a>
          </div>
        </div>

        <div className="relative mx-auto max-w-[1560px]">
          <div className="training-gallery-track" id="courses" aria-label="Courses and training">
            {!courses.length && <div className="mx-auto my-20 max-w-md text-center text-white"><p className="text-lg font-medium">Course details are being updated.</p><Link to="/training" className="mt-4 inline-flex items-center gap-2 text-sm text-[#efb550] underline underline-offset-4">Browse training information <ArrowRight size={14} /></Link></div>}
            {courses.map((course, index) => {
              const expanded = activeIndex === index;
              return (
                <article key={course.slug} id={`course-${course.slug}`} ref={(element) => { cardRefs.current[index] = element; }} onMouseEnter={() => selectCourse(index)} onFocusCapture={() => selectCourse(index)} className={`training-card ${expanded ? "is-active" : ""}`}>
                  <Link to="/training/$slug" params={{ slug: course.slug }} aria-label={`View ${course.title} course details`} onClick={(event) => { if (!expanded && window.matchMedia("(hover: none)").matches) { event.preventDefault(); selectCourse(index); } }} onKeyDown={(event) => { if ((event.key === "Enter" || event.key === " ") && !expanded) { event.preventDefault(); selectCourse(index); } }} className="training-card-select" />
                  <div className="training-card-image-wrap">
                    <img src={courseImageUrl(course.image_url)} alt={course.image_alt} loading="lazy" decoding="async" className="training-card-image" />
                    <div className="training-card-shade" />
                    <div className="training-card-collapsed-content"><h3 className="training-serif whitespace-pre-line text-[23px] leading-[1.05] tracking-[-0.015em]">{course.title}</h3><span className="mt-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/85"><ArrowRight size={15} /></span></div>
                  </div>
                  <div className="training-card-active-content">
                    <h3 className="training-serif text-[25px] leading-[1.08] tracking-[-0.015em] sm:text-[29px]">{course.title}</h3>
                    {course.short_description && <p className="mt-3 line-clamp-4 text-[13px] leading-[1.6] text-white/75 sm:text-[15px]">{course.short_description}</p>}
                    <Link to="/training/$slug" params={{ slug: course.slug }} tabIndex={expanded ? 0 : -1} aria-hidden={!expanded} className="training-card-details mt-5 inline-flex items-center gap-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#efb550]">View Course Details <ArrowRight size={16} /></Link>
                  </div>
                </article>
              );
            })}
          </div>
          {courses.length > 1 && <div className="training-gallery-nav mt-1 flex items-center justify-center gap-5">
            <button type="button" aria-label="Show previous course" onClick={() => moveActiveCourse(-1)}><ArrowLeft size={17} strokeWidth={1.5} /></button>
            <span className="min-w-[72px] text-center text-[12px] tabular-nums text-white/85" aria-live="polite">{String(activeIndex + 1).padStart(2, "0")} <span className="px-1 text-white/50">/</span> {String(courses.length).padStart(2, "0")}</span>
            <button type="button" aria-label="Show next course" onClick={() => moveActiveCourse(1)}><ArrowRight size={17} strokeWidth={1.5} /></button>
          </div>}
        </div>
      </div>
    </section>
  );
}
