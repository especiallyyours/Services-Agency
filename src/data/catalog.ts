import records from "./services.json";
interface Service {
  cat: string;
  title: string;
  icon: string;
  summary: string;
  scope: string[][];
  platforms: string;
  deliverables: string;
}
export const services: Service[] = records;

// Display order differs from the service IDs used by navigation and the detail panel.
export const serviceAreas = [
  {
    id: 1,
    label: "Store development",
    short: "Websites",
    icon: "M2 4h20v16H2zM2 9h20M6 6.5h.1m3 0h.1M10 12l-2 2 2 2m4-4 2 2-2 2",
    position: [14, 6, -9],
  },
  {
    id: 5,
    label: "Store management",
    short: "Store ops",
    icon: "M3 8l9-5 9 5v13H3zM3 8h18M8 21v-8h8v8",
    position: [39.5, 1, 0],
  },
  {
    id: 3,
    label: "Digital marketing",
    short: "Marketing",
    icon: "M3 9h5l11-5v15L8 14H3zM8 9v5l2 7H6l-2-7m18-5v5",
    position: [65, 6, 9],
  },
  {
    id: 2,
    label: "Design & creative",
    short: "Creative",
    icon: "M4 20l2-6L18 2l4 4-12 12-6 2zM6 14l4 4M15 5l4 4M14 21h8",
    position: [2, 29, -10],
  },
  {
    id: 4,
    label: "Data & analytics",
    short: "Analytics",
    icon: "M3 3v18h19M8 16v-5m5 5V5m5 11V8",
    position: [27, 25, 4],
  },
  {
    id: 0,
    label: "AI & automation",
    short: "Automation",
    icon: "M12 2v4M5 7h14a2 2 0 0 1 2 2v10H3V9a2 2 0 0 1 2-2M8 12v2m8-2v2M1 11v5m22-5v5",
    position: [52, 25, -4],
  },
  {
    id: 6,
    label: "Sourcing & support",
    short: "Support",
    icon: "M3 13v-2a9 9 0 1 1 18 0v6a4 4 0 0 1-4 4h-5M3 12h4v6H3zm18 0h-4v6h4z",
    position: [77, 29, 10],
  },
] as const;
