import { useQuery } from "@tanstack/react-query";
import fetchApi from "@/lib/api";

export type Service = {
  id: number;
  slug: string;
  title: string;
  short_description: string;
  summary: string;
  focus: string[];
  service_group: string;
  image_url: string;
  status: "draft" | "published";
  show_on_home?: boolean | number;
  sort_order?: number;
  updated_at?: string;
};

// Kept as a public fallback when the Services API is unavailable, such as
// before the CMS migration is deployed. A successful empty response is
// authoritative so draft-only or intentionally empty catalogues stay hidden.
export const SAMPLE_SERVICES: Service[] = [
  {
    id: 1,
    slug: "ihm-services",
    title: "IHM Services",
    short_description:
      "Preparation, review and maintenance of Inventory of Hazardous Materials in compliance with international regulations.",
    summary:
      "IHM work identifies, documents, and updates potentially hazardous materials on board. The work can span initial inventories, shipbuilding records, operational maintenance, final inventories, and gap analysis, depending on the vessel and its records.",
    focus: [
      "Initial IHM Part I",
      "IHM during shipbuilding",
      "IHM maintenance",
      "Final IHM Parts I, II and III",
      "IHM gap analysis",
    ],
    service_group: "Vessel operations & compliance",
    image_url:
      "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    show_on_home: true,
    sort_order: 1,
  },
  {
    id: 2,
    slug: "asbestos-management",
    title: "Asbestos Management",
    short_description:
      "Comprehensive asbestos surveys, risk assessment and management solutions for safe and compliant vessel operations.",
    summary:
      "Asbestos management can include an Asbestos Management Plan, identification records, location diagrams, reinspections, response procedures, and staff awareness. Removal and disposal require appropriately qualified personnel, controlled work practices, and confirmed arrangements for waste handling.",
    focus: [
      "Asbestos Management Plans",
      "Inspection and reinspection planning",
      "Location and response documentation",
      "Removal and disposal coordination",
      "Ship-staff awareness",
    ],
    service_group: "Vessel operations & compliance",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    show_on_home: true,
    sort_order: 2,
  },
  {
    id: 3,
    slug: "ship-surveys-inspection",
    title: "Ship Surveys and Inspection",
    short_description:
      "Independent surveys and inspections to ensure regulatory compliance, operational safety and asset integrity.",
    summary:
      "Survey and inspection assignments vary by vessel and client requirement. SOS India's listed work includes audits, condition and pre-purchase surveys, pre-vetting preparation, inspection-related support, and accident or incident investigation.",
    focus: [
      "Navigation, ISM, MLC, and ISPS audits",
      "Environmental compliance audits",
      "Pre-purchase and ship-condition surveys",
      "Pre-vetting inspections",
      "SIRE/OCMF-related inspections",
      "Accident and incident investigations",
    ],
    service_group: "Vessel operations & compliance",
    image_url:
      "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    show_on_home: true,
    sort_order: 3,
  },
  {
    id: 4,
    slug: "green-ship-recycling",
    title: "Green Ship Recycling",
    short_description:
      "Environmentally responsible ship recycling solutions aligned with international standards and sustainable practices.",
    summary:
      "Ship recycling assignments can support vessel-specific planning, facility documentation, compliance monitoring, dismantling calculations, and facility improvement work. Scope and deliverables depend on the vessel, facility, applicable requirements, and agreed engagement.",
    focus: [
      "Compliance monitoring",
      "Ship-Specific Recycling Plan (SSRP)",
      "Dismantling weight calculations",
      "Ship Recycling Facility Plan (SRFP)",
      "Facility upgrade support",
      "Recycling workforce training",
    ],
    service_group: "Ship recycling & facilities",
    image_url:
      "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    show_on_home: true,
    sort_order: 4,
  },
  {
    id: 5,
    slug: "technical-management",
    title: "Technical Management",
    short_description:
      "End-to-end technical management to enhance vessel performance, ensure compliance and optimise operational efficiency.",
    summary:
      "Technical management support may cover vessel operations, maintenance planning, performance and condition monitoring, coordination with technical and purchasing functions, and support related to flag-state interaction, insurance, and claims. Confirm the requested scope with the SOS India team.",
    focus: [
      "Vessel operations and condition monitoring",
      "Maintenance planning and lifecycle management",
      "Technical and purchasing coordination",
      "Flag-state interaction support",
      "Insurance and claims coordination",
    ],
    service_group: "Vessel operations & compliance",
    image_url:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    show_on_home: true,
    sort_order: 5,
  },
  {
    id: 6,
    slug: "training-awareness",
    title: "Training and Awareness",
    short_description:
      "Specialised training programs to build knowledge, ensure compliance and promote a culture of safety across the maritime industry.",
    summary:
      "Training topics identified by SOS India include IHM awareness, general safety, hazardous materials, fire prevention, oil-spill response, confined-space entry, working at height, and mock drills. Course availability, format, assessment, and certificate terms should be confirmed for each programme.",
    focus: [
      "IHM awareness",
      "General safety induction",
      "Hazardous-material handling",
      "Fire protection and prevention",
      "Oil-spill response",
      "Confined-space entry and working at height",
      "Mock drills",
    ],
    service_group: "Workforce capability",
    image_url:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    show_on_home: true,
    sort_order: 6,
  },
];

export function useServices(admin = false) {
  return useQuery<Service[]>({
    queryKey: ["services", admin],
    queryFn: async () => {
      try {
        const res = await fetchApi<Service[]>(`/services/index.php${admin ? "?admin=1" : ""}`);
        if (!res.success || !Array.isArray(res.data)) throw new Error("Could not load services");
        const records = res.data;
        return records.map((service) => ({
          ...service,
          show_on_home: Boolean(service.show_on_home),
          sort_order: Number(service.sort_order ?? 0),
        }));
      } catch (error) {
        if (admin) {
          if (error instanceof Error && /<!doctype|<html/i.test(error.message)) {
            throw new Error(
              "The Services API is returning a web page. Confirm that /api/services/index.php is installed on the server.",
            );
          }
          throw error;
        }
        return SAMPLE_SERVICES;
      }
    },
    staleTime: 30000,
    retry: false,
  });
}
