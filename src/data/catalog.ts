// The five service divisions, their categories and services. Edit divisions.json to change them.
import divisions from "./divisions.json";
export { divisions };
export const countServices = (division: (typeof divisions)[number]) =>
  division.categories.reduce((sum, category) => sum + category.services.length, 0);
export const categoryCount = divisions.reduce((sum, d) => sum + d.categories.length, 0);
export const serviceCount = divisions.reduce((sum, d) => sum + countServices(d), 0);
