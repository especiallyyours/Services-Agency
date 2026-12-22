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
