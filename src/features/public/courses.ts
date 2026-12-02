import { useQuery } from "@tanstack/react-query";
import fetchApi from "@/lib/api";

export type Course = {
  id: number;
  slug: string;
  title: string;
  short_description: string;
  content: string;
  image_url: string;
  image_alt: string;
  course_group: string;
  delivery_format: string;
  duration: string;
  status: "draft" | "published";
  show_on_home: boolean | number;
  sort_order: number;
};

export function courseImageUrl(url: string) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  // Upload APIs return root-relative /uploads URLs. Keep those rooted at the
  // site domain even when the React app itself is hosted under /test/.
  if (url.startsWith("/")) return url;
  const path = url.replace(/^\/+/, "");
  return `${import.meta.env.BASE_URL}${path}`;
}

export const SAMPLE_COURSES: Course[] = [
  {
    id: -1,
    slug: "ihm-awareness",
    title: "IHM Awareness",
    short_description:
      "Identify hazardous materials on board and understand the documentation used to manage them safely.",
    content:
      "Learn to identify hazardous materials on board and understand the inventory and documentation used to manage them safely.",
    image_url: "courses/training-ihm-awareness.webp",
    image_alt: "Ship safety officer looking out from the bridge toward the sea",
    course_group: "Safety and compliance",
    delivery_format: "",
    duration: "",
    status: "published",
    show_on_home: true,
    sort_order: 1,
  },
  {
    id: -2,
    slug: "general-safety-induction",
    title: "General Safety Induction",
    short_description:
      "Build a practical foundation in shipboard hazards, safe work practices and emergency procedures.",
    content:
      "A practical foundation in shipboard hazards, safe work practices, and emergency procedures.",
    image_url: "courses/training-safety-induction.webp",
    image_alt: "Cargo vessel underway at sea in the evening light",
    course_group: "Safety and compliance",
    delivery_format: "",
    duration: "",
    status: "published",
    show_on_home: true,
    sort_order: 2,
  },
  {
    id: -3,
    slug: "hazardous-materials-management",
    title: "Hazardous Materials Management",
    short_description:
      "Learn practical approaches to identify, handle and document hazardous materials across ship and shore operations.",
    content:
      "Practical approaches to identifying, handling, and documenting hazardous materials across ship and shore operations.",
    image_url: "courses/training-hazardous-materials.webp",
    image_alt: "Deck worker in protective clothing on a ship at sea",
    course_group: "Safety and compliance",
    delivery_format: "",
    duration: "",
    status: "published",
    show_on_home: true,
    sort_order: 3,
  },
  {
    id: -4,
    slug: "fire-safety",
    title: "Fire Safety",
    short_description:
      "Understand fire prevention, response procedures and safe use of onboard firefighting equipment.",
    content:
      "Fire prevention, response procedures, and safe use of onboard firefighting equipment.",
    image_url: "courses/training-fire-safety.webp",
    image_alt: "Marine fire hose and firefighting valve on a vessel deck",
    course_group: "Safety and compliance",
    delivery_format: "",
    duration: "",
    status: "published",
    show_on_home: true,
    sort_order: 4,
  },
  {
    id: -5,
    slug: "confined-space-entry",
    title: "Confined Space Entry",
    short_description:
      "Learn how to assess enclosed spaces, prepare for entry and follow safe work and emergency procedures.",
    content:
      "Assess enclosed spaces, prepare for entry, and follow safe work and emergency procedures.",
    image_url: "courses/training-confined-space.webp",
    image_alt: "Orange lifeboat being lowered beside a ship at sea",
    course_group: "Safety and compliance",
    delivery_format: "",
    duration: "",
    status: "published",
    show_on_home: true,
    sort_order: 5,
  },
  {
    id: -6,
    slug: "emergency-response",
    title: "Emergency Response",
    short_description:
      "Prepare for shipboard emergencies through clear response procedures, communication and coordinated action.",
    content:
      "Prepare for shipboard emergencies through clear procedures, communication, and coordinated action.",
    image_url: "courses/training-emergency-response.webp",
    image_alt: "Ship's compass on the bridge with the setting sun over the sea",
    course_group: "Safety and compliance",
    delivery_format: "",
    duration: "",
    status: "published",
    show_on_home: true,
    sort_order: 6,
  },
];

export function useCourses(admin = false) {
  return useQuery<Course[]>({
    queryKey: ["courses", admin],
    queryFn: async () => {
      try {
        const res = await fetchApi<Course[]>(`/courses/index.php${admin ? "?admin=1" : ""}`);
        if (!res.success || !Array.isArray(res.data)) throw new Error("Could not load courses");
        return res.data;
      } catch (error) {
        if (admin) throw error;
        return SAMPLE_COURSES;
      }
    },
    staleTime: 30000,
    retry: false,
  });
}
